import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'

import { appendSEO } from '../../src/node/appendSEO.js'
import { logger } from '../../src/node/utils/index.js'

describe('seo head generation', () => {
  it('should log the JSON-LD content for the JSON-LD head tags', async () => {
    const app = await createTestApp({
      debug: true,
      files: { 'README.md': '# Home' },
    })
    const info = vi.spyOn(logger, 'info').mockImplementation(() => {})

    appendSEO(app, { hostname: 'https://example.com' })

    const jsonLDLog = info.mock.calls.find(([message]) =>
      String(message).includes('JSON-LD'),
    )

    expect(jsonLDLog).toBeDefined()
    expect(jsonLDLog![1]).toMatchObject({
      '@context': 'https://schema.org',
      '@type': 'Article',
    })
    expect(jsonLDLog![1]).not.toHaveProperty('og:title')

    info.mockRestore()
    app.cleanup()
  })
})
