import { describe, expect, it, vi } from 'vitest'
import type { App, Page } from 'vuepress'
import type { PluginFunction } from 'vuepress/core'

import { gitPlugin } from '../../src/node/gitPlugin.js'
import type {
  ContributorsOptions,
  GitPluginOptions,
} from '../../src/node/options.js'
import type {
  GitContributorInfo,
  GitPluginFrontmatter,
  GitPluginPageData,
} from '../../src/shared/index.js'

const { mockCommits, mockGetCommits } = vi.hoisted(() => ({
  mockGetCommits: vi.fn<(...args: unknown[]) => void>(),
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
    {
      author: 'Bob',
      body: '',
      coAuthors: [],
      email: 'bob@example.com',
      filepaths: ['README.md'],
      hash: '2222222222222222',
      message: 'fix: fix a bug',
      refs: '',
      submodule: null,
      time: 1_600_000_000_000,
    },
  ],
}))

vi.mock(import('../../src/node/utils/index.js'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    checkGitRepo: (): boolean => true,
    getCommits: (...args: unknown[]): Promise<typeof mockCommits> => {
      mockGetCommits(...args)

      return Promise.resolve(mockCommits)
    },
    inferGitProvider: (): 'github' => 'github',
  }
})

type TestPage = Page<GitPluginPageData, GitPluginFrontmatter>

const createApp = (): App =>
  ({
    dir: { source: (): string => process.cwd() },
    options: { lang: 'en-US', locales: {} },
  }) as unknown as App

const createPage = (): TestPage =>
  ({
    data: {},
    filePathRelative: 'README.md',
    frontmatter: {},
  }) as unknown as TestPage

const runExtendsPage = async (
  options: GitPluginOptions,
  page: TestPage = createPage(),
): Promise<TestPage> => {
  const app = createApp()
  const plugin = (gitPlugin(options) as PluginFunction)(app)
  const extendsPage = plugin.extendsPage as unknown as (
    page: TestPage,
    app: App,
  ) => Promise<void>

  await extendsPage(page, app)

  return page
}

describe('git plugin options', () => {
  it('should pass the created time option to the commits collector', async () => {
    mockGetCommits.mockClear()

    await runExtendsPage({
      changelog: false,
      contributors: false,
      createdTime: false,
      updatedTime: true,
    })

    expect(mockGetCommits).toHaveBeenCalledWith(
      expect.any(Array),
      expect.any(String),
      expect.objectContaining({ createdTime: false }),
    )
  })

  it('should not mutate the contributors options passed by the caller', async () => {
    const contributors: ContributorsOptions = { avatar: true }

    await runExtendsPage({ contributors })

    expect(contributors).toStrictEqual({ avatar: true })
  })

  it('should not leak the deprecated transform into the caller options', async () => {
    const contributors: ContributorsOptions = {}
    const transformContributors = (
      list: GitContributorInfo[],
    ): GitContributorInfo[] => list.slice(0, 1)

    const firstPage = await runExtendsPage({
      contributors,
      // oxlint-disable-next-line typescript/no-deprecated
      transformContributors,
    })
    const secondPage = await runExtendsPage({ contributors })

    // The deprecated transform is applied to the first app only
    expect(firstPage.data.git.contributors).toHaveLength(1)
    expect(secondPage.data.git.contributors).toHaveLength(2)
    expect(contributors.transform).toBeUndefined()
  })

  it('should keep an explicit transform and prefer it over the deprecated one', async () => {
    const transform = (list: GitContributorInfo[]): GitContributorInfo[] =>
      list.slice(1)
    const contributors: ContributorsOptions = { transform }
    const transformContributors = (): GitContributorInfo[] => []

    const page = await runExtendsPage({
      contributors,
      // oxlint-disable-next-line typescript/no-deprecated
      transformContributors,
    })

    expect(page.data.git.contributors).toHaveLength(1)
    expect(page.data.git.contributors?.[0].name).toBe('Alice')
    expect(contributors.transform).toBe(transform)
  })
})
