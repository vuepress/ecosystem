import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { prismjsPlugin } from '../src/node/index.js'

const renderCodeFence = (
  app: Awaited<ReturnType<typeof createTestApp>>,
): string => app.markdown.render('```vue\n{{ message }}\n```\n', {})

describe('@vuepress/plugin-prismjs > prismjsPlugin', () => {
  it('should read highlighter options from markdown.code', async () => {
    const app = await createTestApp({
      markdown: {
        code: {
          lineNumbers: false,
        },
      } as never,
      plugins: [prismjsPlugin()],
    })

    try {
      const html = renderCodeFence(app)

      expect(html).toContain('data-highlighter="prismjs"')
      expect(html).not.toContain('line-numbers-mode')
      expect(html).not.toContain('vp-line-numbers')
    } finally {
      app.cleanup()
    }
  })

  it('should let plugin options override markdown.code', async () => {
    const app = await createTestApp({
      markdown: {
        code: {
          preloadLanguages: ['javascript'],
          lineNumbers: false,
        },
      } as never,
      plugins: [prismjsPlugin({ lineNumbers: true })],
    })

    try {
      const html = renderCodeFence(app)

      expect(html).toContain('line-numbers-mode')
      expect(html).toContain('vp-line-numbers')
    } finally {
      app.cleanup()
    }
  })

  it('should preserve v-pre on highlighted code blocks', async () => {
    const app = await createTestApp({
      plugins: [prismjsPlugin()],
    })

    try {
      const html = renderCodeFence(app)

      expect(html).toMatch(/<pre v-pre[^>]*><code/u)
      expect(html).toContain('{{ message }}')
    } finally {
      app.cleanup()
    }
  })
})
