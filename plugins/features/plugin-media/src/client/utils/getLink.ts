import { isLinkHttp, isLinkWithProtocol } from '@vuepress/helper/client'
import { withBase } from 'vuepress/client'

/**
 * Resolve a media URL against the site base
 *
 * 按站点 base 解析媒体地址
 *
 * URLs that carry a protocol (`http:`, `https:`, `data:`, `blob:`, ...) and
 * protocol-relative URLs are used as they are, every other value is resolved
 * against the site base.
 *
 * 带协议的地址（`http:`、`https:`、`data:`、`blob:` 等）与协议相对地址原样使用，其余地址按站点 base 解析。
 *
 * @param url - Media URL / 媒体地址
 * @returns The resolved URL / 解析后的地址
 */
export const getLink = (url: string): string =>
  isLinkHttp(url) || isLinkWithProtocol(url) ? url : withBase(url)
