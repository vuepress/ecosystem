import type {
  CopyrightFrontmatterOptions,
  CopyrightPluginFrontmatter,
} from './frontmatter.js'

/**
 * Resolve the copyright config of a page from its frontmatter
 *
 * `copyright` is the primary key, and `copy` is its deprecated alias. When both
 * are set, `copyright` wins.
 *
 * 从页面 frontmatter 中解析版权配置
 *
 * `copyright` 是主键，`copy` 是它已废弃的别名。两者同时设置时，`copyright` 优先。
 *
 * @param frontmatter - Page frontmatter / 页面 frontmatter
 * @returns Copyright config of the page / 页面的版权配置
 */
export const resolveCopyrightFrontmatter = (
  frontmatter: CopyrightPluginFrontmatter,
): boolean | CopyrightFrontmatterOptions | undefined =>
  // `copy` is the deprecated alias, which is still read for compatibility
  // oxlint-disable-next-line typescript/no-deprecated
  frontmatter.copyright ?? frontmatter.copy
