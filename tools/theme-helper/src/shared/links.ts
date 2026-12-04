import { ensureLeadingSlash } from '@vuepress/helper/shared'
import { removeEndingSlash } from 'vuepress/shared'

/**
 * The pattern of an external URL
 *
 * 外部链接的匹配模式
 */
export const EXTERNAL_URL_RE = /^(?:[a-z]+:|\/\/)/iu

// the hash is trimmed at the text fragment marker, e.g. `#heading:~:text=foo`
const getHash = (link: string): string => {
  const hashIndex = link.indexOf('#')

  if (hashIndex === -1) return ''

  const hash = link.slice(hashIndex)
  const fragmentIndex = hash.indexOf(':~:')

  return fragmentIndex === -1 ? hash : hash.slice(0, fragmentIndex)
}
const INDEX_OR_EXT_RE =
  /(?:(?<slash>^|\/)(?:index|readme))?(?:\.(?:md|html))?$/iu

/**
 * Check whether a link points outside of the site
 *
 * 判断链接是否指向站点外部
 *
 * @param path - The link to check / 要检查的链接
 * @returns Whether the link is external / 链接是否指向站点外部
 */
export const isExternal = (path: string): boolean => EXTERNAL_URL_RE.test(path)

/**
 * Decode a route path, keeping the raw path when it contains a malformed escape
 *
 * 解码路由路径，遇到非法的转义时保留原始路径
 *
 * @param path - The route path / 路由路径
 * @returns The decoded path / 解码后的路径
 */
export const decodePath = (path: string): string => {
  try {
    return decodeURI(path)
  } catch {
    return path
  }
}

/**
 * Normalize a route path to its page path
 *
 * The hash and the query are removed, and so is the `index` / `README` file
 * name and the `.md` / `.html` extension, so that `/guide/`,
 * `/guide/index.html` and `/guide/README.md` all normalize to `/guide/`.
 *
 * 将路由路径归一化为页面路径
 *
 * 移除 hash、查询参数、`index` 文件名以及 `.md` / `.html` 扩展名，因此
 * `/guide/`、`/guide/index.html` 与 `/guide/README.md` 都会归一化为 `/guide/`。
 *
 * @param path - The route path / 路由路径
 * @returns The normalized path / 归一化后的路径
 */
export const normalize = (path: string): string => {
  const decodedPath = decodePath(path)
  const hashIndex = decodedPath.indexOf('#')
  const queryIndex = decodedPath.indexOf('?')
  const indexes = [hashIndex, queryIndex].filter((index) => index >= 0)
  const pagePath =
    indexes.length === 0
      ? decodedPath
      : decodedPath.slice(0, Math.min(...indexes))

  return pagePath.replace(INDEX_OR_EXT_RE, '$<slash>')
}

// an invalid pattern should not break the rendering, the link is inactive then
const testMatch = (pattern: string, path: string): boolean => {
  try {
    return new RegExp(pattern, 'u').test(path)
  } catch {
    return false
  }
}

/**
 * Check whether a link matches the current route
 *
 * 判断链接是否匹配当前路由
 *
 * @param currentPath - The current route path / 当前路由路径
 * @param currentHash - The current route hash / 当前路由 hash
 * @param matchPath - The link to match / 要匹配的链接
 * @param asRegex - Whether to treat the link as a regular expression /
 *   是否把链接当作正则表达式
 * @param skipHashCheck - Whether to ignore the hash / 是否忽略 hash
 * @returns Whether the link matches / 链接是否匹配
 */
export const isActive = (
  currentPath: string,
  currentHash: string,
  matchPath: string,
  asRegex = false,
  skipHashCheck = false,
): boolean => {
  const normalizedPath = normalize(ensureLeadingSlash(currentPath))

  if (asRegex) return testMatch(matchPath, normalizedPath)

  if (normalize(matchPath) !== normalizedPath) return false
  if (skipHashCheck) return true

  const hash = getHash(matchPath)

  return hash ? currentHash === hash : true
}

