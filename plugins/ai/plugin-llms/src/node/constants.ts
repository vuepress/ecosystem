/**
 * Name of the plugin
 *
 * 插件名称
 */
export const PLUGIN_NAME = '@vuepress/plugin-llms'

/**
 * Default title of the `llms.txt` file
 *
 * `llms.txt` 文件的默认标题
 */
export const DEFAULT_LLMS_TITLE = 'LLM Documentation'
/**
 * Default details of the `llms.txt` file
 *
 * `llms.txt` 文件的默认详情
 */
export const DEFAULT_LLMS_DETAILS =
  'This file contains links to all documentation sections.'

/**
 * Default template of the `llms.txt` file
 *
 * It uses the `{title}`, `{description}`, `{alternateLinks}`, `{details}` and
 * `{toc}` variables.
 *
 * `llms.txt` 文件的默认模板
 *
 * 它使用 `{title}`、`{description}`、`{alternateLinks}`、`{details}` 和 `{toc}` 变量。
 */
export const DEFAULT_LLMSTXT_TEMPLATE = `\
# {title}

{description}

{alternateLinks}{details}

## Table of Contents

{toc}\
`

/**
 * Generate a regular expression matching an opening or closing HTML tag
 *
 * 生成匹配 HTML 开始标签或结束标签的正则表达式
 *
 * @example
 *   // To match an opening <a> tag:
 *   const openTagRegex = tagRegex('a', 'open')
 *   console.log(openTagRegex.test('<a>')) // true
 *   console.log(openTagRegex.test('</a>')) // false
 *
 *   // To match a closing </a> tag:
 *   const closedTagRegex = tagRegex('a', 'closed')
 *   console.log(closedTagRegex.test('<a>')) // false
 *   console.log(closedTagRegex.test('</a>')) // true
 *
 * @param tag - Tag name, or a pattern interpolated into the regular expression
 *   / 标签名，或会被插入正则表达式的匹配模式
 * @param type - Whether to match the opening or the closing tag / 匹配开始标签还是结束标签
 * @param flags - Optional `RegExp` flags / 可选的 `RegExp` 标志
 * @returns Regular expression matching the requested tag / 匹配指定标签的正则表达式
 */
export const tagRegex = (
  tag: RegExp | string,
  type: 'closed' | 'open',
  flags?: string,
): RegExp => new RegExp(`<${type === 'open' ? '' : '/'}${tag}>`, flags)

/**
 * Generate a regular expression matching a complete custom tag and its content
 *
 * The generated regular expression matches the opening tag, captures everything
 * in between non-greedily, and then matches the corresponding closing tag.
 *
 * 生成匹配完整自定义标签及其内容的正则表达式
 *
 * 生成的正则表达式会匹配开始标签，非贪婪地捕获其中的所有内容，然后匹配对应的结束标签。
 *
 * @example
 *   const regex = fullTagRegex('note')
 *   const input = '<note>This is a note</note>'
 *   const match = input.match(regex)
 *   console.log(match?.[1]) // "This is a note"
 *
 * @param tag - Tag name, or a pattern interpolated into the regular expression
 *   / 标签名，或会被插入正则表达式的匹配模式
 * @param flags - Optional `RegExp` flags / 可选的 `RegExp` 标志
 * @returns Regular expression capturing the whole tag block / 捕获整个标签块的正则表达式
 */
export const fullTagRegex = (tag: RegExp | string, flags?: string): RegExp =>
  new RegExp(
    `${tagRegex(tag, 'open').source}([\\s\\S]*?)${tagRegex(tag, 'closed').source}`,
    flags,
  )
