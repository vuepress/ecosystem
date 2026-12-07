import { remark } from 'remark'
import remarkDirective from 'remark-directive'
import { describe, expect, it } from 'vitest'

import { remarkLlmDirective } from '../src/node/remark-plugins/remarkLlmDirective.js'

const render = async (content: string): Promise<string> =>
  String(
    await remark()
      .use(remarkDirective)
      .use(remarkLlmDirective)
      .process(content),
  )

describe('@vuepress/plugin-llms > remarkLlmDirective > block directives', () => {
  it('should unwrap llm-only content', async () => {
    await expect(render(':::llm-only\nOnly for LLMs.\n:::\n')).resolves.toBe(
      'Only for LLMs.\n',
    )
  })

  it('should remove llm-exclude content', async () => {
    await expect(
      render(':::llm-exclude\nOnly for humans.\n:::\n'),
    ).resolves.toBe('')
  })

  it('should remove an empty directive', async () => {
    await expect(render(':::llm-only\n:::\n')).resolves.toBe('')
  })

  it('should keep the content around directives', async () => {
    await expect(
      render(
        'Before\n\n:::llm-only\nKept\n:::\n\n:::llm-exclude\nDropped\n:::\n\nAfter\n',
      ),
    ).resolves.toBe('Before\n\nKept\n\nAfter\n')
  })

  it('should handle multiple directives in the same document', async () => {
    await expect(
      render(
        ':::llm-only\nFirst\n:::\n\n:::llm-only\nSecond\n:::\n\n:::llm-exclude\nGone\n:::\n',
      ),
    ).resolves.toBe('First\n\nSecond\n')
  })

  it('should keep markdown inside llm-only', async () => {
    await expect(
      render(':::llm-only\n## Heading\n\n- item\n:::\n'),
    ).resolves.toBe('## Heading\n\n* item\n')
  })

  it('should process nested directives', async () => {
    await expect(
      render('::::llm-only\nOuter\n\n:::llm-exclude\nDropped\n:::\n::::\n'),
    ).resolves.toBe('Outer\n')
  })
})

describe('@vuepress/plugin-llms > remarkLlmDirective > inline directives', () => {
  it('should unwrap inline llm-only content', async () => {
    await expect(
      render('Human text :llm-only[LLM note] here.\n'),
    ).resolves.toBe('Human text LLM note here.\n')
  })

  it('should remove inline llm-exclude content', async () => {
    await expect(
      render('Human text :llm-exclude[human note] here.\n'),
    ).resolves.toBe('Human text  here.\n')
  })

  it('should handle an empty inline directive', async () => {
    await expect(render('A :llm-only[] B\n')).resolves.toBe('A  B\n')
  })

  it('should ignore unknown inline directives', async () => {
    await expect(render(':note[content]\n')).resolves.toBe(':note[content]\n')
  })

  it('should handle multiple inline directives in one paragraph', async () => {
    await expect(
      render(
        'A :llm-only[only-llm] B :llm-exclude[only-human] C :llm-only[second] D\n',
      ),
    ).resolves.toBe('A only-llm B  C second D\n')
  })

  it('should handle adjacent inline directives', async () => {
    await expect(
      render(':llm-only[kept]:llm-exclude[dropped]\n'),
    ).resolves.toBe('kept\n')
  })
})
