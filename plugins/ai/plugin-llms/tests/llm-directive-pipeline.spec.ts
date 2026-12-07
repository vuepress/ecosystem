import markdownIt from 'markdown-it'
import { describe, expect, it } from 'vitest'
import type { App } from 'vuepress'
import type { PluginObject } from 'vuepress/core'

import { llmsPlugin } from '../src/node/llmsPlugin.js'
import { resolveLLMPagesForLocales } from '../src/node/resolveLLMPages.js'

const createApp = (content: string): App =>
  ({
    pages: [
      {
        path: '/page.html',
        pathLocale: '/',
        filePath: '/tmp/plugin-llms/page.md',
        frontmatter: {},
        content,
      },
    ],
    options: { markdown: {} },
  }) as unknown as App

describe('@vuepress/plugin-llms > directive pipeline', () => {
  it('should unwrap and remove directives in generated LLM markdown', async () => {
    const app = createApp(
      [
        '---',
        'title: Page',
        '---',
        '',
        ':::llm-only',
        'Only for LLMs.',
        ':::',
        '',
        ':::llm-exclude',
        'Only for humans.',
        ':::',
        '',
        'Visible to both.',
        '',
      ].join('\n'),
    )

    const pages = await resolveLLMPagesForLocales(app, {
      locales: ['/'],
      stripHTML: true,
      filter: () => true,
      transformMarkdown: (content) => content,
    })
    const [page] = pages.get('/')!

    expect(page.markdown).toContain('Only for LLMs.')
    expect(page.markdown).toContain('Visible to both.')
    expect(page.markdown).not.toContain('Only for humans.')
    expect(page.markdown).not.toContain(':::')
  })

  it('should handle multiple inline directives in one paragraph', async () => {
    const app = createApp(
      [
        'A :llm-only[llm-note] B :llm-exclude[human-note] C :llm-only[second] D',
        '',
      ].join('\n'),
    )

    const pages = await resolveLLMPagesForLocales(app, {
      locales: ['/'],
      stripHTML: true,
      filter: () => true,
      transformMarkdown: (content) => content,
    })
    const [page] = pages.get('/')!

    expect(page.markdown).toContain('A llm-note B  C second D')
    expect(page.markdown).not.toContain('human-note')
    expect(page.markdown).not.toContain(':llm-')
  })

  it('should hide directives from the human-facing page', async () => {
    const app = { env: { isDebug: false } } as unknown as App
    const plugin = (llmsPlugin() as (app: App) => PluginObject)(app)
    const md = markdownIt({ html: true })

    await plugin.extendsMarkdown?.(md, app)

    const rendered = md.render(
      [
        ':::llm-only',
        'Only for LLMs.',
        ':::',
        '',
        ':::llm-exclude',
        'Only for humans.',
        ':::',
        '',
        'Inline :llm-only[hidden] and :llm-exclude[shown].',
        '',
      ].join('\n'),
    )

    expect(rendered).toContain('Only for humans.')
    expect(rendered).toContain('Inline  and shown.')
    expect(rendered).not.toContain('Only for LLMs.')
    expect(rendered).not.toContain('hidden')
    expect(rendered).not.toContain(':::')
  })
})
