import { ensureEndingSlash, ensureLeadingSlash } from '@vuepress/helper'
import { sanitizeFileName } from 'vuepress/utils'

/**
 * Normalize a locale path to the form VuePress uses for page paths.
 *
 * VuePress runs every segment of a page path through `sanitizeFileName` and
 * then encodes the result, while a locale path is kept as written in the site
 * config. Normalizing the locale path the same way keeps both comparable.
 *
 * 将语言路径归一化为 VuePress 页面路径使用的形式。
 *
 * VuePress 会清理并编码页面路径，语言路径则保持配置中的原始写法。按相同方式归一化语言路径后，两者才可比较。
 *
 * @param pathLocale - Locale path from the site config / 站点配置中的语言路径
 * @returns Normalized locale path / 归一化后的语言路径
 */
const normalizeLocalePath = (pathLocale: string): string => {
  const sanitizedPath = pathLocale
    .split('/')
    .map((segment) => sanitizeFileName(segment))
    .join('/')

  return ensureLeadingSlash(ensureEndingSlash(encodeURI(sanitizedPath)))
}

/**
 * Get the catalog page paths of a page.
 *
 * The page path is already sanitized and encoded by VuePress, so only the
 * locale path is normalized here. The locale directory itself is included,
 * while the page itself is not.
 *
 * 获取页面需要生成的目录页路径。
 *
 * 页面路径已由 VuePress 完成清理与编码，因此这里只归一化语言路径。结果包含语言目录本身，但不包含页面自身。
 *
 * @param pagePath - Path of the page / 页面路径
 * @param pathLocale - Locale path of the page / 页面所属的语言路径
 * @returns Catalog page paths from the deepest to the shallowest / 由深到浅的目录页路径
 */
export const getCatalogPaths = (
  pagePath: string,
  pathLocale: string,
): string[] => {
  const localePath = normalizeLocalePath(pathLocale)

  // A page may sit outside its locale, for example when a permalink overrides
  // the inferred path. There is no locale directory to walk up to then.
  if (pagePath === localePath || !pagePath.startsWith(localePath)) return []

  const segments = pagePath.split('/').filter(Boolean)
  const localeDepth = localePath.split('/').filter(Boolean).length
  const catalogPaths: string[] = []

  for (let depth = segments.length - 1; depth >= localeDepth; depth -= 1) {
    catalogPaths.push(
      depth === 0 ? '/' : `/${segments.slice(0, depth).join('/')}/`,
    )
  }

  return catalogPaths
}
