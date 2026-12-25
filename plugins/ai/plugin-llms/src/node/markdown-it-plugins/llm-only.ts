import type { Markdown } from 'vuepress/markdown'

/**
 * Remove content enclosed within `<llm-only>` tags from markdown
 *
 * 从 markdown 中移除 `<llm-only>` 标签包含的内容
 *
 * @example
 *   md.use(llmOnlyPlugin)
 *
 * @param md - MarkdownIt instance / MarkdownIt 实例
 */
export const llmOnlyPlugin = (md: Markdown): void => {
  const START_TAG = '<llm-only>'
  const END_TAG = '</llm-only>'
  const TAG_PAIR_REGEXP = new RegExp(`${START_TAG}[\\s\\S]*?${END_TAG}`, 'gu')

  md.block.ruler.before(
    'html_block',
    'llm-only',
    (state, startLine, endLine, silent) => {
      const start = state.bMarks[startLine] + state.tShift[startLine]

      // strict match <llm-only>
      if (!state.src.startsWith(START_TAG, start)) return false

      let nextLine = startLine
      let endTagIndex = -1

      // find next </llm-only>
      while (nextLine < endLine) {
        const currentLine = state.bMarks[nextLine]
        const lineHeight = state.eMarks[nextLine]

        // check current line include </llm-only>
        const index = state.src.slice(currentLine, lineHeight).indexOf(END_TAG)

        if (index !== -1) {
          endTagIndex = currentLine + index
          break
        }

        nextLine += 1
      }

      if (nextLine >= endLine || endTagIndex === -1) return false
      if (silent) return true

      // Keep a block boundary so content around the tag is not glued
      // together inside tight lists.
      if (state.blkIndent > 0) {
        const token = state.push('llm_only_block', '', 0)
        token.content = ''
        token.map = [startLine, nextLine + 1]
      }

      // 更新状态行号
      state.line = nextLine + 1

      // Keep the text after the closing tag, which is still visible to humans.
      // Keep the original text so inline rules can still remove tags inside
      // inline code, and skip the paragraph only when nothing is left.
      const trailing = state.src
        .slice(endTagIndex + END_TAG.length, state.eMarks[nextLine])
        .trim()

      if (trailing.replaceAll(TAG_PAIR_REGEXP, '').trim()) {
        const paragraphOpen = state.push('paragraph_open', 'p', 1)
        paragraphOpen.map = [nextLine, nextLine + 1]
        const inline = state.push('inline', '', 0)
        inline.content = trailing
        inline.map = [nextLine, nextLine + 1]
        inline.children = []
        state.push('paragraph_close', 'p', -1)

        // Keep a block boundary after the visible text, so it is not glued
        // to the next paragraph inside a tight list.
        if (state.blkIndent > 0) state.push('llm_only_block', '', 0)
      }

      return true
    },
    { alt: ['paragraph', 'reference', 'blockquote'] },
  )

  // Remove inline `<llm-only>` tags together with their content, which would
  // otherwise leak into the human-facing page.
  md.inline.ruler.before('html_inline', 'llm_only_inline', (state, _silent) => {
    const { pos, src } = state
    if (src.slice(pos, pos + START_TAG.length) !== START_TAG) return false

    const end = src.indexOf(END_TAG, pos + START_TAG.length)
    if (end === -1) return false

    state.pos = end + END_TAG.length
    return true
  })

  // Keep a block boundary so content around the tag is not glued together
  // inside tight lists.
  md.renderer.rules.llm_only_block = (): string => '\n'
}
