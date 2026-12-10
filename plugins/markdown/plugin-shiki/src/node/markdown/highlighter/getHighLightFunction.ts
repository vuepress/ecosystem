import { transformerCompactLineOptions } from '@shikijs/transformers'
import type { ShikiTwoslashOptions } from '@vuepress/shiki-twoslash'
import type {
  BundledLanguage,
  BundledTheme,
  CodeToHastOptions,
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
 * Languages that the twoslash transformer processes by default
 *
 * Mirrors the `langs` option passed by `createTwoslashTransformer`.
 */
const TWOSLASH_DEFAULT_LANGS = ['ts', 'tsx', 'js', 'jsx', 'json', 'vue']

/**
 * Triggers that skip twoslash transformation by default
 *
 * Mirrors the default `disableTriggers` option of `@shikijs/twoslash`.
 */
const TWOSLASH_DEFAULT_DISABLE_TRIGGERS = ['notwoslash', 'no-twoslash']

/**
 * Language aliases used by twoslash by default
 *
 * Mirrors the default `langAlias` option of `@shikijs/twoslash`.
 */
const TWOSLASH_DEFAULT_LANG_ALIAS: Record<string, string> = {
  typescript: 'ts',
  json5: 'json',
  yml: 'yaml',
}

/**
 * Check whether a code block is going to be transformed by twoslash
 *
 * Twoslash removes the `v-pre` transformer of the block, so the block is
 * compiled by Vue and its mustache must be kept in a single text node.
 *
 * This mirrors the filter used by the `preprocess` hook of the twoslash
 * transformer, so that the two checks stay in sync: the language is resolved
 * with `langAlias`, the `langs` option is checked, and `disableTriggers` /
 * `trigger` are matched against the code block meta.
 *
 * @param options - Highlight options / 高亮选项
 * @param language - Resolved language of the code block / 代码块解析后的语言
 * @param content - Content of the code block / 代码块内容
 * @param attrs - Attributes of the code block / 代码块的属性
 * @returns Whether the code block will be transformed by twoslash / 代码块是否会被
 *   twoslash 转换
 */
const isTwoslashBlock = (
  options: ShikiHighlightOptions & TwoslashOptions,
  language: string,
  content: string,
  attrs: string,
): boolean => {
  const { twoslash } = options

  if (!twoslash) return false

  const twoslashOptions: ShikiTwoslashOptions = isPlainObject(twoslash)
    ? twoslash
    : {}
  const {
    langs = TWOSLASH_DEFAULT_LANGS,
    explicitTrigger = true,
    disableTriggers = TWOSLASH_DEFAULT_DISABLE_TRIGGERS,
    langAlias = TWOSLASH_DEFAULT_LANG_ALIAS,
    filter,
  } = twoslashOptions
  const lang = langAlias[language] ?? language

  if (filter) {
    // The custom filter has access to the whole highlight options. Only the
    // language and meta are known before the block is highlighted, which is
    // enough for the common `options.meta?.__raw` checks.
    return filter(lang, content, {
      lang,
      meta: { __raw: attrs },
    } as unknown as CodeToHastOptions)
  }

  const trigger =
    explicitTrigger instanceof RegExp ? explicitTrigger : TWOSLASH_RE

  return (
    langs.includes(lang) &&
    (!explicitTrigger || trigger.test(attrs)) &&
    !disableTriggers.some((disabled) =>
      typeof disabled === 'string'
        ? attrs.includes(disabled)
        : disabled.test(attrs),
    )
  )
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
    const lang = getLanguage(
      language,
      options,
      loadLang,
      markdownFilePathGetter,
      warnedLangs,
    )
    const transformedByTwoslash = isTwoslashBlock(options, lang, content, attrs)
    /**
     * The `v-pre` transformer is kept unless the block is marked with
     * `:no-v-pre` or `v-pre` is disabled by the plugin. When twoslash
     * transforms the block, it removes the transformer itself, so `v-pre` is
     * not applied to that block.
     */
    const useVPreTransformer =
      enableVPre && resolveVPre(`${language} ${attrs}`) !== false
    /**
     * A block without `v-pre` is compiled by Vue, so its mustache must be kept
     * in a single text node (and escaped) for Vue interpolation.
     */
    const escapeMustache = !useVPreTransformer || transformedByTwoslash

    const highlight = (str: string): string =>
      highlighter.codeToHtml(str, {
        lang,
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
          ...(useVPreTransformer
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
    return escapeMustache
      ? handleMustache(content, highlight)
      : highlight(content.trimEnd())
  }
}
