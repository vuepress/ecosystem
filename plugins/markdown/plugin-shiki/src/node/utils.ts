import type { TransformerCompactLineOption } from '@shikijs/transformers'
import { Logger } from '@vuepress/helper'
import { customAlphabet } from 'nanoid'

const VUE_RE = /-vue$/u

export const TWOSLASH_RE = /\btwoslash\b/u

export const PLUGIN_NAME = '@vuepress/plugin-shiki'

export const logger = new Logger(PLUGIN_NAME)

export const nanoid = customAlphabet('abcdefghijklmnopqrstuvwxyz', 10)

/**
 * Resolve language from code fence info string
 *
 * 从代码围栏信息字符串中解析语言
 *
 * @param info - Code fence info string / 代码围栏信息字符串
 * @returns Resolved language / 解析的语言
 */
export const resolveLanguage = (info: string): string =>
  /^(?<lang>[^ :[{]+)/u
    .exec(info)
    ?.groups?.lang.replace(VUE_RE, '')
    .toLowerCase() ?? ''

/**
 * Resolve the `:v-pre` / `:no-v-pre` marker from a code fence info string
 *
 * The marker resolution mirrors the unexported core `vPrePlugin` from
 * `@vuepress/markdown`: `:v-pre` takes precedence over `:no-v-pre`. Keep this
 * in sync with the core implementation if the markers change.
 *
 * 从代码围栏信息字符串中解析 `:v-pre` / `:no-v-pre` 标记
 *
 * 该标记解析与 `@vuepress/markdown` 中未导出的核心 `vPrePlugin` 保持一致：`:v-pre` 优先于
 * `:no-v-pre`。若核心实现中的标记发生变化，需同步更新此处。
 *
 * @param info - Code fence info string / 代码围栏信息字符串
 * @returns `true` for `:v-pre`, `false` for `:no-v-pre`, `null` otherwise /
 *   `:v-pre` 返回 `true`，`:no-v-pre` 返回 `false`，否则返回 `null`
 */
export const resolveVPre = (info: string): boolean | null => {
  if (/:v-pre\b/u.test(info)) return true
  if (/:no-v-pre\b/u.test(info)) return false

  return null
}

/**
 * Mask single- or double-quoted attribute values without changing the string
 * length
 *
 * 遮蔽单引号或双引号属性值并保持字符串长度不变
 *
 * @param info - Fence info or attributes string / 代码围栏信息或属性字符串
 * @returns String with quoted values replaced by spaces / 引号属性值被替换为空格的字符串
 */
export const maskQuotedAttributeValues = (info: string): string =>
  info.replaceAll(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'/gu, (match) =>
    ' '.repeat(match.length),
  )

/**
 * Convert attributes to line options
 *
 * 将属性转换为行选项
 *
 * 3 steps:
 *
 * 1. Strip directive tokens (e.g. `:collapsed-lines=5`) from attrs
 * 2. Convert attrs into line numbers: `{4,7-13,16,23-27,40}` ->
 *    `[4,7,8,9,10,11,12,13,16,23,24,25,26,27,40]`
 * 3. Convert line numbers into line options: `[{ line: number, classes: string[]
 *    }]`
 *
 * 转换分为三步：
 *
 * 1. 从属性中移除指令标记（如 `:collapsed-lines=5`）
 * 2. 将属性转换为行号数组
 * 3. 将行号数组转换为行选项
 *
 * @param attrs - Attributes string / 属性字符串
 * @returns Line options array / 行选项数组
 */
export const attrsToLines = (attrs: string): TransformerCompactLineOption[] => {
  const strippedAttrs = maskQuotedAttributeValues(attrs).replaceAll(
    /:\S+/gu,
    '',
  )
  const attrsContent = /(?:^|\s)(?<lines>[\d,-]+)\s*$/u
    .exec(strippedAttrs)
    ?.groups?.lines?.trim()
  const result: number[] = []

  if (!attrsContent) return []

  attrsContent
    .split(',')
    .map((lineNumberConfig) => lineNumberConfig.split('-').map(Number))
    .forEach(([start, end]) => {
      if (start && end) {
        result.push(
          ...Array.from({ length: end - start + 1 }, (_, i) => start + i),
        )
      } else {
        result.push(start)
      }
    })

  return result.map((line) => ({
    line,
    classes: ['highlighted'],
  }))
}
