import { load } from 'cheerio'
import type { CheerioOptions } from 'cheerio'

/**
 * Default options for parsing HTML with cheerio
 *
 * 使用 cheerio 解析 HTML 的默认选项
 */
export const cheerioOptions: CheerioOptions = {
  xml: {
    xmlMode: false,
    recognizeSelfClosing: true,
    decodeEntities: false,
  },
}

/**
 * A shared empty cheerio instance, used to parse and serialize HTML strings
 *
 * 共享的空 cheerio 实例，用于解析与序列化 HTML 字符串
 */
export const cheerio = load('', cheerioOptions)
