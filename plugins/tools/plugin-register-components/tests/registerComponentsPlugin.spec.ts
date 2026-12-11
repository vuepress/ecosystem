import fs from 'node:fs'
import os from 'node:os'
import nodePath from 'node:path'

import { watch } from 'chokidar'
import { describe, expect, it, vi } from 'vitest'
import type { App, Bundler } from 'vuepress/core'
import { createBuildApp } from 'vuepress/core'

import { registerComponentsPlugin } from '../src/node/index.js'

const __dirname = import.meta.dirname

const { watcher } = vi.hoisted(() => {
  const mockWatcher = {
    on: vi.fn<(...args: unknown[]) => void>(),
    close: vi.fn<() => void>(),
  }

  return { watcher: mockWatcher }
})

const { prepareClientConfigFile } = vi.hoisted(() => ({
  prepareClientConfigFile: vi.fn<(...args: unknown[]) => Promise<string>>(() =>
    Promise.resolve('/tmp/register-components/clientConfig.js'),
  ),
}))

vi.mock(import('chokidar'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    watch: vi.fn<() => typeof watcher>(
      () => watcher,
    ) as unknown as typeof actual.watch,
  }
})

vi.mock(import('../src/node/prepareClientConfigFile.js'), () => ({
  prepareClientConfigFile,
}))

const getPluginField = (plugin: unknown, key: string): unknown =>
  (plugin as Record<string, unknown>)[key]

const getClientConfigFile = (
  plugin: unknown,
): ((app: App) => Promise<string>) => {
  const clientConfigFile = getPluginField(plugin, 'clientConfigFile')

  expect(clientConfigFile).toBeTypeOf('function')

  return clientConfigFile as (app: App) => Promise<string>
}

const getOnWatched = (
  plugin: unknown,
): ((app: App, watchers: { close: () => void }[]) => void) => {
  const onWatched = getPluginField(plugin, 'onWatched')

  expect(onWatched).toBeTypeOf('function')

  return onWatched as (app: App, watchers: { close: () => void }[]) => void
}

const getWatcherHandler = (event: string): (() => void) => {
  const call = watcher.on.mock.calls.find(([name]) => name === event)

  expect(call).toBeDefined()

  return call![1] as () => void
}

const createApp = (): App =>
  createBuildApp({
    source: nodePath.resolve(__dirname, './__fixtures__/components'),
    theme: { name: 'test' },
    bundler: {} as Bundler,
    temp: fs.mkdtempSync(nodePath.join(os.tmpdir(), 'register-components-')),
  })

const cleanupApp = (app: App): void => {
  fs.rmSync(app.dir.temp(), { recursive: true, force: true })
}

describe('plugin-register-components > node > registerComponentsPlugin', () => {
  it('should expose the plugin name and allow multiple instances', () => {
    const plugin = registerComponentsPlugin()

    expect(getPluginField(plugin, 'name')).toBe(
      '@vuepress/plugin-register-components',
    )
    expect(getPluginField(plugin, 'multiple')).toBe(true)
  })

  it('should prepare the client config file with the resolved options', async () => {
    vi.clearAllMocks()

    const app = createApp()

    try {
      const componentsDir = nodePath.resolve(
        __dirname,
        './__fixtures__/components',
      )
      const plugin = registerComponentsPlugin({ componentsDir })

      const clientConfig = await getClientConfigFile(plugin)(app)

      expect(clientConfig).toBe('/tmp/register-components/clientConfig.js')
      expect(prepareClientConfigFile).toHaveBeenCalledWith(
        app,
        expect.objectContaining({
          components: {},
          componentsDir,
          componentsPatterns: ['**/*.vue'],
          getComponentName: expect.any(Function),
        }),
        expect.any(String),
      )
    } finally {
      cleanupApp(app)
    }
  })

  it('should not watch anything without a components directory', () => {
    vi.clearAllMocks()

    const app = createApp()

    try {
      const watchers: { close: () => void }[] = []

      getOnWatched(registerComponentsPlugin())(app, watchers)

      expect(watch).not.toHaveBeenCalled()
      expect(watchers).toHaveLength(0)
    } finally {
      cleanupApp(app)
    }
  })

  it('should regenerate the client config when a component is added or removed', () => {
    vi.clearAllMocks()

    const app = createApp()

    try {
      const componentsDir = nodePath.resolve(
        __dirname,
        './__fixtures__/components',
      )
      const watchers: { close: () => void }[] = []

      getOnWatched(registerComponentsPlugin({ componentsDir }))(app, watchers)

      expect(watch).toHaveBeenCalledWith(
        '.',
        expect.objectContaining({ cwd: componentsDir, ignoreInitial: true }),
      )
      expect(watchers).toStrictEqual([watcher])

      const [watchCall] = vi.mocked(watch).mock.calls
      const [, watchOptions] = watchCall
      const ignored = watchOptions!.ignored as unknown as (
        filepath: string,
        stats: fs.Stats,
      ) => boolean
      const fileStats = { isFile: () => true } as unknown as fs.Stats

      expect(
        ignored(nodePath.join(componentsDir, 'guide', 'Foo.vue'), fileStats),
      ).toBe(false)
      expect(
        ignored(nodePath.join(componentsDir, 'guide', 'Foo.md'), fileStats),
      ).toBe(true)

      getWatcherHandler('add')()
      getWatcherHandler('unlink')()

      const [firstCall, secondCall] = prepareClientConfigFile.mock.calls
      const [firstApp, options, identifier] = firstCall
      const [, secondOptions, secondIdentifier] = secondCall

      expect(firstApp).toBe(app)
      expect(options).toStrictEqual({
        components: {},
        componentsDir,
        componentsPatterns: ['**/*.vue'],
        getComponentName: expect.any(Function),
      })
      expect(secondOptions).toStrictEqual(options)
      expect(secondIdentifier).toBe(identifier)
    } finally {
      cleanupApp(app)
    }
  })

  it('should generate a different identifier for different options', async () => {
    vi.clearAllMocks()

    const app = createApp()

    try {
      const componentsDir = nodePath.resolve(
        __dirname,
        './__fixtures__/components',
      )
      const getComponentName = (filename: string): string => filename

      await getClientConfigFile(
        registerComponentsPlugin({ componentsDir, getComponentName }),
      )(app)
      await getClientConfigFile(
        registerComponentsPlugin({
          components: { Foo: 'Foo.vue' },
          componentsDir,
          getComponentName,
        }),
      )(app)

      const identifiers = prepareClientConfigFile.mock.calls.map(
        (call) => call[2],
      )

      expect(new Set(identifiers).size).toBe(2)
    } finally {
      cleanupApp(app)
    }
  })
})
