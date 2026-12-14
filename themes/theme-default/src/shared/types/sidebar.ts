// sidebar -------------------------------------------------------------------

/** The sidebar config / 侧边栏配置 */
export type Sidebar = SidebarArray | SidebarMulti | 'structure'

/** The sidebar items of a single sidebar / 单个侧边栏的条目 */
export type SidebarArray = (SidebarItem | SidebarStructureItem)[]

/** The sidebar items as configured by the user / 用户配置的侧边栏条目列表 */
export type SidebarArrayOptions = (
  | SidebarItemOptions
  | SidebarStructureItem
  | string
)[]

/** A sidebar item / 侧边栏条目 */
export interface SidebarItem {
  /** The icon of the item / 条目图标 */
  icon?: string

  /** The text label of the item / 条目文本 */
  text?: string

  /** The link of the item / 条目链接 */
  link?: string

  /** The children of the item / 条目子项 */
  items?: SidebarItem[]

  /**
   * Whether the group is collapsible. When enabled, the group can be collapsed
   * and expanded, and it is expanded when it contains the active link
   *
   * 分组是否可折叠。启用后分组可以折叠与展开，包含当前激活链接时会自动展开
   *
   * @default false
   */
  collapsible?: boolean

  /**
   * Whether the collapsible group is expanded initially
   *
   * 可折叠分组是否默认展开
   *
   * Only works when `collapsible` is `true`.
   *
   * 仅在 `collapsible` 为 `true` 时生效。
   *
   * @default false
   */
  expanded?: boolean

  /**
   * The base path prepended to the relative links of the item and its children
   *
   * 拼接在条目自身及其子项的相对链接前的基路径
   */
  base?: string

  /**
   * The active match pattern, as a regex string
   *
   * 激活匹配模式，正则字符串
   */
  activeMatch?: string

  /**
   * Whether the link must match the current path exactly. Sub paths are only
   * active when this is set to `false`.
   *
   * 链接是否必须与当前路径完全匹配。仅当设为 `false` 时子路径才会激活。
   *
   * @default true
   */
  exact?: boolean

  /**
   * Customize text that appears on the footer of previous/next page /
   * 自定义上一页/下一页文本
   */
  docFooterText?: string

  /** The `rel` attribute / `rel` 属性 */
  rel?: string

  /** The `target` attribute / `target` 属性 */
  target?: string
}

/** The sidebar item as configured by the user / 用户配置的侧边栏条目 */
export interface SidebarItemOptions extends Omit<SidebarItem, 'items'> {
  /** The children of the item / 条目子项 */
  items?: (SidebarItemOptions | string)[]

  /**
   * The children of the item
   *
   * 条目子项
   *
   * @deprecated Use `items` instead.
   * @deprecated 请改用 `items`。
   */
  children?: (SidebarItemOptions | string)[] | 'structure'

  /**
   * The base path prepended to the relative links of the item and its children
   *
   * 拼接在条目自身及其子项的相对链接前的基路径
   *
   * @deprecated Use `base` instead.
   * @deprecated 请改用 `base`。
   */
  prefix?: string
}

/** The sidebar config of each path / 各路径的侧边栏配置 */
export type SidebarMulti = Record<
  string,
  SidebarArray | { items: SidebarArray; base: string } | 'structure' | false
>

/** The sidebar config of each path as configured by the user / 用户配置的各路径侧边栏 */
export type SidebarMultiOptions = Record<
  string,
  | SidebarArrayOptions
  | { items: SidebarArrayOptions; base: string }
  | 'structure'
  | false
>

/** The sidebar config as configured by the user / 用户配置的侧边栏 */
export type SidebarOptions =
  | SidebarArrayOptions
  | SidebarMultiOptions
  | 'structure'
  | false

/**
 * A sidebar group whose children are generated from the file structure
 *
 * 子项由文件结构生成的侧边栏分组
 */
export interface SidebarStructureItem extends Omit<SidebarItem, 'items'> {
  /** Generate the children from the file structure / 由文件结构生成子项 */
  items: 'structure'
}
