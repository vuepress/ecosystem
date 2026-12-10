import type { Page } from 'vuepress'

/**
 * The pages whose frontmatter sidebar has already been warned about
 *
 * 已经警告过 frontmatter 侧边栏的页面
 */
const warnedPages = new Set<string>()

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value != null && !Array.isArray(value)

/**
 * Check whether a sidebar item asks for the structure generated from the file
 *
 * 检查侧边栏条目是否要求根据文件结构生成
 *
 * @param item - The raw sidebar item / 原始侧边栏条目
 * @returns Whether the item uses `'structure'` / 是否使用了 `'structure'`
 */
const isStructureItem = (item: unknown): boolean => {
  if (!isPlainObject(item)) return false

  if (item.items === 'structure' || item.children === 'structure') return true

  return [item.items, item.children].some(
    (children) =>
      Array.isArray(children) &&
      children.some((child) => isStructureItem(child)),
  )
}

/**
 * Check whether a sidebar value asks for the structure generated from the file
 *
 * The check runs on the raw frontmatter value, so it accepts both the current
 * `items` key and the classic `children` key.
 *
 * 检查侧边栏配置是否要求根据文件结构生成
 *
 * 该检查针对原始的 frontmatter 值，因此同时接受当前的 `items` 键与 classic 的 `children` 键。
 *
 * @param sidebar - The raw sidebar value / 原始侧边栏配置
 * @returns Whether the value uses `'structure'` / 是否使用了 `'structure'`
 */
export const hasStructureSidebar = (sidebar: unknown): boolean => {
  if (sidebar === 'structure') return true
  if (isStructureItem(sidebar)) return true
  if (Array.isArray(sidebar))
    return sidebar.some((item) => isStructureItem(item))
  if (!isPlainObject(sidebar)) return false

  return Object.values(sidebar).some(
    (value) =>
      value === 'structure' ||
      isStructureItem(value) ||
      (Array.isArray(value) && value.some((item) => isStructureItem(item))),
  )
}

/**
 * Warn that the structure sidebar is not supported in a page frontmatter
 *
 * The sidebar structure is generated from the theme config, a page frontmatter
 * cannot declare the data it needs, so the value is ignored and the page falls
 * back to the theme sidebar instead of rendering an empty one.
 *
 * 警告页面 frontmatter 中不支持结构侧边栏
 *
 * 侧边栏结构由主题配置生成，页面 frontmatter 无法声明所需的数据，因此该值会被忽略，页面回退到主题侧边栏，而不是渲染一个空侧边栏。
 *
 * @param page - The page to warn about / 需要警告的页面
 */
export const warnUnsupportedFrontmatterSidebar = (page: Page): void => {
  const pageId = page.filePathRelative ?? page.path

  if (warnedPages.has(pageId)) return

  warnedPages.add(pageId)
  // oxlint-disable-next-line no-console -- the warning is the purpose of this module
  console.warn(
    `[theme-default] The \`sidebar\` frontmatter of \`${pageId}\` uses \`'structure'\`, which is only supported in the theme config. The frontmatter sidebar of this page is ignored, so the theme sidebar is used instead.`,
  )
}
