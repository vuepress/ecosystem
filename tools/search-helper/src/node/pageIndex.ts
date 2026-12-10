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

  /** Tags whose content should be preserved 需要保留内容的标签 */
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

  // Here are some variables holding the current state of the parser
  let shouldIndexContent = hasExcerptMarker || indexContent
  let sectionIndex: PageIndexItem | SectionIndexItem | null = null
  let indexedText = ''
  let foundFirstHeader = false

  const addTextToIndex = (): void => {
    if (indexedText && shouldIndexContent) {
      // Trim the text and skip empty content, as whitespace-only text nodes are
      // now preserved as word separators
      const text = indexedText.replaceAll(/[\n\s]+/gu, ' ').trim()

      if (text) {
        ;((foundFirstHeader ? sectionIndex! : pageIndex).text ??= []).push(text)
      }
      indexedText = ''
    }
  }

  const render = (node: AnyNode, preserveSpace = false): void => {
    if (node.type === 'tag') {
      if (HEADING_TAGS.has(node.name)) {
        const { id } = node.attribs
        const header = renderHeader(node)

        addTextToIndex()

        // Update current section index only if it has an id
        if (id) {
          if (foundFirstHeader) results.push(sectionIndex!)
          else foundFirstHeader = true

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
      // Whitespace-only text nodes between inline elements are preserved as a
      // single space, so that adjacent inline elements (e.g. `<span>a</span>
      // <span>b</span>`) are indexed as separate words instead of being joined.
      // `preserveSpace` contexts (e.g. `<pre>`) keep the original whitespace.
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
      // The text right before the marker must not be left pending, otherwise it
      // is never added to the index.
      addTextToIndex()
      shouldIndexContent = false
    }
  }

  // Get custom fields
  const customFields = fromEntries(
    customFieldsGetter
      .map(({ getter }, index) => {
        const result = getter(page)

        return isArray(result)
          ? [index.toString(), result]
          : result
            ? [index.toString(), [result]]
            : null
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

    shouldIndexContent = true
    excerptNodes.forEach((node) => {
      render(node)
    })
    addTextToIndex()
    shouldIndexContent = false
  }

  // Walk through nodes and extract indexes
  nodes.forEach((node) => {
    render(node)
  })

  // Push contents in last block tags
  addTextToIndex()

  // Push last section
  if (sectionIndex) results.push(sectionIndex)

  // Add custom fields
  entries(customFields).forEach(([customField, values]) => {
    results.push({
      id: `${pageId}${INDEX_ID_SEPARATOR}@${customField}` as CustomFieldIndexId,
      customFields: values,
    })
  })

  return results
}
