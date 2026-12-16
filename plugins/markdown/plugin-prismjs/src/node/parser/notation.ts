/**
 * This module implements some of the functionalities of the `shiki`
 * transformer. You can use the following magic comments:
 *
 * - Line highlight: `// [!code highlight]`, or `// [!code hl]`
 * - Line diff add: `// [!code ++]`
 * - Line diff remove: `// [!code --]`
 * - Line focus: `// [!code focus]`
 * - Line warning: `// [!code warning]`
 * - Line error: `// [!code error]`
 * - Highlight word: `// [!code word:xxx]` `xxx` can be any word
 *
 * You can also add `:\d` to achieve the same effect for the following `number`
 * lines：
 *
 * - `// [!code highlight:3]`
 * - `// [!code ++:3]`
 * - ...more
 */
import { escapeRegExp } from '../utils/index.js'
import { createNotationRule } from './createNotationRule.js'
import type { CodeParser, OpenTag } from './getCodeParser.js'
import { highlightWordInLine } from './highlightWord.js'

const toArray = <T>(value: T | T[]): T[] =>
  Array.isArray(value) ? value : [value]

// prismjs wraps tokens in `<span>` elements, strip them before inspecting the
// source text of a line. The line content is generated from user-provided
// code, so use a single forward scan instead of a regular expression: a
// `[^>]*` quantifier backtracks quadratically on a long input that contains
// many `<span` without a closing `>`.
const stripSpanTags = (content: string): string => {
  const result: string[] = []
  let cursor = 0

  while (cursor < content.length) {
    const tagStart = content.indexOf('<', cursor)

    if (tagStart === -1) {
      result.push(content.slice(cursor))
      break
    }

    result.push(content.slice(cursor, tagStart))

    if (
      !content.startsWith('<span', tagStart) &&
      !content.startsWith('</span', tagStart)
    ) {
      result.push('<')
      cursor = tagStart + 1
      continue
    }

    const tagEnd = content.indexOf('>', tagStart)

    if (tagEnd === -1) {
      // keep an unterminated tag as plain text
      result.push(content.slice(tagStart))
      break
    }

    cursor = tagEnd + 1
  }

  return result.join('')
}

/**
 * Options for the comment notation marker rule
 *
 * 注释标记规则的选项
 */
export interface NotationCommentMarkerOption {
  /**
   * Map of notation markers to class lists
   *
   * 标记到类名列表的映射
   */
  classMap: Record<string, string[] | string>
  /**
   * Class added to the `<pre>` tag when the notation applies
   *
   * 标记生效时添加到 `<pre>` 标签的类名
   */
  classPre?: string
  /**
   * Notation kind name, used to handle special cases
   *
   * 标记类型名称，用于处理特殊情况
   */
  notation?: string
}

const createNotationCommentMarkerRule = (
  parser: CodeParser,
  { classMap, classPre, notation }: NotationCommentMarkerOption,
): void => {
  const marker = Object.keys(classMap)
    .map((key) => escapeRegExp(key))
    .join('|')
  const diffFocusLines = new Map<OpenTag, Set<string>>()

  createNotationRule(
    parser,
    new RegExp(
      // comment-begin               | marker           | range |   comment-end
      `\\s*(?://|/\\*|<!--|#|--)\\s+\\[!code (${marker})(:\\d+)?\\]\\s*(?:\\*/|-->)?`,
      'u',
    ),
    ([fullMatch, match, range = ':1'], index): boolean => {
      const lineNum = Math.trunc(Number(range.slice(1)))
      const classList = toArray(classMap[match])
      // A marker written on its own line applies to the following lines, while
      // an inline marker applies to its own line first.
      const isStandalone = !stripSpanTags(parser.lines[index].content)
        .replace(fullMatch, '')
        .trim()
      const startIndex = isStandalone ? index + 1 : index
      const endIndex = startIndex + lineNum

      // Apply the classes immediately: the notation lines are removed after the
      // whole pass, so a deferred handler would see shifted indexes.
      for (let i = startIndex; i < parser.lines.length && i < endIndex; i++) {
        const line = parser.lines[i]

        line.classList.push(...classList)

        // fix https://github.com/vuepress/ecosystem/issues/569
        // Only the focus issue within the diff code blocks has been fixed here.
        // In reality, other notations in diff code blocks have similar problems.
        // However, because prismjs does not properly handle lines when processing inserted/deleted content in diff code blocks, the performance of other notations is quite poor.
        if (parser.lang === 'diff' && notation === 'focus') {
          const classNames = diffFocusLines.get(line) ?? new Set<string>()

          for (const className of classList) classNames.add(className)
          diffFocusLines.set(line, classNames)
        }
      }

      if (classPre) parser.pre.classList.push(classPre)

      return true
    },
  )

  // `createNotationRule` rewrites the content of a line again while removing the
  // marker, so the injection has to run after the whole pass. Otherwise, the
  // injection of an inline marker is overwritten by that rewrite.
  for (const [line, classNames] of diffFocusLines) {
    line.content = line.content.replaceAll(
      'class="',
      `class="${[...classNames].join(' ')} `,
    )
  }
}

