/* oxlint-disable typescript/no-explicit-any -- Theme types are ported from VitePress */
import type { ThemePageData } from './page.js'

/**
 * The layout state returned by `useLayout`
 *
 * `useLayout` 返回的布局状态
 */
// nav -----------------------------------------------------------------------

/** A nav item / 导航条目 */
export type NavItem = NavItemComponent | NavItemWithLink | NavItemWithChildren

/** A group of nav items / 导航条目分组 */
export interface NavItemChildren {
  /** The icon of the group / 分组图标 */
  icon?: string

  /** The text of the group / 分组文本 */
  text?: string

  /** The items of the group / 分组条目 */
  items: NavItemWithLink[]

  /** Base path of the links / 链接的基础路径 */
  base?: string

  /**
   * Whether the links must match the current path exactly
   *
   * 链接是否必须与当前路径完全匹配
   *
   * @default false
   */
  exact?: boolean
}

/** A nav item rendered by a component / 由组件渲染的导航条目 */
export interface NavItemComponent {
  /** The component name / 组件名称 */
  component: string

  /** The component props / 组件属性 */
  props?: Record<string, any>
}

/** A nav item with children / 带子项的导航条目 */
export interface NavItemWithChildren {
  /** The icon of the item / 条目图标 */
  icon?: string

  /** The text of the item / 条目文本 */
  text?: string

  /** The items of the item / 条目子项 */
  items: (
    | NavItemComponent
    | NavItemChildren
    | NavItemWithChildren
    | NavItemWithLink
  )[]

  /** The active match pattern, as a regex string / 激活匹配模式，正则字符串 */
  activeMatch?: string

  /** Base path of the links / 链接的基础路径 */
  base?: string

  /**
   * Whether the links must match the current path exactly
   *
   * 链接是否必须与当前路径完全匹配
   *
   * @default false
   */
  exact?: boolean
}

/** A nav item with a link / 带链接的导航条目 */
export interface NavItemWithLink {
  /**
   * The icon of the item, falls back to the icon of the page metadata
   *
   * 条目图标，省略时回退到页面元数据的图标
   */
  icon?: string

  /**
   * The text of the item, falls back to the title of the page metadata
   *
   * 条目文本，省略时回退到页面元数据的标题
   */
  text?: string

  /** The link of the item / 条目链接 */
  link: string | ((payload: ThemePageData) => string)

  /** The children of the item / 条目子项 */
  items?: never

  /** The active match pattern, as a regex string / 激活匹配模式，正则字符串 */
  activeMatch?: string

  /**
   * Whether the link must match the current path exactly
   *
   * 链接是否必须与当前路径完全匹配
   *
   * @default false
   */
  exact?: boolean

  /** The `rel` attribute / `rel` 属性 */
  rel?: string

  /** The `target` attribute / `target` 属性 */
  target?: string

  /** Whether to hide the external link icon / 是否隐藏外部链接图标 */
  noIcon?: boolean
}
// navbar options -------------------------------------------------------------

/**
 * A navbar group, whose links can be nested under `items`
 *
 * 导航栏分组，链接可以通过 `items` 嵌套
 */
export interface NavbarGroupOptions {
  /** The icon of the group / 分组图标 */
  icon?: string

  /** The text of the group / 分组文本 */
  text: string

  /** The items of the group / 分组条目 */
  items?: (NavbarGroupOptions | NavItem | string)[]

  /**
   * The children of the group
   *
   * 分组条目
   *
   * @deprecated Use `items` instead.
   * @deprecated 请改用 `items`。
   */
  children?: (NavbarGroupOptions | NavItem | string)[]

  /** Base path of the links / 链接的基础路径 */
  base?: string

  /**
   * The base path of the links
   *
   * 链接的基础路径
   *
   * @deprecated Use `base` instead.
   * @deprecated 请改用 `base`。
   */
  prefix?: string

  /** The active match pattern, as a regex string / 激活匹配模式，正则字符串 */
  activeMatch?: string

  /**
   * Whether the links must match the current path exactly
   *
   * 链接是否必须与当前路径完全匹配
   *
   * @default false
   */
  exact?: boolean
}

/** A navbar item as configured by the user / 用户配置的导航栏条目 */
export type NavbarItemOptions = NavItem | NavbarGroupOptions | string

/** The navbar items as configured by the user / 用户配置的导航栏条目列表 */
export type NavbarOptions = NavbarItemOptions[] | false
