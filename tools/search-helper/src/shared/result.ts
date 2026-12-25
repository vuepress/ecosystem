/**
 * A snippet of matched text and its highlight ranges
 *
 * 匹配的文本片段及其高亮范围
 */
export interface MatchedContent {
  /**
   * The snippet text, with its original case preserved
   *
   * 片段文本，保留原始大小写
   */
  text: string
  /**
   * Flat list of highlight ranges, in the form `[start0, end0, start1, end1,
   * ...]` of indexes into `text`
   *
   * 高亮范围的扁平列表，形式为 `[start0, end0, start1, end1, ...]`，均为 `text` 的下标
   */
  highlights: number[]
}

/**
 * A matched page title
 *
 * 匹配的页面标题
 */
export interface TitleMatchedItem {
  type: 'title'
  id: number
  display: MatchedContent[]
}

/**
 * A matched heading
 *
 * 匹配的标题
 */
export interface HeadingMatchedItem {
  type: 'heading'
  id: number
  anchor: string
  display: MatchedContent[]
}

/**
 * Matched page content
 *
 * 匹配的页面内容
 */
export interface ContentMatchedItem {
  type: 'text'
  id: number
  header?: string
  anchor?: string
  display: MatchedContent[]
}

/**
 * A matched custom field
 *
 * 匹配的自定义字段
 */
export interface CustomMatchedItem {
  type: 'customField'
  id: number
  index: string
  display: MatchedContent[]
}

/**
 * An item matched by the search worker
 *
 * 搜索 worker 匹配到的项
 */
export type MatchedItem =
  | ContentMatchedItem
  | CustomMatchedItem
  | HeadingMatchedItem
  | TitleMatchedItem

/**
 * A search result with its title and matched contents
 *
 * 搜索结果，包含标题与匹配内容
 */
export interface SearchResult {
  title: string
  contents: MatchedItem[]
}

/**
 * The payload returned by the search worker
 *
 * 搜索 worker 返回的数据
 */
export interface QueryResult {
  suggestions: string[]
  results: SearchResult[]
}