/**
 * Line highlight
 *
 * 行高亮
 *
 * `// [!code highlight]`, or `// [!code hl]`
 *
 * @param parser - Code parser instance / 代码解析器实例
 */
export const notationHighlight = (parser: CodeParser): void => {
  createNotationCommentMarkerRule(parser, {
    notation: 'highlight',
    classMap: {
      highlight: 'highlighted',
      hl: 'highlighted',
    },
    classPre: 'has-highlighted',
  })
}

/**
 * Line focus
 *
 * 行聚焦
 *
 * `// [!code focus]`
 *
 * @param parser - Code parser instance / 代码解析器实例
 */
export const notationFocus = (parser: CodeParser): void => {
  createNotationCommentMarkerRule(parser, {
    notation: 'focus',
    classMap: {
      focus: 'has-focus',
    },
    classPre: 'has-focused-lines',
  })
}

/**
 * Line diff
 *
 * 行差异
 *
 * `// [!code ++]` and `// [!code --]`
 *
 * @param parser - Code parser instance / 代码解析器实例
 */
export const notationDiff = (parser: CodeParser): void => {
  createNotationCommentMarkerRule(parser, {
    notation: 'diff',
    classMap: {
      '++': 'diff add',
      '--': 'diff remove',
    },
    classPre: 'has-diff',
  })
}

/**
 * Line error level
 *
 * 行错误级别
 *
 * `// [!code warning]` and `// [!code error]`
 *
 * @param parser - Code parser instance / 代码解析器实例
 */
export const notationErrorLevel = (parser: CodeParser): void => {
  createNotationCommentMarkerRule(parser, {
    notation: 'error',
    classMap: {
      error: ['highlighted', 'error'],
      warning: ['highlighted', 'warning'],
    },
    classPre: 'has-highlighted',
  })
}

/**
 * Highlight word
 *
 * 词汇高亮
 *
 * `// [!code word:xxx]`: `xxx` can be any word.
 *
 * @param parser - Code parser instance / 代码解析器实例
 */
export const notationWordHighlight = (parser: CodeParser): void => {
  createNotationRule(
    parser,
    // comment-begin             | marker    | word                 | range |   comment-end
    /\s*(?:\/\/|\/\*|<!--|#|--)\s+\[!code word:(?<word>(?:\\.|[^:\\\]])+)(?<range>:\d+)?\]\s*(?:\*\/|-->)?/u,
    ([, word, range], index): boolean => {
      const lineNum = range
        ? Math.trunc(Number(range.slice(1)))
        : parser.lines.length - 1

      // escape backslashes
      const normalizedWord = word.replaceAll(/\\(?<char>.)/gu, '$<char>')

      parser.lines
        // start from the next line after the comment
        .slice(index + 1, index + 1 + lineNum)
        .forEach((line) => {
          highlightWordInLine(line, normalizedWord)
        })

      return true
    },
  )
}
