import os from 'node:os'

import { describe, expect, it } from 'vitest'
import type { App, Bundler } from 'vuepress/core'
import { createBuildApp } from 'vuepress/core'
import { fs, path } from 'vuepress/utils'

import { prepareClientConfigFile } from '../src/node/index.js'

const __dirname = import.meta.dirname

const createApp = (): App => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'register-components-'))

  return createBuildApp({
    source: path.resolve(__dirname, 'fake-source'),
    theme: { name: 'test' },
    bundler: {} as Bundler,
    temp,
  })
}

const cleanupApp = (app: App): void => {
  fs.rmSync(app.dir.temp(), { recursive: true, force: true })
}

describe('plugin-register-components > node > prepareClientConfigFile', () => {
  it('should write a noop temp file', async () => {
    const app = createApp()

    try {
      const tempFile = await prepareClientConfigFile(
        app,
        {
          components: {},
          componentsDir: null,
          componentsPatterns: ['**/*.vue'],
          getComponentName: (filename) =>
            path.trimExt(filename.replaceAll(/\/|\\/gu, '-')),
        },
        '1',
      )
      const result = (await fs.readFile(tempFile)).toString()

      expect(result).not.toMatch(/app.component/u)
    } finally {
      cleanupApp(app)
    }
  })

  it('should write a correct temp file', async () => {
    const app = createApp()

    try {
      const tempFile = await prepareClientConfigFile(
        app,
        {
          components: {},
          componentsDir: path.resolve(__dirname, './__fixtures__/components'),
          componentsPatterns: ['**/*.vue'],
          getComponentName: (filename) =>
            path.trimExt(filename.replaceAll(/\/|\\/gu, '-')),
        },
        '2',
      )
      const result = (await fs.readFile(tempFile)).toString()

      expect(result).toMatch(/app.component\("FooBar",/u)
    } finally {
      cleanupApp(app)
    }
  })

  it('should override correctly', async () => {
    const app = createApp()

    try {
      const tempFile = await prepareClientConfigFile(
        app,
        {
          components: {
            FooBar: path.resolve(
              __dirname,
              './__fixtures__/components/FooBaz.ts',
            ),
          },
          componentsDir: path.resolve(__dirname, './__fixtures__/components'),
          componentsPatterns: ['**/*.vue'],
          getComponentName: (filename) =>
            path.trimExt(filename.replaceAll(/\/|\\/gu, '-')),
        },
        '3',
      )
      const result = (await fs.readFile(tempFile)).toString()

      expect(result).toMatch(/app.component\("FooBar",.*FooBaz.ts"/u)
    } finally {
      cleanupApp(app)
    }
  })
})
