/* oxlint-disable typescript/no-unsafe-enum-comparison */
import { entries, fromEntries, isArray, keys, cheerio } from '@vuepress/helper'
import type { AnyNode, Element } from 'domhandler'
import type { Page } from 'vuepress/core'

import { INDEX_ID_SEPARATOR } from '../shared/index.js'
import type {
  CustomFieldIndexId,
  IndexItem,
  PageIndexId,
  PageIndexItem,
  SectionIndexItem,
} from '../shared/index.js'
import type { PathStore } from './pathStore.js'
import type { SearchCustomField } from './types.js'

/**
 * Options for generating the index of a page.
 *
 * 生成页面索引的选项。
 */
export interface GeneratePageIndexOptions {
  /**
   * Custom field getters
   *
   * 自定义字段获取器
   *
   * @default [ ]
   */
  customFields?: SearchCustomField[]

  /**
   * Whether index page content
   *
   * 是否索引正文内容
   *
   * @default false
   */
  indexContent?: boolean

  /**
   * Tags whose content should be preserved
   *
   * 需要保留内容的标签
   *
   * @default [ ]
   */
  preserveTags?: string[]
}

/** H1 is removed because it's the title of the page. */
const HEADING_TAGS = new Set('h2,h3,h4,h5,h6'.split(','))

/**
 * Tags that separate words without containing text, so the words on both sides
 * must not be joined when a heading is flattened.
 */
const WORD_SEPARATOR_TAGS = new Set(['br', 'hr'])

/**
 * Not all the block tags are included, because some of them shall not be
 * indexed
 */
const CONTENT_BLOCK_TAGS = new Set(
  'header,nav,section,div,dd,dl,dt,figcaption,figure,picture,hr,li,main,ol,p,ul,caption,table,thead,tbody,tfoot,th,tr,td,datalist,fieldset,form,legend,optgroup,option,select,details,dialog,menu,menuitem,summary,blockquote,pre'.split(
    ',',
  ),
)

/**
 * Not all the inline tags are included, because some of them shall not be
 * indexed
 *
 * Routelink and routerlink are added to the list, because they are link
 * components
 */
const CONTENT_INLINE_TAGS = new Set(
  'routelink,routerlink,a,b,abbr,bdi,bdo,cite,code,dfn,em,i,kbd,mark,q,rp,rt,ruby,s,samp,small,span,strong,sub,sup,time,u,var,wbr,del,ins,button,label,legend,meter,optgroup,option,output,progress,select'.split(
    ',',
  ),
)

const isExcerptMarker = (node: AnyNode): boolean =>
  node.type === 'comment' && node.data.trim() === 'more'

const hasExcerptMarkerInNodes = (nodes: AnyNode[]): boolean =>
  nodes.some(
    (node) =>
      isExcerptMarker(node) ||
      (node.type === 'tag' && hasExcerptMarkerInNodes(node.children)),
  )

const isHeaderAnchor = (node: Element): boolean =>
  node.tagName === 'a' &&
  (node.attribs.class?.split(/\s+/u).includes('header-anchor') ?? false)

const getNodeText = (node: AnyNode): string => {
  if (node.type === 'text') return node.data

  if (node.type === 'tag') {
    if (WORD_SEPARATOR_TAGS.has(node.tagName)) return ' '

    if (isHeaderAnchor(node)) return ''

    return node.children.map((child) => getNodeText(child)).join('')
  }

  return ''
}

const renderHeader = (node: Element): string => {
  // VuePress wraps the content of a heading inside its header anchor, while
  // other permalink styles append the anchor to the content. Unwrap the
  // wrapping anchor to keep its inline elements, and drop an appended one.
  const [firstChild] = node.children
  const children =
    node.children.length === 1 &&
    firstChild.type === 'tag' &&
    isHeaderAnchor(firstChild)
      ? firstChild.children
      : node.children

  return children
    .map((child) => getNodeText(child))
    .join('')
    .replaceAll(/\s+/gu, ' ')
    .trim()
}

/**
 * Generate the index items of a page
 *
 * The page itself is indexed with its title, every section with an id is
 * indexed with its heading, and every custom field is indexed with its values.
 * The page content is only indexed when `indexContent` is enabled or when the
 * page has an excerpt marker, otherwise only the excerpt of the page is
 * indexed.
 *
 * 生成页面的索引项
 *
 * 页面本身会以标题建立索引，每个带 id 的段落会以其标题建立索引，每个自定义字段会以其值建立索引。只有在启用 `indexContent`
 * 或页面包含摘要标记时才会索引页面正文，否则只会索引页面的摘要。
 *
 * @example
 *   import { generatePageIndex, PathStore } from '@vuepress/search-helper'
 *
 *   const store = new PathStore()
 *   const indexItems = generatePageIndex(page, store, { indexContent: true })
 *
 * @param page - VuePress page to be indexed / 要建立索引的 VuePress 页面
 * @param store - Path store, which assigns the id of the page / 路径存储，用于分配页面的 id
 * @param options - Options for generating the index / 生成索引的选项
 * @returns Index items of the page, empty when the page has neither content nor
 *   custom fields / 页面的索引项，页面既无内容也无自定义字段时为空数组
 */