/**
 * Whether a link is active under the current route
 *
 * It follows the behavior of the client `AutoLink` resolver: the link is active
 * for its sub paths unless `exact` is enabled, and `activeMatch` tests the
 * current route with a regular expression.
 *
 * Both the current path and the link accept unnormalized page paths: the
 * `index` / `README` file name, the `.md` / `.html` extension, the query and
 * the hash are normalized internally, and the leading slash is optional for
 * both of them. A trailing slash does not change the page a link points to.
 *
 * 判断链接在当前路由下是否激活
 *
 * 行为与客户端 `AutoLink` 解析器一致：未启用 `exact` 时子路径同样算激活，`activeMatch` 则用正则匹配当前路由。
 *
 * 当前路径与链接都接受未规范化的页面路径：`index` / `README` 文件名、`.md` / `.html` 扩展名、查询参数与 hash
 * 都会在内部归一化，两者都可以省略前导斜杠，末尾斜杠不影响链接指向的页面。
 *
 * @param currentPath - The route path of the current page, unnormalized page
 *   paths are accepted / 当前页面的路由路径，接受未规范化的页面路径
 * @param currentHash - The hash of the current route / 当前路由的 hash
 * @param link - The link to test, unnormalized page paths are accepted /
 *   需要判断的链接，接受未规范化的页面路径
 * @param options - The active options / 激活选项
 * @param options.activeMatch - Pattern to match the current route / 匹配当前路由的模式
 * @param options.exact - Whether the link must match the current route exactly
 *   / 链接是否必须与当前路由完全一致
 * @param options.skipHashCheck - Whether to ignore the hash / 是否忽略 hash
 * @returns Whether the link is active / 链接是否激活
 */
export const isLinkActive = (
  currentPath: string,
  currentHash: string,
  link: string,
  {
    activeMatch,
    exact = false,
    skipHashCheck = false,
  }: {
    activeMatch?: string
    exact?: boolean
    skipHashCheck?: boolean
  } = {},
): boolean => {
  if (!link) return false
  if (link.startsWith('#')) return link === currentHash

  const normalizedPath = normalize(ensureLeadingSlash(currentPath))

  // the current path and the link are normalized in the same way, so a relative
  // link without the leading slash is treated like an absolute one
  const linkPath = ensureLeadingSlash(link)

  if (activeMatch) return testMatch(activeMatch, normalizedPath)

  if (isActive(currentPath, currentHash, linkPath, false, skipHashCheck))
    return true

  // the root link is an exact match, otherwise every page would be active
  if (exact) return false

  const normalizedLink = normalize(linkPath)

  if (normalizedLink === '/') return normalizedPath === '/'

  // a directory link and the page route of the same page differ by the trailing
  // slash, e.g. `/guide/install/` and `/guide/install.html`
  const pathSegment = removeEndingSlash(normalizedPath)
  const linkSegment = removeEndingSlash(normalizedLink)

  // the link must end at a path segment boundary, otherwise `/guide` would be
  // active on `/guidebook/` as well
  return (
    pathSegment === linkSegment || pathSegment.startsWith(`${linkSegment}/`)
  )
}

/**
 * A sidebar item that can be checked for an active link
 *
 * Both `items` and `children` are supported as the children key, so that the
 * themes with different sidebar shapes can share the check.
 *
 * 可判断激活链接的侧边栏条目
 *
 * 子项字段同时支持 `items` 与 `children`，因此不同侧边栏结构的主题可以共用该判断。
 */
export interface ActiveLinkItem {
  /** The link of the item / 条目链接 */
  link?: string
  /** The text of the item, used to render the label / 条目文本，用于渲染标签 */
  text?: string
  /** Pattern to match the current route / 匹配当前路由的模式 */
  activeMatch?: string
  /** Whether the link must match the current route exactly / 链接是否必须与当前路由完全一致 */
  exact?: boolean
  /** The children of the item / 条目子项 */
  items?: readonly ActiveLinkItem[]
  /**
   * The children of the item, used by the themes that name the children
   * `children` / 条目子项，供子项字段名为 `children` 的主题使用
   */
  children?: readonly ActiveLinkItem[]
}

const isItemArray = (
  items: ActiveLinkItem | readonly ActiveLinkItem[],
): items is readonly ActiveLinkItem[] => Array.isArray(items)

const getChildren = (item: ActiveLinkItem): readonly ActiveLinkItem[] =>
  item.items ?? item.children ?? []

/**
 * Check whether the given sidebar item contains any active link
 *
 * 判断给定侧边栏条目是否包含激活的链接
 *
 * @param path - The route path of the current page / 当前页面的路由路径
 * @param hash - The hash of the current route / 当前路由的 hash
 * @param items - The sidebar items to check / 需要判断的侧边栏条目
 * @param skipHashCheck - Whether to ignore the hash / 是否忽略 hash
 * @returns Whether any link of the items is active / 条目中是否有链接激活
 */
export const hasActiveLink = (
  path: string,
  hash: string,
  items: ActiveLinkItem | readonly ActiveLinkItem[],
  skipHashCheck = false,
): boolean => {
  if (isItemArray(items))
    return items.some((item) => hasActiveLink(path, hash, item, skipHashCheck))

  const item = items
  const { link, activeMatch, exact } = item

  if (
    link &&
    isLinkActive(path, hash, link, {
      activeMatch,
      // sidebar links are exact by default, sub paths are active only when
      // `exact: false` is set explicitly
      exact: exact ?? true,
      skipHashCheck,
    })
  )
    return true

  return getChildren(item).some((child) =>
    hasActiveLink(path, hash, child, skipHashCheck),
  )
}
