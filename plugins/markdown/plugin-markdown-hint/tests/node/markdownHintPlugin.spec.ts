import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { markdownHintPlugin } from '../../src/node/index.js'

describe(markdownHintPlugin, () => {
  it('can be called without options and enables hint containers by default', async () => {
    const app = await createTestApp({
      plugins: [markdownHintPlugin()],
    })

    try {
      const html = app.markdown.render('::: tip\ncontent\n:::', {})

      expect(html).toContain('<div class="hint-container tip">')
      expect(html).toContain('<p class="hint-container-title">Tips</p>')
    } finally {
      app.cleanup()
    }
  })
})
