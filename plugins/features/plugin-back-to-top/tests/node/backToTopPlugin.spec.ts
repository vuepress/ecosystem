import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'

import { backToTopPlugin } from '../../src/node/index.js'
import { logger } from '../../src/node/logger.js'

describe('back to top plugin', () => {
  it('should log the options through the plugin logger in debug mode', async () => {
    const info = vi.spyOn(logger, 'info').mockImplementation(() => {})

    const app = await createTestApp({
      debug: true,
      plugins: [backToTopPlugin({ threshold: 200 })],
    })

    try {
      // the log prefix comes from the plugin logger, which names the plugin
      expect(info).toHaveBeenCalledWith('Options', { threshold: 200 })
    } finally {
      info.mockRestore()
      app.cleanup()
    }
  })
})
