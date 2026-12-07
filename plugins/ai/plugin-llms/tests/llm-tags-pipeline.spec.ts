import type { Root } from 'mdast'
import { remark } from 'remark'
import type { Processor } from 'unified'
import { describe, expect, it } from 'vitest'

import { remarkPlease } from '../src/node/remark-plugins/remarkPlease.js'
import { cleanMarkdown } from '../src/node/resolveLLMPages.js'

// Mirrors the remark pipeline used by `resolveLLMPages` for a single page.
const createProcessor = (
  stripHTML: boolean,
): Processor<Root, Root, Root, Root, string> => {
  const processor = remark()
    .use(remarkPlease('unwrap', 'llm-only'))
    .use(remarkPlease('remove', 'llm-exclude'))

  if (stripHTML) processor.use(cleanMarkdown)

  return processor
}

const render = (content: string, stripHTML = true): string =>
  String(createProcessor(stripHTML).processSync(content))

describe('@vuepress/plugin-llms > llm tags > stripHTML (default)', () => {
  it('should keep a single-line `<llm-only>` content', () => {
    expect(render('<llm-only>For LLMs only</llm-only>')).toBe('For LLMs only\n')
  })

  it('should keep a single-node `<llm-only>` block without blank lines', () => {
    expect(render('<llm-only>\n## For LLMs only\n</llm-only>')).toBe(
      '## For LLMs only\n',
    )
  })

  it('should keep `<llm-only>` content in a paragraph', () => {
    expect(render('Human text <llm-only>LLM note</llm-only>')).toBe(
      'Human text LLM note\n',
    )
  })

  it('should remove a single-line `<llm-exclude>` content', () => {
    expect(render('<llm-exclude>For humans only</llm-exclude>')).toBe('')
  })

  it('should remove a single-node `<llm-exclude>` block without blank lines', () => {
    expect(render('<llm-exclude>\n## For humans only\n</llm-exclude>')).toBe('')
  })

  it('should keep the surrounding text of the tags', () => {
    expect(
      render(
        'Before\n\n<llm-only>For LLMs only</llm-only>\n\nAfter\n\n<llm-exclude>For humans only</llm-exclude>\n\nKeep',
      ),
    ).toBe('Before\n\nFor LLMs only\n\nAfter\n\nKeep\n')
  })
})

describe('@vuepress/plugin-llms > llm tags > surrounding content', () => {
  it('should keep the text after a standalone closing tag', () => {
    expect(
      render('<llm-only>\n\n## For LLMs only\n\n</llm-only>\nvisible'),
    ).toBe('## For LLMs only\n\nvisible\n')

    expect(
      render('<llm-exclude>\n\nHidden for humans\n\n</llm-exclude>\nvisible'),
    ).toBe('visible\n')
  })

  it('should keep the content absorbed by a standalone opening tag', () => {
    expect(
      render('<llm-only>\nContent line\n\nMore\n\n</llm-only>\nafter'),
    ).toBe('Content line\n\nMore\n\nafter\n')

    expect(
      render('<llm-exclude>\nContent line\n\nMore\n\n</llm-exclude>\nafter'),
    ).toBe('after\n')
  })
})

describe('@vuepress/plugin-llms > llm tags > stripHTML disabled', () => {
  it('should not leave the `<llm-only>` tags in the output', () => {
    expect(render('<llm-only>For LLMs only</llm-only>', false)).toBe(
      'For LLMs only\n',
    )
  })

  it('should not leave the `<llm-exclude>` tags and content in the output', () => {
    expect(render('<llm-exclude>For humans only</llm-exclude>', false)).toBe('')
  })

  it('should handle empty tags', () => {
    expect(render('<llm-only></llm-only>\n\nKeep', false)).toBe('Keep\n')
    expect(render('<llm-exclude></llm-exclude>\n\nKeep', false)).toBe('Keep\n')
  })

  it('should keep the text next to standalone tags', () => {
    expect(
      render('<llm-only>\n\n## For LLMs only\n\n</llm-only>\nvisible', false),
    ).toBe('## For LLMs only\n\nvisible\n')
    expect(
      render(
        '<llm-exclude>\n\nHidden for humans\n\n</llm-exclude>\nvisible',
        false,
      ),
    ).toBe('visible\n')
  })
})
