import { removeLeadingSlash } from 'vuepress/shared'

import type { LLMState } from '../types.js'
import { stripExt } from './stripExt.js'

/**
 * Prefix a link with the base path
 *
 * The link is returned as is when it already starts with the base.
 *
 * 为链接添加 base 前缀
 *
 * 当链接已经以 base 开头时，会原样返回。
 *
 * @example
 *   withBase('/guide.html', '/docs/') // '/docs/guide.html'
 *
 * @param link - Link to prefix / 要添加前缀的链接
 * @param base - Base path to prepend / 要添加的 base 路径
 * @returns Link with the base path / 带有 base 路径的链接
 */
export const withBase = (link: string, base: string): string =>
  link.startsWith(base) ? link : `${base}${removeLeadingSlash(link)}`

/**
 * Generate a complete link with domain, base, and extension
 *
 * The extension of the page path is replaced by the configured link extension.
 *
 * 生成包含域名、base 和扩展名的完整链接
 *
 * 页面路径的扩展名会被替换为配置的链接扩展名。
 *
 * @param path - Page path (e.g., "/guide.html") / 页面路径（如 "/guide.html"）
 * @param state - State object containing base, domain, and link extension / 包含
 *   base、domain 和链接扩展名的状态对象
 * @returns Generated link with all components / 包含所有组成部分的完整链接
 */
export const generateLink = (
  path: string,
  { base, domain, linkExtension }: LLMState,
): string => {
  const pagePath = withBase(`${stripExt(path)}${linkExtension}`, base)

  return `${domain ?? ''}${pagePath}`
}

/**
 * Generate a complete link for a static resource with its original extension
 *
 * Unlike `generateLink`, the extension of the resource is kept, so it can be
 * used for files such as `llms.txt`.
 *
 * 生成保留原始扩展名的静态资源完整链接
 *
 * 与 `generateLink` 不同，资源的扩展名会被保留，因此可用于 `llms.txt` 等文件。
 *
 * @param path - Resource path (e.g., "/llms.txt") / 资源路径（如 "/llms.txt"）
 * @param state - State object containing base and domain / 包含 base 和 domain
 *   的状态对象
 * @returns Generated link with base and domain / 带有 base 和 domain 的完整链接
 */
export const generateResourceLink = (
  path: string,
  { base, domain }: Pick<LLMState, 'base' | 'domain'>,
): string => `${domain ?? ''}${withBase(path, base)}`
