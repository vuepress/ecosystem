import type { AutoLinkOptions, NavItemOptions } from './nav.js'

/**
 * Base nav group, has nav items children
 *
 * 基础导航分组，包含子导航条目
 */
export interface NavGroup<T> extends NavItemOptions {
  /** The text of the group / 分组文本 */
  text: string

  /** Link prefix of current group / 当前分组的链接前缀 */
  prefix?: string

  /** Link of current group / 当前分组的链接 */
  link?: string

  /** Children of current group / 当前分组的子项 */
  children: T[]
}

// Navbar types

/**
 * A link item of the navbar
 *
 * 导航栏的链接条目
 */
export type NavbarLinkOptions = AutoLinkOptions | string

/**
 * A dropdown group of the navbar
 *
 * 导航栏的下拉分组
 */
export type NavbarGroupOptions = NavGroup<
  NavbarLinkOptions | NavGroup<NavbarLinkOptions>
>

/**
 * Options of the navbar, set it to `false` to hide the navbar
 *
 * 导航栏配置项，设为 `false` 以隐藏导航栏
 */
export type NavbarOptions = (NavbarGroupOptions | NavbarLinkOptions)[] | false
