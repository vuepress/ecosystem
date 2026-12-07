import { container } from '@mdit/plugin-container'
import type { MarkdownItContainerOptions } from '@mdit/plugin-container'
import type { MarkdownIt, RendererRule, StateInline, Token } from 'markdown-it'

const LLM_ONLY_NAME = 'llm-only'
const LLM_EXCLUDE_NAME = 'llm-exclude'

const LLM_ONLY_INLINE_START = `:${LLM_ONLY_NAME}[`
const LLM_EXCLUDE_INLINE_START = `:${LLM_EXCLUDE_NAME}[`

const EMPTY_RENDERER = (): string => ''

const parseInlineDirective = (state: StateInline, silent: boolean): boolean => {
  const { src, pos } = state

  if (src.charCodeAt(pos) !== 0x3a) return false

  const name = src.startsWith(LLM_ONLY_INLINE_START, pos)
    ? LLM_ONLY_NAME
    : src.startsWith(LLM_EXCLUDE_INLINE_START, pos)
      ? LLM_EXCLUDE_NAME
      : null

  if (!name) return false

  const contentStart =
    pos +
    (name === LLM_ONLY_NAME
      ? LLM_ONLY_INLINE_START.length
      : LLM_EXCLUDE_INLINE_START.length)
  const contentEnd = src.indexOf(']', contentStart)

  if (contentEnd === -1) return false

  if (!silent) {
    if (name === LLM_ONLY_NAME) {
      state.push('llm_only_inline', '', 0)
    } else {
      const token = state.push('llm_exclude_inline', '', 0)

      token.content = src.slice(contentStart, contentEnd)
      token.children = []
      state.md.inline.parse(token.content, state.md, state.env, token.children)
    }
  }

  state.pos = contentEnd + 1

  return true
}

const renderLlmExcludeInline: RendererRule = (
  tokens,
  index,
  options,
  env,
  self,
) => self.renderInline(tokens[index]?.children ?? [], options, env)

/**
 * Hide the tokens inside `llm-only` containers from the human-facing page
 *
 * @param md - Markdown-it instance
 */
const hideLlmOnlyBlocks = (md: MarkdownIt): void => {
  md.core.ruler.push('llm_only_hide', (state) => {
    const tokens: Token[] = []
    let depth = 0

    for (const token of state.tokens) {
      if (token.type === 'container_llm-only_open') depth += 1

      if (depth > 0) {
        if (token.type === 'container_llm-only_close') depth -= 1

        continue
      }

      tokens.push(token)
    }

    state.tokens = tokens
  })
}

const containerOptions = (name: string): MarkdownItContainerOptions => ({
  name,
  // The container markers are only meaningful for LLMs, so the tags are
  // removed from the human-facing page.
  openRenderer: EMPTY_RENDERER,
  closeRenderer: EMPTY_RENDERER,
})

/**
 * Markdown-it plugin applying the `llm-only` and `llm-exclude` directives
 *
 * The block form is `:::llm-only` / `:::llm-exclude`, the inline form is
 * `:llm-only[content]` / `:llm-exclude[content]`.
 *
 * @param md - Markdown-it instance
 */
export const llmDirectivePlugin = (md: MarkdownIt): void => {
  md.use(container, containerOptions(LLM_ONLY_NAME))
  md.use(container, containerOptions(LLM_EXCLUDE_NAME))

  md.inline.ruler.before('text', 'llm_directive_inline', parseInlineDirective)

  md.renderer.rules.llm_only_inline = EMPTY_RENDERER
  md.renderer.rules.llm_exclude_inline = renderLlmExcludeInline

  hideLlmOnlyBlocks(md)
}
