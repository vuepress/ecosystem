import type { StateBlock } from 'markdown-it'
import type { Markdown } from 'vuepress/markdown'

const pushParagraph = (
  state: StateBlock,
  content: string,
  line: number,
): void => {
  const paragraphOpen = state.push('paragraph_open', 'p', 1)
  paragraphOpen.map = [line, line + 1]
  const inline = state.push('inline', '', 0)
  inline.content = content
  inline.map = [line, line + 1]
  inline.children = []
  state.push('paragraph_close', 'p', -1)
}

/**
 * Push a block boundary for content inside a tight list, where hidden paragraph
 * tokens would otherwise be rendered next to each other.
 *
 * @param state - Markdown-it block state / Markdown-it 块级状态
 */
const pushBoundary = (state: StateBlock): void => {
  if (state.blkIndent > 0) state.push('llm_exclude_block', '', 0)
}

/**
 * Only remove the `<llm-exclude>` tag itself, and expand the content contained
 * within the `<llm-exclude>` tag
 *
 * 仅移除 `<llm-exclude>` 标签本身，展开 `<llm-exclude>` 标签包含的内容
 *
 * @example
 *   md.use(llmExcludePlugin)
 *
 * @param md - MarkdownIt instance / MarkdownIt 实例
 */
export const llmExcludePlugin = (md: Markdown): void => {
  const START_TAG = '<llm-exclude>'
  const END_TAG = '</llm-exclude>'

  // A line starting with the tag is parsed as an HTML block by markdown-it
  // (and by VuePress's component plugin) before inline rules run, so handle
  // those lines at block level.
  md.block.ruler.before(
    'html_block',
    'llm_exclude_block',
    (state, startLine, _endLine, silent) => {
      const start = state.bMarks[startLine] + state.tShift[startLine]
      const line = state.src.slice(start, state.eMarks[startLine]).trim()

      if (line === START_TAG || line === END_TAG) {
        if (silent) return true

        pushBoundary(state)

        state.line = startLine + 1
        return true
      }

      if (line.startsWith(END_TAG)) {
        if (silent) return true

        pushBoundary(state)

        const trailing = line.slice(END_TAG.length).trim()

        if (trailing) pushParagraph(state, trailing, startLine)

        pushBoundary(state)

        state.line = startLine + 1
        return true
      }

      if (!line.startsWith(START_TAG)) return false

      if (silent) return true

      // Re-parse the whole line as inline content. The inline rules below
      // remove the tag markers while keeping the content for humans.
      pushBoundary(state)
      pushParagraph(state, line, startLine)
      pushBoundary(state)

      state.line = startLine + 1
      return true
    },
    { alt: ['paragraph', 'reference', 'blockquote'] },
  )

  md.inline.ruler.before(
    'html_inline',
    'llm_exclude_start',
    (state, silent) => {
      const start = state.pos
      if (state.src.slice(start, start + START_TAG.length) !== START_TAG)
        return false

      if (!silent) {
        const token = state.push('llm_exclude_start', 'html_inline', 0)
        token.content = ''
        token.meta = { type: 'start' }
      }
      state.pos += START_TAG.length
      return true
    },
  )

  md.inline.ruler.before('html_inline', 'llm_exclude_end', (state, silent) => {
    const start = state.pos
    if (state.src.slice(start, start + END_TAG.length) !== END_TAG) return false

    if (!silent) {
      const token = state.push('llm_exclude_end', 'html_inline', 0)
      token.content = ''
      token.meta = { type: 'end' }
    }
    state.pos += END_TAG.length
    return true
  })

  md.renderer.rules.llm_exclude_block = (): string => '\n'
  md.renderer.rules.llm_exclude_start = (): string => ''
  md.renderer.rules.llm_exclude_end = (): string => ''
}
