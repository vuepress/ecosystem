// markdown-it plugin for generating line numbers.
// v-pre block logic is in `../highlight.ts`
import type { Markdown } from 'vuepress/markdown'

import { resolveLanguage } from '../utils.js'

const PRE_ATTRS_REGEXP =
  /<pre(?<before>[\s\S]*?)style="(?<style>[^"]*)"(?<after>[^>]*)>/u

/** Match the opening `<pre>` tag without breaking its quoted attribute values. */
const PRE_OPEN_TAG_REGEXP = /^<pre(?<attrs>(?:[^>"']|"[^"]*"|'[^']*')*)>/u

/** Match the `class` attribute of the opening `<pre>` tag. */
const PRE_CLASS_ATTR_REGEXP =
  /^(?<before>(?:\s+[^\s=/>]+(?:="[^"]*"|='[^']*'|=[^\s>]+)?)*?)(?<attr>\s+class\s*=\s*)(?<quote>["'])(?<classes>[^"']*)\k<quote>/iu

// Prepend the language class to the `class` attribute of an opening `<pre>`
// tag, or add the attribute if it is missing.
const addLanguageClass = (tag: string, languageClass: string): string => {
  const attrs = tag.slice('<pre'.length, -1)
  const match = PRE_CLASS_ATTR_REGEXP.exec(attrs)

  if (!match?.groups) return `<pre class="${languageClass}"${attrs}>`

  const { before, attr, quote, classes } = match.groups
  const value = classes ? `${languageClass} ${classes}` : languageClass

  return `<pre${before}${attr}${quote}${value}${quote}${attrs.slice(match[0].length)}>`
}

export interface MarkdownItPreWrapperOptions {
  /**
   * Wrap the `<pre>` tag with an extra `<div>` or not. Do not disable it unless
   * you understand what's it for
   *
   * - Required for line numbers, title display and code block collapsing
   */
  preWrapper?: boolean
}

/**
 * A markdown-it plugin for wrapping `<pre>` tag with an extra `<div>`
 *
 * 一个用于为 `<pre>` 标签添加额外 `<div>` 包装的 markdown-it 插件
 *
 * @default { preWrapper: true }
 * @param md - MarkdownIt instance / MarkdownIt 实例
 * @param options - Plugin options / 插件选项
 */
export const preWrapperPlugin = (
  md: Markdown,
  { preWrapper = true }: MarkdownItPreWrapperOptions = {},
): void => {
  const rawFence = md.renderer.rules.fence

  md.renderer.rules.fence = (...args): string => {
    let result = rawFence(...args)

    if (!result.startsWith('<pre')) return result

    const [tokens, idx, options] = args
    const token = tokens[idx]

    // get token info
    const info = token.info ? md.utils.unescapeAll(token.info).trim() : ''

    const lang = resolveLanguage(info)
    const languageClass = `${options.langPrefix}${lang}`

    result = result.replace(/<code[^]*?>/u, `<code class="${languageClass}">`)
    if (!preWrapper) {
      return result.replace(PRE_OPEN_TAG_REGEXP, (tag) =>
        addLanguageClass(tag, languageClass),
      )
    }
    let styles = ''

    // before: maybe `v-pre class="shiki *"`
    // after: style="*" tab-index="*"
    result = result.replace(
      PRE_ATTRS_REGEXP,
      (_, before: string, style: string, after: string) => {
        styles = style.trim()
        // Keep `v-pre class="*"`, remove the rest.
        return `<pre ${before.trim()}${after.trimEnd()}>`
      },
    )

    /** Add information to dataset for current code block. */
    return `<div class="${languageClass}" data-highlighter="shiki" data-ext="${lang}" style="${styles}">${result}</div>`
  }
}
