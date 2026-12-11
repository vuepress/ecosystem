import fs from 'node:fs'
import os from 'node:os'
import nodePath from 'node:path'

import { describe, expect, it } from 'vitest'
import type { App, Bundler } from 'vuepress/core'
import { createBuildApp } from 'vuepress/core'

import { registerComponentsPlugin } from '../src/node/index.js'

const __dirname = import.meta.dirname

// two functions created from the same factory share their source, only the
// captured `prefix` differs
const createName =
  (prefix: string) =>
  (filename: string): string =>
    `${prefix}-${nodePath.parse(filename).name}`

const getClientConfigFile = (
  plugin: unknown,
): ((app: App) => Promise<string>) => {
  const { clientConfigFile } = plugin as {
    clientConfigFile?: (app: App) => Promise<string>
  }

  expect(clientConfigFile).toBeTypeOf('function')

  return clientConfigFile!
}

describe('plugin-register-components > node > client config identifier', () => {
  it('should write a different client config file for each getComponentName', async () => {
    const temp = fs.mkdtempSync(
      nodePath.join(os.tmpdir(), 'register-components-'),
    )

    try {
      const app = createBuildApp({
        source: nodePath.resolve(__dirname, './__fixtures__/components'),
        theme: { name: 'test' },
        bundler: {} as Bundler,
        temp,
      })
      const componentsDir = nodePath.resolve(
        __dirname,
        './__fixtures__/components',
      )
      const pluginA = registerComponentsPlugin({
        componentsDir,
        getComponentName: createName('a'),
      })
      const pluginB = registerComponentsPlugin({
        componentsDir,
        getComponentName: createName('b'),
      })

      const [fileA, fileB] = await Promise.all([
        getClientConfigFile(pluginA)(app),
        getClientConfigFile(pluginB)(app),
      ])
      const [contentA, contentB] = await Promise.all([
        fs.promises.readFile(fileA, 'utf-8'),
        fs.promises.readFile(fileB, 'utf-8'),
      ])

      expect(fileA).not.toBe(fileB)
      expect(contentA).toContain('app.component("a-FooBar"')
      expect(contentB).toContain('app.component("b-FooBar"')
    } finally {
      fs.rmSync(temp, { recursive: true, force: true })
    }
  })
})
