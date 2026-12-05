import path from 'node:path'

import { createTestApp, createTestPage } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import type { CopyrightPluginOptions } from '../../src/node/index.js'
import { copyrightPlugin } from '../../src/node/index.js'

const getPageCopyrightData = async (
  options: CopyrightPluginOptions,
): Promise<unknown> => {
  const app = await createTestApp({ plugins: [copyrightPlugin(options)] })

  try {
    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'index.md'),
    })

    return page.data.copyright
  } finally {
    app.cleanup()
  }
}

describe(copyrightPlugin, () => {
  it('should let a getter clear the global author and license', async () => {
    await expect(
      getPageCopyrightData({
        author: 'Global Author',
        authorGetter: () => null,
        license: 'MIT',
        licenseGetter: () => '',
      }),
    ).resolves.toStrictEqual({ author: '', license: '' })
  })

  it('should keep falling back to the global author and license', async () => {
    await expect(
      getPageCopyrightData({
        author: 'Global Author',
        authorGetter: () => 'Global Author',
        license: 'MIT',
        licenseGetter: () => 'MIT',
      }),
    ).resolves.toBeUndefined()

    await expect(
      getPageCopyrightData({
        author: 'Global Author',
        license: 'MIT',
      }),
    ).resolves.toBeUndefined()
  })

  it('should fall back to the global author and license when a getter returns undefined', async () => {
    await expect(
      getPageCopyrightData({
        author: 'Global Author',
        // a getter written in JavaScript may return `undefined` by accident
        // @ts-expect-error -- out of the declared `string | null` type
        authorGetter: () => undefined,
        license: 'MIT',
      }),
    ).resolves.toBeUndefined()
  })

  it('should save the copyright text of the page', async () => {
    await expect(
      getPageCopyrightData({
        copyrightGetter: () => 'Copyright :link',
      }),
    ).resolves.toBe('Copyright :link')
  })
})
