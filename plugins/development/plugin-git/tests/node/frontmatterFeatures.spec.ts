import { readFile } from 'node:fs/promises'

import { collectClientDefines, createTestApp } from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'

import { gitPlugin } from '../../src/node/gitPlugin.js'
import type { GitPluginPageData } from '../../src/shared/index.js'

const { mockCommits } = vi.hoisted(() => ({
  mockCommits: [
    {
      author: 'Alice',
      body: '',
      coAuthors: [],
      email: 'alice@example.com',
      filepaths: ['README.md'],
      hash: '1111111111111111',
      message: 'feat: add a feature',
      refs: '',
      submodule: null,
      time: 1_700_000_000_000,
    },
  ],
}))

vi.mock(import('../../src/node/utils/index.js'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    checkGitRepo: (): boolean => true,
    getCommits: (): Promise<typeof mockCommits> => Promise.resolve(mockCommits),
    inferGitProvider: (): 'github' => 'github',
  }
})

const createPluginApp = (
  options: Parameters<typeof gitPlugin>[0],
  content: string,
): ReturnType<typeof createTestApp> =>
  createTestApp({
    files: { 'README.md': content },
    plugins: [gitPlugin(options)],
  })

const readClientConfig = async (
  app: Awaited<ReturnType<typeof createTestApp>>,
): Promise<string> => {
  const [clientConfigFile] =
    await app.pluginApi.hooks.clientConfigFile.process(app)

  return readFile(clientConfigFile, 'utf8')
}

describe('plugin-git frontmatter feature flags', () => {
  it('should enable the changelog from the frontmatter only', async () => {
    const app = await createPluginApp(
      { changelog: false, contributors: false },
      '---\nchangelog: true\n---\n# Home\n',
    )

    try {
      const defines = await collectClientDefines(app)
      const clientConfig = await readClientConfig(app)

      expect(defines.__GIT_CHANGELOG__).toBe(true)
      expect(defines.__GIT_OPTIONS__).toHaveProperty('pattern')
      expect(clientConfig).toContain('GitChangelog')
      expect(
        (app.pages[0].data as unknown as GitPluginPageData).git?.changelog,
      ).toHaveLength(1)
    } finally {
      app.cleanup()
    }
  })

  it('should enable the contributors from the frontmatter only', async () => {
    const app = await createPluginApp(
      { changelog: false, contributors: false },
      '---\ncontributors: true\n---\n# Home\n',
    )

    try {
      const defines = await collectClientDefines(app)
      const clientConfig = await readClientConfig(app)

      expect(defines.__GIT_CONTRIBUTORS__).toBe(true)
      expect(clientConfig).toContain('GitContributors')
      expect(
        (app.pages[0].data as unknown as GitPluginPageData).git?.contributors,
      ).toHaveLength(1)
    } finally {
      app.cleanup()
    }
  })

  it('should keep the client features disabled without frontmatter', async () => {
    const app = await createPluginApp(
      { changelog: false, contributors: false },
      '# Home\n',
    )

    try {
      const defines = await collectClientDefines(app)
      const clientConfig = await readClientConfig(app)

      expect(defines.__GIT_CHANGELOG__).toBe(false)
      expect(defines.__GIT_CONTRIBUTORS__).toBe(false)
      expect(defines.__GIT_OPTIONS__).not.toHaveProperty('pattern')
      expect(clientConfig).not.toContain('GitChangelog')
      expect(clientConfig).not.toContain('GitContributors')
    } finally {
      app.cleanup()
    }
  })

  it('should ignore the frontmatter when the plugin filter excludes the page', async () => {
    const app = await createPluginApp(
      {
        changelog: false,
        contributors: false,
        filter: () => false,
      },
      '---\nchangelog: true\ncontributors: true\n---\n# Home\n',
    )

    try {
      const defines = await collectClientDefines(app)
      const clientConfig = await readClientConfig(app)
      const pageData = app.pages[0].data as unknown as GitPluginPageData

      expect(defines.__GIT_CHANGELOG__).toBe(false)
      expect(defines.__GIT_CONTRIBUTORS__).toBe(false)
      expect(clientConfig).not.toContain('GitChangelog')
      expect(clientConfig).not.toContain('GitContributors')
      expect(pageData.git?.changelog).toBeUndefined()
      expect(pageData.git?.contributors).toBeUndefined()
    } finally {
      app.cleanup()
    }
  })
})
