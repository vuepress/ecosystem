import type { AutoLinkOptions, NavItemOptions } from './nav.js'

/**
 * A link item of the sidebar
 *
 * 侧边栏的链接条目
 */
export type SidebarLinkOptions = AutoLinkOptions

/**
 * A group of the sidebar
 *
 * 侧边栏的分组
 */
export interface SidebarGroupOptions extends NavItemOptions {
  /** The text of the group / 分组文本 */
  text: string

  /** Link prefix of current group / 当前分组的链接前缀 */
  prefix?: string

  /** Link of current group / 当前分组的链接 */
  link?: string

  /**
   * Whether current group is collapsible
   *
   * 当前分组是否可折叠
   *
   * @default false
   */
  collapsible?: boolean

  /** Children of current group / 当前分组的子项 */
  children: SidebarItemOptions[]
}

/**
 * An item of the sidebar
 *
 * 侧边栏的条目
 */
export type SidebarItemOptions =
  | SidebarGroupOptions
  | SidebarLinkOptions
  | string

/**
 * A sidebar group whose children are generated from the file structure
 *
 * 子项由文件结构生成的侧边栏分组
 *
 * Its `collapsible` option defaults to `true`, unlike a plain group.
 *
 * 与普通分组不同，其 `collapsible` 选项默认为 `true`。
 */
export interface SidebarStructureOptions extends Omit<
  SidebarGroupOptions,
  'children'
> {
  /**
   * Generate the children from the file structure of the group scope
   *
   * 根据分组范围的文件结构生成子项
   */
  children: 'structure'
}

/**
 * An array of sidebar items
 *
 * 侧边栏条目的数组
 */
export type SidebarArrayOptions = (
  | SidebarItemOptions
  | SidebarStructureOptions
)[]

/**
 * Sidebar items of each path, `'heading'` generates them from the page
 * headings, and `'structure'` from the file structure
 *
 * 每个路径的侧边栏条目，`'heading'` 表示由页面标题生成，`'structure'` 表示由文件结构生成
 */
export type SidebarObjectOptions = Record<
  string,
  SidebarArrayOptions | 'heading' | 'structure' | false
>

/**
 * Options of the sidebar
 *
 * 侧边栏配置项
 */
export type SidebarOptions =
  | SidebarArrayOptions
  | SidebarObjectOptions
  | 'heading'
  | 'structure'
