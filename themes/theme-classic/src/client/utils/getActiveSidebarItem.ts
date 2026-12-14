/**
 * Get the sidebar item whose `href` attribute equals the given href
 *
 * The item is found by comparing the `href` attribute rather than by
 * interpolating the href into a CSS selector, so that an href containing
 * characters that are meaningful in CSS (quotes, backslashes, ...) cannot break
 * the lookup. The href is expected to include the site base, which matches the
 * anchor rendered by the theme when the site is served on a sub-directory.
 *
 * 获取 `href` 属性等于给定 href 的侧边栏条目
 *
 * 通过比较 `href` 属性来查找条目，而不是将 href 拼接进 CSS 选择器，因此含有 CSS 特殊字符（引号、反斜杠等）的 href
 * 不会破坏查找。 href 需要包含站点 base，与站点部署在子目录时主题渲染出的锚点一致。
 *
 * @example
 *   import { getActiveSidebarItem } from '@vuepress/theme-classic/client'
 *
 *   const item = getActiveSidebarItem(
 *     document.querySelector('.vp-sidebar')!,
 *     '/guide/',
 *   )
 *
 * @param sidebar - The sidebar element to search in / 要搜索的侧边栏元素
 * @param href - The href of the sidebar item, including the site base / 侧边栏条目的
 *   href，包含站点 base
 * @returns The sidebar item pointing to the href, or `null` if there is none /
 *   指向该 href 的侧边栏条目，不存在时返回 `null`
 */
export const getActiveSidebarItem = (
  sidebar: Element,
  href: string,
): Element | null => {
  const sidebarItems = sidebar.querySelectorAll(
    '.vp-sidebar-item.auto-link[href]',
  )

  for (const sidebarItem of sidebarItems)
    if (sidebarItem.getAttribute('href') === href) return sidebarItem

  return null
}
