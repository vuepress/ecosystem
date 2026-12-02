import { readFile } from 'node:fs/promises'

import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import type { PwaPluginOptions } from '../../src/node/options.js'
import { prepareClientConfigFile } from '../../src/node/prepareClientConfigFile.js'

const prepare = async (options: PwaPluginOptions): Promise<string> => {
  const app = await createTestApp({ init: false })

  try {
    return await readFile(await prepareClientConfigFile(app, options), 'utf-8')
  } finally {
    app.cleanup()
  }
}

describe('the PWA client config file', () => {
  it('registers the install component when showInstall is omitted', async () => {
    await expect(prepare({})).resolves.toContain('PwaInstall')
  })

  it('does not register the install component when showInstall is false', async () => {
    await expect(prepare({ showInstall: false })).resolves.not.toContain(
      'PwaInstall',
    )
  })
})
