import type {
  AutoLinkOptions,
  NavGroup,
  SidebarGroupOptions,
  SidebarLinkOptions,
} from '../shared/index.js'

/** A resolved navbar link, the text is always filled / 解析后的导航栏链接，文本必定存在 */
export type NavbarLinkItem = AutoLinkOptions & { text: string }

/**
 * A resolved item of the navbar
 *
 * 解析后的导航栏条目
 */
export type NavbarItem = NavbarLinkItem | NavGroup<NavbarItem>

/** A resolved sidebar link, the text is always filled / 解析后的侧边栏链接，文本必定存在 */
export type SidebarLinkItem = SidebarLinkOptions & { text: string }

/**
 * A sidebar item generated from a page heading
 *
 * 由页面标题生成的侧边栏条目
 */
export interface SidebarHeaderItem {
  /**
   * The text of the header
   *
   * 标题文本
   */
  text: string

  /**
   * The anchor link of the header
   *
   * 标题的锚点链接
   */
  link: string

  /**
   * Nested headers of a lower level
   *
   * 更深层级的子标题
   */
  children?: SidebarHeaderItem[]
}

/**
 * A resolved sidebar group
 *
 * 解析后的侧边栏分组
 */
export interface SidebarGroupItem extends SidebarGroupOptions {
  /** Link prefix of current group / 当前分组的链接前缀 */
  prefix?: string

  /** Whether the group is expanded by default / 分组是否默认展开 */
  expanded?: boolean

  /**
   * Children of the group
   *
   * 分组的子项
   */
  children: (SidebarHeaderItem | SidebarItem)[]
}

/**
 * A resolved item of the sidebar
 *
 * 解析后的侧边栏条目
 */
export type SidebarItem = SidebarGroupItem | SidebarLinkItem
