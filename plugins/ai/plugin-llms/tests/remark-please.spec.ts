import { remark } from 'remark'
import { describe, expect, it } from 'vitest'

import { remarkPlease } from '../src/node/remark-plugins/remarkPlease.js'

describe('@vuepress/plugin-llms > remarkPlease > unwrap', () => {
  const instance = remark().use(remarkPlease('unwrap', 'llm-only'))

  it('should unwrap content from a single HTML node', () => {
    const content = '<llm-only>Special text for LLMs</llm-only>'

    expect(instance.processSync(content).toString()).toBe(
      'Special text for LLMs\n',
    )
  })

  it('should unwrap content between separate HTML nodes', () => {
    const content = '<llm-only>\n\n## Special section for LLMs\n\n</llm-only>'

    expect(instance.processSync(content).toString()).toBe(
      '## Special section for LLMs\n',
    )
  })

  it('should handle multiple blocks of content', () => {
    const content =
      '<llm-only>First block</llm-only>\n\nRegular content\n\n<llm-only>Second block</llm-only>'

    expect(instance.processSync(content).toString()).toBe(
      'First block\n\nRegular content\n\nSecond block\n',
    )
  })

  it('should keep the text surrounding a single HTML node', () => {
    expect(
      instance
        .processSync('<llm-only>\nSpecial text\n</llm-only>\nvisible')
        .toString(),
    ).toBe('Special text\n\nvisible\n')
  })

  it('should unwrap multiple tags inside the same HTML node', () => {
    expect(
      instance
        .processSync(
          '<llm-only>\nFirst\n</llm-only>\n<llm-only>\nSecond\n</llm-only>',
        )
        .toString(),
    ).toBe('First\n\nSecond\n')
  })

  it('should remove an empty tag', () => {
    expect(instance.processSync('<llm-only></llm-only>').toString()).toBe('')
  })

  it('should keep the text absorbed by a separate closing tag', () => {
    expect(
      instance
        .processSync('<llm-only>\n\n## For LLMs\n\n</llm-only>\nvisible')
        .toString(),
    ).toBe('## For LLMs\n\nvisible\n')
  })

  it('should keep the content absorbed by a separate opening tag', () => {
    expect(
      instance
        .processSync('<llm-only>\nContent line\n\nMore\n\n</llm-only>\nafter')
        .toString(),
    ).toBe('Content line\n\nMore\n\nafter\n')
  })
})

describe('@vuepress/plugin-llms > remarkPlease > remove', () => {
  const instance = remark().use(remarkPlease('remove', 'llm-exclude'))

  it('should remove a single HTML node with content', () => {
    const content = '<llm-exclude>\n## Section to remove\n</llm-exclude>'

    expect(instance.processSync(content).toString()).toBe('')
  })

  it('should remove content between separate HTML nodes', () => {
    const content = '<llm-exclude>\n\n## Section to remove\n\n</llm-exclude>'

    expect(instance.processSync(content).toString()).toBe('')
  })

  it('should remove multiple blocks', () => {
    const content =
      '<llm-exclude>First block to remove</llm-exclude>\n\nKeep this content\n\n<llm-exclude>Second block to remove</llm-exclude>\n\n<llm-exclude>Third block to remove</llm-exclude>'

    expect(instance.processSync(content).toString()).toBe('Keep this content\n')
  })

  it('should keep the text surrounding a single HTML node', () => {
    expect(
      instance
        .processSync('<llm-exclude>\nHidden\n</llm-exclude>\nvisible')
        .toString(),
    ).toBe('visible\n')
  })

  it('should keep the text outside a separate closing tag', () => {
    expect(
      instance
        .processSync('<llm-exclude>\n\nHidden\n\n</llm-exclude>\nvisible')
        .toString(),
    ).toBe('visible\n')
  })

  it('should keep the text after a separate closing tag when the opening tag absorbs content', () => {
    expect(
      instance
        .processSync(
          '<llm-exclude>\nContent line\n\nMore\n\n</llm-exclude>\nafter',
        )
        .toString(),
    ).toBe('after\n')
  })

  it('should remove multiple tags inside the same HTML node', () => {
    expect(
      instance
        .processSync(
          '<llm-exclude>\nFirst\n</llm-exclude> keep <llm-exclude>Second</llm-exclude>',
        )
        .toString(),
    ).toBe('keep\n')
  })
})
