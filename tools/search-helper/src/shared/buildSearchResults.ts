import { entries } from '@vuepress/helper/shared'

import type { IndexItemDocument, SearchableProperty } from './data.js'
import { parseIndexId } from './data.js'
import { getMatchedContent } from './getMatchedContent.js'
import type {
  HeadingMatchedItem,
  MatchedContent,
  MatchedItem,
  SearchResult,
  TitleMatchedItem,
} from './result.js'
import type { SearchSortStrategy } from './sortStrategy.js'

/** A hit returned by the search engine. 搜索引擎返回的命中项。 */
export interface SearchHit {
  /** Index id of the hit 命中项的索引 id */
  id: string
  /** Relevance score of the hit 命中项的相关度分数 */
  score: number
  /** Document of the hit 命中项的文档 */
  document: IndexItemDocument
  /**
   * Tokens matched in this hit
   *
   * Falls back to the shared `displayTerms` when it is not provided.
   *
   * 该命中项中匹配到的词条
   *
   * 未提供时会回退到共用的 `displayTerms`。
   */
  terms?: string[]
}

/** Options for building the search results. 构建搜索结果的选项。 */
export interface BuildSearchResultsOptions {
  /** Hits returned by the search engine 搜索引擎返回的命中项 */
  hits: SearchHit[]
  /**
   * Tokens of the query
   *
   * They are used to highlight the matches, so they should be tokenized the
   * same way the index was.
   *
   * 搜索词的词条
   *
   * 它们用于高亮匹配内容，因此应与构建索引时使用相同的分词方式。
   */
  displayTerms: string[]
  /**
   * Get the title of a page by its index id
   *
   * 通过索引 id 获取页面标题
   *
   * @param pageId - Index id of the page / 页面的索引 id
   * @returns Title of the page / 页面的标题
   */
  getPageTitle: (pageId: number) => string | undefined
  /**
   * Properties of the document to build matched items from
   *
   * Only the allowed fields generate matched items: `heading` for titles and
   * headings, `text` for contents and `customFields` for custom fields. The
   * `id` property has no displayable content, so it never generates a matched
   * item. When it is omitted or `'*'`, every field is used.
   *
   * 用于构建匹配项的文档属性
   *
   * 只有被允许的字段才会生成匹配项：`heading` 生成标题与段落标题，`text` 生成正文，`customFields` 生成自定义字段。`id`
   * 属性没有可展示的内容，因此不会生成匹配项。省略或为 `'*'` 时使用所有字段。
   *
   * @default '*'
   */
  properties?: '*' | readonly SearchableProperty[]
  /**
   * Strategy to sort the results
   *
   * 结果的排序策略
   *
   * @default 'max'
   */
  sortStrategy?: SearchSortStrategy
}

interface PageResult {
  title: string
  contents: [result: MatchedItem, score: number][]
}

type ResultMap = Record<number, PageResult>

const sortResultByTotal = (valueA: PageResult, valueB: PageResult): number =>
  valueB.contents.reduce((total, [, score]) => total + score, 0) -
  valueA.contents.reduce((total, [, score]) => total + score, 0)

const sortResultByMax = (valueA: PageResult, valueB: PageResult): number =>
  Math.max(...valueB.contents.map(([, score]) => score)) -
  Math.max(...valueA.contents.map(([, score]) => score))

const mergeHighlights = (highlights: number[]): number[] => {
  const ranges: [start: number, end: number][] = []

  for (let index = 0; index < highlights.length; index += 2)
    ranges.push([highlights[index], highlights[index + 1]])

  ranges.sort(([startA], [startB]) => startA - startB)

  const merged: [start: number, end: number][] = []

  for (const [start, end] of ranges) {
    const last = merged.at(-1)

    if (last && start <= last[1]) last[1] = Math.max(last[1], end)
    else merged.push([start, end])
  }

  return merged.flat()
}

/**
 * Get the matched contents of every term in a content.
 *
 * The terms usually produce the same snippet, which would be rendered as
 * repeated rows, so their highlights are merged into one matched content.
 * Different snippets of the content, e.g. truncated around matches that are far
 * apart, are kept separate.
 *
 * @param content - Content to search in / 需要搜索的内容
 * @param terms - Terms to search for / 需要搜索的词条
 * @returns Matched contents / 匹配的内容
 */
