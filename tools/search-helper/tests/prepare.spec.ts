import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { afterEach, describe, expect, it } from 'vitest'
import type { App } from 'vuepress/core'

import { PathStore } from '../src/node/pathStore.js'
import {
  writeDevSearchFiles,
  writeLocaleRegistry,
} from '../src/node/prepare.js'
import type { SearchIndexStore } from '../src/shared/index.js'

const tempDirs: string[] = []

const createApp = (): { app: App; dir: string } => {
  const dir = mkdtempSync(path.join(tmpdir(), 'vuepress-search-helper-'))

  tempDirs.push(dir)

  return {
    app: {
      dir: {
        temp: (file: string): string => path.join(dir, file),
      },
    } as unknown as App,
    dir,
  }
}

const readFile = (dir: string, file: string): string =>
  readFileSync(path.join(dir, file), 'utf8')

const getVersion = (content: string): string => {
  const match = /^export const version = (?<version>".*")$/mu.exec(content)
  const version = match?.groups?.version

  if (!version) throw new Error('The registry has no version export')

  return JSON.parse(version) as string
}

describe('search temp files', () => {
  // oxlint-disable-next-line vitest/no-hooks
  afterEach(() => {
    for (const dir of tempDirs.splice(0))
      rmSync(dir, { force: true, recursive: true })
  })

  describe(writeLocaleRegistry, () => {
    it('writes a lazy locale registry with a version', async () => {
      const { app, dir } = createApp()

      await writeLocaleRegistry(app, 'slimsearch', ['/', '/zh/'])

      const content = readFile(dir, 'slimsearch/index.js')

      expect(content).toMatch(
        /export default \{"\/": \(\) => import\('\.\/root\.js'\),"\/zh\/": \(\) => import\('\.\/zh\.js'\)\}/u,
      )
      expect(getVersion(content)).toBeTruthy()
    })

    it('writes a new version on every rewrite, even for unchanged locales', async () => {
      const { app, dir } = createApp()

      await writeLocaleRegistry(app, 'slimsearch', ['/'])
      const first = readFile(dir, 'slimsearch/index.js')

      await writeLocaleRegistry(app, 'slimsearch', ['/'])
      const second = readFile(dir, 'slimsearch/index.js')

      expect(second).not.toBe(first)
      expect(getVersion(second)).not.toBe(getVersion(first))
    })
  })

  describe(writeDevSearchFiles, () => {
    const options = { tempDir: 'slimsearch', encode: JSON.stringify }
    const createState = (): {
      app: App
      dir: string
      searchIndexStore: SearchIndexStore<{ marker: string }>
      store: PathStore
    } => {
      const { app, dir } = createApp()

      return {
        app,
        dir,
        searchIndexStore: {
          '/': { marker: 'root' },
          '/zh/': { marker: 'zh' },
        },
        store: new PathStore(),
      }
    }

    it('rewrites the changed chunks, store and a versioned registry', async () => {
      const { app, dir, searchIndexStore, store } = createState()

      await writeDevSearchFiles(
        app,
        options,
        searchIndexStore,
        store,
        Object.keys(searchIndexStore),
      )

      const registry = readFile(dir, 'slimsearch/index.js')

      expect(registry).toContain('"/"')
      expect(registry).toContain('"/zh/"')
      expect(getVersion(registry)).toBeTruthy()
      expect(existsSync(path.join(dir, 'slimsearch/root.js'))).toBe(true)
      expect(existsSync(path.join(dir, 'slimsearch/zh.js'))).toBe(true)
      expect(readFile(dir, 'slimsearch/store.js')).toContain(
        'export const store',
      )
    })

    it('removes an emptied locale chunk and its registry entry with a new version', async () => {
      const { app, dir, searchIndexStore, store } = createState()

      await writeDevSearchFiles(
        app,
        options,
        searchIndexStore,
        store,
        Object.keys(searchIndexStore),
      )

      const firstRegistry = readFile(dir, 'slimsearch/index.js')

      delete searchIndexStore['/zh/']
      await writeDevSearchFiles(app, options, searchIndexStore, store, ['/zh/'])

      const secondRegistry = readFile(dir, 'slimsearch/index.js')

      expect(existsSync(path.join(dir, 'slimsearch/zh.js'))).toBe(false)
      expect(existsSync(path.join(dir, 'slimsearch/root.js'))).toBe(true)
      expect(secondRegistry).not.toContain('"/zh/"')
      expect(secondRegistry).toContain('"/"')
      expect(getVersion(secondRegistry)).not.toBe(getVersion(firstRegistry))
    })

    it('removes the last locale chunk with an empty registry and a new version', async () => {
      const { app, dir, searchIndexStore, store } = createState()

      await writeDevSearchFiles(
        app,
        options,
        searchIndexStore,
        store,
        Object.keys(searchIndexStore),
      )

      const firstRegistry = readFile(dir, 'slimsearch/index.js')

      delete searchIndexStore['/']
      delete searchIndexStore['/zh/']
      await writeDevSearchFiles(app, options, searchIndexStore, store, [
        '/',
        '/zh/',
      ])

      const emptyRegistry = readFile(dir, 'slimsearch/index.js')

      expect(existsSync(path.join(dir, 'slimsearch/root.js'))).toBe(false)
      expect(existsSync(path.join(dir, 'slimsearch/zh.js'))).toBe(false)
      expect(emptyRegistry).toContain('export default {}')
      expect(emptyRegistry).not.toContain('"/"')
      expect(getVersion(emptyRegistry)).not.toBe(getVersion(firstRegistry))
    })
  })
})
