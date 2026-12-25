import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { markdownTabPlugin } from '../../src/node/index.js'

describe(markdownTabPlugin, () => {
  it('can be called without options', async () => {
    const app = await createTestApp({
      plugins: [markdownTabPlugin()],
    })

    try {
      expect(app.markdown.render('plain text', {})).toBe('<p>plain text</p>\n')
    } finally {
      app.cleanup()
    }
  })
})