const getMatchedContents = (
  content: string,
  terms: string[],
): MatchedContent[] => {
  const matchedContents = new Map<string, MatchedContent>()

  for (const term of terms) {
    const matchedContent = getMatchedContent(content, term)

    if (!matchedContent) continue

    const existing = matchedContents.get(matchedContent.text)

    if (existing) existing.highlights.push(...matchedContent.highlights)
    else matchedContents.set(matchedContent.text, matchedContent)
  }

  return [...matchedContents.values()].map(({ text, highlights }) => ({
    text,
    highlights: mergeHighlights(highlights),
  }))
}

/**
 * Build the search results of a query out of the hits of a search engine.
 *
 * Hits are grouped by page: the page-level document provides the title of the
 * page, while every other hit adds a matched section, content or custom field.
 *
 * 根据搜索引擎的命中项构建搜索词的结果。
 *
 * 命中项会按页面分组：页面级文档提供页面标题，其他命中项则会添加匹配的段落、正文或自定义字段。
 *
 * @example
 *   import { buildSearchResults } from '@vuepress/search-helper/shared'
 *
 *   buildSearchResults({
 *     hits,
 *     displayTerms: ['vuepress'],
 *     getPageTitle: (pageId) => '',
 *   })
 *
 * @param options - Build options / 构建选项
 * @returns Search results / 搜索结果
 */
export const buildSearchResults = ({
  hits,
  displayTerms,
  getPageTitle,
  properties,
  sortStrategy = 'max',
}: BuildSearchResultsOptions): SearchResult[] => {
  const resultMap: ResultMap = {}
  const allowsProperty = (
    property: Exclude<SearchableProperty, 'id'>,
  ): boolean =>
    properties === undefined ||
    properties === '*' ||
    properties.includes(property)
  const allowsHeading = allowsProperty('heading')
  const allowsText = allowsProperty('text')
  const allowsCustomFields = allowsProperty('customFields')

  hits.forEach(({ id, score, document, terms = displayTerms }) => {
    const { pageId, kind, info } = parseIndexId(id)
    const isCustomField = kind === 'customField'
    const isSection = kind === 'section'

    // oxlint-disable-next-line no-multi-assign
    const { contents } = (resultMap[pageId] ??= {
      title: '',
      contents: [],
    })

    // The page-level document holds the page title
    if (document.id === String(pageId))
      resultMap[pageId].title = document.heading ?? ''

    // CustomFieldIndexItem
    if (isCustomField) {
      if (allowsCustomFields) {
        const fields = document.customFields ?? []
        const display = fields.flatMap((field) =>
          getMatchedContents(field, terms),
        )

        if (display.length > 0) {
          contents.push([
            {
              type: 'customField',
              id: pageId,
              index: info,
              display,
            },
            score,
          ])
        }
      }
    } else {
      if (allowsHeading) {
        const headerContent = getMatchedContents(document.heading ?? '', terms)

        if (headerContent.length > 0) {
          contents.push([
            {
              type: isSection ? 'heading' : 'title',
              id: pageId,
              ...(isSection && { anchor: info }),
              display: headerContent,
            } as HeadingMatchedItem | TitleMatchedItem,
            score,
          ])
        }
      }

      if (allowsText && document.text) {
        for (const text of document.text) {
          const matchedContent = getMatchedContents(text, terms)

          if (matchedContent.length > 0) {
            contents.push([
              {
                type: 'text',
                id: pageId,
                ...(isSection && { anchor: info }),
                display: matchedContent,
              },
              score,
            ])
          }
        }
      }
    }
  })

  return entries(resultMap)
    .filter(([, { contents }]) => contents.length > 0)
    .sort(([, valueA], [, valueB]) =>
      (sortStrategy === 'total' ? sortResultByTotal : sortResultByMax)(
        valueA,
        valueB,
      ),
    )
    .map(([id, { title, contents }]) => ({
      // Search the index to get the title if the page-level document did not
      // match the query
      title: title || (getPageTitle(Number(id)) ?? ''),
      contents: contents.map(([result]) => result),
    }))
}