// oxlint-disable-next-line max-lines-per-function
export const generatePageIndex = (
  page: Page<{ excerpt?: string }>,
  store: PathStore,
  {
    customFields: customFieldsGetter = [],
    indexContent = false,
    preserveTags = [],
  }: GeneratePageIndexOptions = {},
): IndexItem[] => {
  const preserveTagsSet = new Set(
    preserveTags.map((tag) => tag.toLowerCase().replaceAll('-', '')),
  )
  const pageId = store.addPath(page.path).toString() as PageIndexId

  // The types are not correct, null is returned if contentRendered is empty
  const nodes = cheerio.parseHTML(page.contentRendered) ?? []
  const hasExcerptMarker = hasExcerptMarkerInNodes(nodes)

  const pageIndex: PageIndexItem = {
    id: pageId,
    heading: page.title,
  }
  const results: IndexItem[] = [pageIndex]
  const sectionIndexes = new Map<string, SectionIndexItem>()

  // Add a section to the page index, merging it with an existing section of
  // the same id. The first heading and position are preserved, and the text of
  // every occurrence is combined in order.
  const addSectionIndex = (sectionIndex: SectionIndexItem): void => {
    const existingSection = sectionIndexes.get(sectionIndex.id)

    if (!existingSection) {
      sectionIndexes.set(sectionIndex.id, sectionIndex)
      return
    }

    if (!existingSection.heading && sectionIndex.heading)
      existingSection.heading = sectionIndex.heading

    if (sectionIndex.text?.length)
      (existingSection.text ??= []).push(...sectionIndex.text)
  }

  // Parse a list of nodes with its own indexing state, so that an excerpt walk
  // cannot leak section state into the walk of the page content.
  const processNodes = (
    nodesToProcess: AnyNode[],
    shouldIndexContentInitially: boolean,
  ): void => {
    let shouldIndexContent = shouldIndexContentInitially
    let sectionIndex: SectionIndexItem | null = null
    let indexedText = ''

    const addTextToIndex = (): void => {
      if (indexedText && shouldIndexContent) {
        // Trim the text and skip empty content, as whitespace-only text nodes
        // are preserved as word separators
        const text = indexedText.replaceAll(/[\n\s]+/gu, ' ').trim()

        if (text) {
          ;((sectionIndex ?? pageIndex).text ??= []).push(text)
        }
      }
      indexedText = ''
    }

    const render = (node: AnyNode, preserveSpace = false): void => {
      if (node.type === 'tag') {
        if (HEADING_TAGS.has(node.name)) {
          const { id } = node.attribs
          const header = renderHeader(node)

          addTextToIndex()

          // Update current section index only if it has an id
          if (id) {
            if (sectionIndex) addSectionIndex(sectionIndex)

            sectionIndex = {
              id: `${pageId}${INDEX_ID_SEPARATOR}#${id}`,
              heading: header,
            }
          } else if (header) {
            ;((sectionIndex ?? pageIndex).text ??= []).push(header)
          }
        } else if (CONTENT_BLOCK_TAGS.has(node.name)) {
          addTextToIndex()
          node.childNodes.forEach((item) => {
            render(item, preserveSpace || node.name === 'pre')
          })
        } else if (preserveTagsSet.has(node.name.replaceAll('-', ''))) {
          // Preserve tags should flush previous text and process children
          addTextToIndex()
          node.childNodes.forEach((item) => {
            render(item, preserveSpace)
          })
        } else if (CONTENT_INLINE_TAGS.has(node.name)) {
          node.childNodes.forEach((item) => {
            render(item, preserveSpace)
          })
        }
      } else if (node.type === 'text') {
        // Do not collect text nodes while content indexing is disabled.
        if (!shouldIndexContent) return

        // Whitespace-only text nodes between inline elements are preserved as a
        // single space, so that adjacent inline elements (e.g. `<span>a</span>
        // <span>b</span>`) are indexed as separate words instead of being
        // joined. `preserveSpace` contexts (e.g. `<pre>`) keep the original
        // whitespace.
        indexedText += node.data.trim()
          ? node.data
          : preserveSpace
            ? node.data
            : ' '
      } else if (
        // We are expecting to stop at excerpt marker if content is not indexed
        hasExcerptMarker &&
        !indexContent &&
        isExcerptMarker(node)
      ) {
        // The text right before the marker must not be left pending, otherwise
        // it is never added to the index.
        addTextToIndex()
        shouldIndexContent = false
      }
    }

    nodesToProcess.forEach((node) => {
      render(node)
    })

    // Push contents in last block tags
    addTextToIndex()

    // Push last section
    if (sectionIndex) addSectionIndex(sectionIndex)
  }

  // Get custom fields
  const customFields = fromEntries(
    customFieldsGetter
      .map(({ getter }, index) => {
        const result = getter(page)
        const values = (
          isArray<string>(result) ? result : result ? [result] : []
        ).filter(Boolean)

        return values.length > 0 ? [index.toString(), values] : null
      })
      .filter((item): item is [string, string[]] => item != null),
  )

  // No content in page and no customFields
  if (nodes.length === 0 && keys(customFields).length === 0) return []

  // An excerpt generated without an explicit marker (e.g. by the blog plugin)
  // must be indexed instead of the whole page content when content is not
  // indexed, otherwise `page.data.excerpt` would enable indexing the full page.
  if (!indexContent && !hasExcerptMarker && page.data.excerpt) {
    const excerptNodes = cheerio.parseHTML(page.data.excerpt) ?? []

    processNodes(excerptNodes, true)
  }

  // Walk through nodes and extract indexes
  processNodes(nodes, hasExcerptMarker || indexContent)

  results.push(...sectionIndexes.values())

  // Add custom fields
  entries(customFields).forEach(([customField, values]) => {
    results.push({
      id: `${pageId}${INDEX_ID_SEPARATOR}@${customField}` as CustomFieldIndexId,
      customFields: values,
    })
  })

  return results
}
