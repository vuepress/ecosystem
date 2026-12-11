/**
 * This module processes the output of prismjs by wrapping each line of code
 * with a `<span class="line">` and provides simple operations for the line
 * node.
 */

const PRE_OPEN_TAG_RE = /^(?<tag><pre[^]*?>)/u
const CODE_OPEN_TAG_RE = /^(?<tag><code[^]*?>)/u
const FENCE_CLOSE_TAG_RE = /(?<close><\/code><\/pre>(?:\r?\n))?$/u
const NEWLINE_RE = /(?<newline>\r?\n)/gu
const CLASS_RE = /class="(?<class>[^]*)"/u
const CODE_ESCAPE_RE = /\[\\!code/gu

const uniq = <T>(array: T[]): T[] => [...new Set(array)]

/**
 * An opening tag of the highlighted HTML, with its class attribute split out
 *
 * 高亮 HTML 的开始标签，其类属性已被拆分
 */
export interface OpenTag {
  /**
   * Content before the class attribute, e.g. `<pre ` in `<pre
   * class="language-js">`
   *
   * 类属性之前的内容，例如 `<pre class="language-js">` 中的 `<pre `
   *
   * @example
   *   '<pre '
   */
  before: string
  /**
   * Class list of the tag
   *
   * 标签的类名列表
   */
  classList: string[]
  /**
   * Content after the class attribute, e.g. `>`
   *
   * 类属性之后的内容，例如 `>`
   *
   * @example
   *   '>'
   */
  after: string
  /**
   * Content of the tag
   *
   * 标签的内容
   */
  content: string

  /**
   * Get the string representation of the tag
   *
   * 获取标签的字符串表示
   *
   * @returns String representation of the tag / 标签的字符串表示
   */
  toString: () => string
}

type LineHandler = (node: OpenTag, index: number) => void

/**
 * Parser for highlighted HTML code
 *
 * 高亮 HTML 代码的解析器
 */
export interface CodeParser {
  /**
   * Code language
   *
   * 代码语言
   */
  lang: string
  /**
   * Parsed `<pre>` opening tag
   *
   * 解析后的 `<pre>` 开始标签
   */
  pre: OpenTag
  /**
   * Parsed `<code>` opening tag
   *
   * 解析后的 `<code>` 开始标签
   */
  code: OpenTag
  /**
   * Parsed line nodes
   *
   * 解析后的行节点
   */
  lines: OpenTag[]
  /**
   * Add a handler for each line `<span class="line">`
   *
   * 为每个行 `<span class="line">` 添加处理函数
   *
   * @param handler - Line handler / 行处理函数
   */
  line: (handler: LineHandler) => void
  /**
   * Get the string representation of the parsed code
   *
   * 获取解析后代码的字符串表示
   *
   * @returns String representation of the code / 代码的字符串表示
   */
  stringify: () => string
}

const splitLines = (code: string): string[] => {
  const parts = code.split(NEWLINE_RE)
  const lines: string[] = []

  for (let i = 0; i < parts.length; i += 2) lines.push(parts[i])

  return lines
}

const createOpenTag = (
  snippet: string,
  content = '',
  classList: string[] = [],
): OpenTag => {
  const match = CLASS_RE.exec(snippet)

  if (!match) {
    const hashHtml = snippet.length > 1

    return {
      before: hashHtml ? snippet.slice(0, -1) : '',
      classList,
      after: hashHtml ? snippet.slice(-1) : '',
      content,
      toString(): string {
        // oxlint-disable-next-line no-shadow
        const { before, after, classList, content } = this
        const className = uniq(classList).join(' ')

        return `${before}${className && before ? ` class="${className}"` : ''}${after}${content}`
      },
    }
  }

  return {
    before: snippet.slice(0, match.index),
    classList: [...classList, ...match.groups!.class.split(' ')],
    after: snippet.slice(match.index + match[0].length),
    content,
    toString(): string {
      // oxlint-disable-next-line no-shadow
      const { before, after, classList, content } = this
      const className = uniq(classList).join(' ')

      return `${before}${className && before ? ` class="${className}"` : ''}${after}${content}`
    },
  }
}

/**
 * Parse highlighted code and create code parser
 *
 * 解析高亮代码并创建代码解析器
 *
 * @example
 *   import { getCodeParser } from '@vuepress/plugin-prismjs'
 *
 *   const html = '<pre><code>console.log("hello")</code></pre>'
 *   const parser = getCodeParser(html)
 *   parser.line((node, index) => {
 *     if (index === 1) node.classList.push('highlighted')
 *   })
 *
 * @param html - Highlighted HTML content / 高亮 HTML 内容
 * @param lang - Code language / 代码语言
 * @returns Code parser instance / 代码解析器实例
 */
export const getCodeParser = (html: string, lang = ''): CodeParser => {
  let content = html
  const preOpen = PRE_OPEN_TAG_RE.exec(html)?.groups?.tag ?? ''

  content = content.slice(preOpen.length)

  const code = CODE_OPEN_TAG_RE.exec(content)?.groups?.tag ?? ''
  const endLine = FENCE_CLOSE_TAG_RE.exec(content)?.groups?.close ?? ''

  content = content.slice(
    code.length,
    endLine.length ? -endLine.length : content.length,
  )

  const preOpenTag = createOpenTag(preOpen)
  const codeOpenTag = createOpenTag(code)
  const lineNodeList = splitLines(content).map((line) =>
    createOpenTag('<span>', line, ['line']),
  )

  const lineNodeHandlers: LineHandler[] = []

  const addLineNodeHandler = (handler: LineHandler): void => {
    lineNodeHandlers.push(handler)
  }

  const stringify = (): string => {
    const linesContent = lineNodeList.map((line, index) => {
      lineNodeHandlers.forEach((handler) => {
        handler(line, index)
      })
      line.content = line.content.replaceAll(CODE_ESCAPE_RE, '[!code')

      return `${line.toString()}</span>`
    })

    return [
      preOpenTag.toString(),
      codeOpenTag.toString(),
      linesContent.join('\n'),
      endLine,
    ].join('')
  }

  return {
    lang,
    pre: preOpenTag,
    code: codeOpenTag,
    lines: lineNodeList,
    line: addLineNodeHandler,
    stringify,
  }
}
