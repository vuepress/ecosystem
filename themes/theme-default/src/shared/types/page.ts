/* oxlint-disable typescript/no-explicit-any -- Theme types are ported from VitePress */
import type { ThemeContributor } from './contributor.js'

/**
 * The section headers extracted from a page
 *
 * 从页面中提取的标题
 */
export interface Header {
  /** The level of the header, `1` to `6` / 标题级别，`1` 到 `6` */
  level: number

  /** The title of the header / 标题文本 */
  title: string

  /** The slug of the header / 标题的锚点 */
  slug: string

  /** The link of the header / 标题的链接 */
  link: string

  /** The children of the header / 子标题 */
  children?: Header[]
}
// outline -------------------------------------------------------------------

/** The outline config / 大纲配置 */
export interface Outline {
  /** The header levels of the outline / 大纲的标题级别 */
  level?: number | [number, number] | 'deep'

  /** The label of the outline / 大纲的标签 */
  label?: string
}

/** An outline item / 大纲条目 */
export type OutlineItem = Omit<Header, 'slug' | 'children'> & {
  /** The element of the header / 标题元素 */
  element: HTMLHeadingElement

  /** The children of the item / 子条目 */
  children?: OutlineItem[]
}

/**
 * The data of a page, including the extra fields added by the theme
 *
 * This is the native VuePress page data shape (returned by `usePageData()`)
 * plus the fields injected by the theme. It is the payload passed to the
 * VitePress-style callbacks of the theme options (for example `nav[].link` and
 * `editLink.pattern`).
 *
 * 页面数据，包含主题添加的额外字段
 *
 * 这是 VuePress 原生页面数据形状（`usePageData()` 的返回值）加上主题注入的字段。 主题配置里 VitePress 风格的回调（例如
 * `nav[].link`、`editLink.pattern`）会收到它作为参数。
 */
export interface ThemePageData {
  /** Path of the page / 页面路径 */
  path: string

  /** Title of the page / 页面标题 */
  title: string

  /** Language of the page / 页面语言 */
  lang: string

  /** Frontmatter of the page / 页面 frontmatter */
  frontmatter: Record<string, any>

  /** Path of the page relative to the source directory / 页面相对于源目录的路径 */
  filePathRelative?: string

  /** Git information of the page / 页面的 Git 信息 */
  git?: {
    /** Creation time / 创建时间 */
    createdTime?: number
    /** Last update time / 最后更新时间 */
    updatedTime?: number
    /** Contributors of the page / 页面的贡献者 */
    contributors?: ThemeContributor[]
  }

  /** Any other page data field / 其他页面数据字段 */
  [key: string]: unknown
}
