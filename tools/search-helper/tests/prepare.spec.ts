import { describe, expect, it, vi } from 'vitest'
import type { App } from 'vuepress/core'

import { writeLocaleRegistry } from '../src/node/prepare.js'

const createApp = (): {
  app: App
  files: Map<string, string>
} => {
  const files = new Map<string, string>()

  return {
    app: {
      writeTemp: vi.fn<(file: string, content: string) => Promise<string>>(
        (file, content) => {
          files.set(file, content)
          return Promise.resolve(file)
        },
      ),
    } as unknown as App,
    files,
  }
}

const getVersion = (content: string | undefined): string => {
  const match = /^export const version = (?<version>".*")$/mu.exec(
    content ?? '',
  )
  const version = match?.groups?.version

  if (!version) throw new Error('The registry has no version export')

  return JSON.parse(version) as string
}

describe(writeLocaleRegistry, () => {
  it('writes a lazy locale registry with a version', async () => {
    const { app, files } = createApp()

    await writeLocaleRegistry(app, 'slimsearch', ['/', '/zh/'])

    const content = files.get('slimsearch/index.js')

    expect(content).toBeDefined()
    expect(content).toMatch(
      /export default \{"\/": \(\) => import\('\.\/root\.js'\),"\/zh\/": \(\) => import\('\.\/zh\.js'\)\}/u,
    )
    expect(getVersion(content)).toBeTruthy()
  })

  it('writes a new version on every rewrite, even for unchanged locales', async () => {
    const { app, files } = createApp()

    await writeLocaleRegistry(app, 'slimsearch', ['/'])
    const first = files.get('slimsearch/index.js')
    const firstVersion = getVersion(first)

    await writeLocaleRegistry(app, 'slimsearch', ['/'])
    const second = files.get('slimsearch/index.js')

    expect(second).not.toBe(first)
    expect(getVersion(second)).not.toBe(firstVersion)
  })
})
