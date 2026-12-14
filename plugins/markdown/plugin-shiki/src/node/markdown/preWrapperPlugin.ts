// markdown-it plugin for generating line numbers.
// v-pre block logic is in `../highlight.ts`
import type { Markdown } from 'vuepress/markdown'

import { resolveLanguage } from '../utils.js'

const PRE_ATTRS_REGEXP =
  /<pre(?<before>[\s\S]*?)style="(?<style>[^"]*)"(?<after>[^>]*)>/u

/** Match the opening `<pre>` tag without breaking its quoted attribute values. */
const PRE_OPEN_TAG_REGEXP = /^<pre(?<attrs>(?:[^>"']|"[^"]*"|'[^']*')*)>/u

/** The characters HTML treats as whitespace inside a tag. */
const WHITESPACE_CHARS = new Set([' ', '\t', '\n', '\v', '\f', '\r'])

interface AttributeValue {
  /** The quote around the value, empty when the value is unquoted. */
  quote: string
  /** The parsed value. */
  value: string
  /** The index right after the value in the attribute list. */
  end: number
}

interface TagAttribute {
  /** The index where the attribute name starts in the attribute list. */
  start: number
  /** The index right after the attribute in the attribute list. */
  end: number
  /** The lowercase name of the attribute. */
  name: string
  /** The value of the attribute, missing when it has none. */
  value?: AttributeValue
}

// Read the value of an attribute, starting right after its `=`.
const readAttributeValue = (attrs: string, index: number): AttributeValue => {
  let cursor = index

  while (cursor < attrs.length && WHITESPACE_CHARS.has(attrs[cursor]))
    cursor += 1

  const opening = attrs[cursor]
  const quote = opening === '"' || opening === "'" ? opening : ''
  const start = quote ? cursor + 1 : cursor

  cursor = start

  while (
    cursor < attrs.length &&
    (quote ? attrs[cursor] !== quote : !WHITESPACE_CHARS.has(attrs[cursor]))
  )
    cursor += 1

  // The closing quote is part of the attribute, but not of the value.
  return {
    quote,
    value: attrs.slice(start, cursor),
    end: quote ? cursor + 1 : cursor,
  }
}

// Read the attribute starting at or after `index`. An attribute without a name
// still ends after one character, so that the caller always makes progress.
const readAttribute = (attrs: string, index: number): TagAttribute => {
  let cursor = index

  while (cursor < attrs.length && WHITESPACE_CHARS.has(attrs[cursor]))
    cursor += 1

  const start = cursor

  // An attribute name ends at whitespace, `=`, `/` or the end of the tag.
  while (
    cursor < attrs.length &&
    !WHITESPACE_CHARS.has(attrs[cursor]) &&
    attrs[cursor] !== '=' &&
    attrs[cursor] !== '/'
  )
    cursor += 1

  const name = attrs.slice(start, cursor).toLowerCase()

  // Only the whitespace between the name and `=` belongs to the attribute.
  let equal = cursor

  while (equal < attrs.length && WHITESPACE_CHARS.has(attrs[equal])) equal += 1

  if (attrs[equal] !== '=')
    return { start, end: Math.max(cursor, start + 1), name }

  const value = readAttributeValue(attrs, equal + 1)

  return { start, end: value.end, name, value }
}

// Find the `class` attribute of an opening tag, with or without a value.
//
// The attribute list is tokenized by hand, because a regexp able to skip quoted
// attribute values needs nested quantifiers, which backtrack exponentially on
// crafted input.
const findClassAttribute = (attrs: string): TagAttribute | undefined => {
  let index = 0

  while (index < attrs.length) {
    const attribute = readAttribute(attrs, index)

    if (attribute.name === 'class') return attribute

    index = attribute.end
  }

  return undefined
}

// Prepend the language class to the `class` attribute of an opening `<pre>`
// tag, or add the attribute if it is missing.
const addLanguageClass = (tag: string, languageClass: string): string => {
  const attrs = tag.slice('<pre'.length, -1)
  const attribute = findClassAttribute(attrs)

  if (!attribute) return `<pre class="${languageClass}"${attrs}>`

  const quote = attribute.value?.quote || '"'
  const classes = attribute.value?.value
    ? `${languageClass} ${attribute.value.value}`
    : languageClass

  return `<pre${attrs.slice(0, attribute.start)}class=${quote}${classes}${quote}${attrs.slice(attribute.end)}>`
}

export interface MarkdownItPreWrapperOptions {
  /**
   * Wrap the `<pre>` tag with an extra `<div>` or not. Do not disable it unless
   * you understand what's it for
   *
   * - Required for line numbers, title display and code block collapsing
   *
   * 是否使用额外的 `<div>` 包装 `<pre>` 标签。除非你了解它的用途，否则不要禁用它
   *
   * - 行号、标题显示和代码块折叠需要它
   *
   * @default true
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
    // The language comes from the fence info, so it must be escaped before it
    // is used as an attribute value.
    const escapedLang = md.utils.escapeHtml(lang)
    const languageClass = `${options.langPrefix}${escapedLang}`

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
    return `<div class="${languageClass}" data-highlighter="shiki" data-ext="${escapedLang}" style="${styles}">${result}</div>`
  }
}
