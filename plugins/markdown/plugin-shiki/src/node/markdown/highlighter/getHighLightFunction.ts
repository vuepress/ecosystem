import { transformerCompactLineOptions } from '@shikijs/transformers'
import type {
  BundledLanguage,
  BundledTheme,
  HighlighterGeneric,
  ShikiTransformer,
} from 'shiki'
import { isPlainObject } from 'vuepress/shared'

import type { ShikiPluginOptions } from '../../options.js'
import {
  getTransformers,
  whitespaceTransformer,
} from '../../transformers/getTransformers.js'
import { vPreTransformer } from '../../transformers/vuepressTransformers.js'
import type { ShikiHighlightOptions } from '../../types.js'
import { TWOSLASH_RE, attrsToLines, resolveVPre } from '../../utils.js'
import type { MarkdownFilePathGetter } from './createMarkdownFilePathGetter.js'
import type { ShikiLoadLang } from './createShikiHighlighter.js'
import { getLanguage } from './getLanguage.js'
import { handleMustache } from './handleMustache.js'

type MarkdownItHighlight = (
  content: string,
  language: string,
  attrs: string,
) => string

type TwoslashOptions = Pick<ShikiPluginOptions, 'twoslash'>

/**
 * Check whether a code block is going to be transformed by twoslash
 *
 * Twoslash removes the `v-pre` transformer of the block, so the block is
 * compiled by Vue and its mustache must be kept in a single text node.
 *
 * This mirrors the trigger check in the `preprocess` hook of the twoslash
 * transformer, which removes `v-pre` for triggered blocks regardless of the
 * language, so the two checks must stay in sync.
 *
 * @param options - Highlight options / 高亮选项
 * @param attrs - Attributes of the code block / 代码块的属性
 * @returns Whether the code block will be transformed by twoslash / 代码块是否会被
 *   twoslash 转换
 */
const isTwoslashBlock = (
  options: ShikiHighlightOptions & TwoslashOptions,
  attrs: string,
): boolean => {
  const { twoslash } = options

  if (!twoslash) return false

  const explicitTrigger = isPlainObject(twoslash)
    ? (twoslash.explicitTrigger ?? true)
    : true

  if (explicitTrigger === false) return true
  if (explicitTrigger instanceof RegExp) return explicitTrigger.test(attrs)

  return TWOSLASH_RE.test(attrs)
}

/**
 * Get highlight function for markdown-it
 *
 * 获取 markdown-it 的高亮函数
 *
 * @param highlighter - Shiki highlighter instance / Shiki 高亮器实例
 * @param options - Highlight options / 高亮选项
 * @param extraTransformers - Extra transformers / 额外转换器
 * @param loadLang - Language loader function / 语言加载函数
 * @param markdownFilePathGetter - Markdown file path getter / Markdown 文件路径获取器
 * @returns Highlight function for markdown-it / markdown-it 的高亮函数
 */
export const getHighLightFunction = (
  highlighter: HighlighterGeneric<BundledLanguage, BundledTheme>,
  options: ShikiHighlightOptions & TwoslashOptions,
  extraTransformers: ShikiTransformer[] | undefined,
  loadLang: ShikiLoadLang,
  markdownFilePathGetter: MarkdownFilePathGetter,
): MarkdownItHighlight => {
  const transformers = getTransformers(options)
  /**
   * The `v-pre` transformer is only added by the plugin when code blocks should
   * be wrapped with `v-pre`.
   */
  const enableVPre = extraTransformers?.includes(vPreTransformer) ?? false

  /**
   * Languages that have been reported as missing.
   *
   * The state is scoped to this highlight function, which is created once per
   * markdown instance (i.e. per app), so warnings do not leak across apps.
   */
  const warnedLangs = new Set<string>()

  return (content, language, attrs) => {
    /**
     * A block is wrapped with `v-pre` unless it is marked with `:no-v-pre` or
     * transformed by twoslash, which removes the `v-pre` transformer.
     */
    const applyVPre =
      enableVPre &&
      !isTwoslashBlock(options, attrs) &&
      resolveVPre(`${language} ${attrs}`) !== false

    const highlight = (str: string): string =>
      highlighter.codeToHtml(str, {
        lang: getLanguage(
          language,
          options,
          loadLang,
          markdownFilePathGetter,
          warnedLangs,
        ),
        meta: {
          /**
           * Custom `transformers` passed by users may require `attrs`. e.g.
           * [transformerNotationWordHighlight](https://shiki.style/packages/transformers#transformernotationwordhighlight)
           */
          __raw: attrs,
        },
        transformers: [
          ...transformers,
          ...((options.highlightLines ?? true)
            ? [transformerCompactLineOptions(attrsToLines(attrs))]
            : []),
          ...(options.whitespace
            ? whitespaceTransformer(attrs, options.whitespace)
            : []),
          ...(applyVPre
            ? (extraTransformers ?? [])
            : (extraTransformers ?? []).filter(
                (transformer) => transformer !== vPreTransformer,
              )),
          ...(options.transformers ?? []),
        ],
        ...('themes' in options
          ? {
              themes: options.themes,
              defaultColor: false,
            }
          : { theme: options.theme ?? 'nord' }),
        ...(options.removeComments
          ? { includeExplanation: 'scopeName' as const }
          : {}),
      })

    /**
     * A code block with `v-pre` is not compiled by Vue, so the mustache is left
     * as is for Shiki. Otherwise the mustache must be kept in a single text
     * node (and escaped) for Vue interpolation.
     */
    return applyVPre
      ? highlight(content.trimEnd())
      : handleMustache(content, highlight)
  }
}
