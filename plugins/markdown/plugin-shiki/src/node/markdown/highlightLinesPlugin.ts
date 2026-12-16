// Modified from https://github.com/egoist/markdown-it-highlight-lines
// Now this plugin is only used to normalize line attrs.
// The else part of line highlights logic is in './highlight.ts'.

import type { Markdown } from 'vuepress/markdown'

import { maskQuotedAttributeValues } from '../utils.js'

const HIGHLIGHT_LINES_REGEXP = /\{(?<lines>[\d,-]+?)\}/gu

interface HighlightLinesMatch {
  end: number
  lines: string
  start: number
}

const findHighlightLines = (info: string): HighlightLinesMatch | undefined => {
  // Quoted attribute values may contain braces, such as `title="{1,2}"`.
  const maskedInfo = maskQuotedAttributeValues(info)

  for (const match of maskedInfo.matchAll(HIGHLIGHT_LINES_REGEXP)) {
    const start = match.index
    const previousChar = start > 0 ? maskedInfo[start - 1] : ''
    const isStandalone =
      !previousChar ||
      /\s/u.test(previousChar) ||
      !/\s/u.test(maskedInfo.slice(0, start))

    if (isStandalone) {
      return {
        end: start + match[0].length,
        lines: match.groups?.lines ?? '',
        start,
      }
    }
  }

  return undefined
}

export const highlightLinePlugin = (md: Markdown): void => {
  const { fence } = md.renderer.rules

  md.renderer.rules.fence = (...args): string => {
    const [tokens, idx] = args
    const token = tokens[idx]
    const rawInfo = token.info

    // When markdown-it-attrs is enabled, `{1,3}` is moved into `token.attrs`
    const lineAttr = token.attrs?.find(
      ([name, value]) => !value && /^[\d,-]+$/u.test(name),
    )

    if (lineAttr) {
      token.info = `${rawInfo} ${lineAttr[0]}`.trim()

      return fence(...args)
    }

    const linesMatch = findHighlightLines(rawInfo)

    if (linesMatch) {
      const { end, lines, start } = linesMatch

      // Ensure the next plugin gets the language name and line numbers
      const info = `${rawInfo.slice(0, start)}${rawInfo.slice(end)}`.trim()

      token.info = `${info} ${lines}`.trim()
    }

    return fence(...args)
  }
}
