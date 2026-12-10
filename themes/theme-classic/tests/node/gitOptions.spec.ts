import { gitPlugin } from '@vuepress/plugin-git'
import type { GitPluginOptions } from '@vuepress/plugin-git'
import { describe, expect, it, vi } from 'vitest'

import { classicTheme } from '../../src/node/classicTheme.js'

vi.mock(import('@vuepress/plugin-git'), () => ({
  gitPlugin: vi.fn<() => { name: string }>(() => ({
    name: '@vuepress/plugin-git',
  })),
}))

const getGitOptions = (): GitPluginOptions => {
  const { calls } = vi.mocked(gitPlugin).mock

  return calls[calls.length - 1][0]!
}

describe('git plugin options', () => {
  it('should collect only the data that the theme renders', () => {
    classicTheme()

    expect(getGitOptions()).toStrictEqual({
      createdTime: false,
      updatedTime: true,
      contributors: true,
      // the theme renders neither the changelog nor its data
      changelog: false,
    })
  })

  it('should not collect the contributors when they are disabled', () => {
    classicTheme({ contributors: false })

    expect(getGitOptions()).toMatchObject({ contributors: false })
  })

  it('should keep collecting the contributors when a locale disables them', () => {
    classicTheme({
      contributors: true,
      locales: { '/zh/': { contributors: false } },
    })

    expect(getGitOptions()).toMatchObject({ contributors: true })
  })

  it('should collect the contributors of a locale that enables them', () => {
    classicTheme({
      contributors: false,
      locales: { '/zh/': { contributors: true } },
    })

    expect(getGitOptions()).toMatchObject({ contributors: true })
  })

  it('should not collect the updated time when it is disabled everywhere', () => {
    classicTheme({ lastUpdated: false })

    expect(getGitOptions()).toMatchObject({ updatedTime: false })
  })

  it('should collect the updated time of a locale that enables it', () => {
    classicTheme({
      lastUpdated: false,
      locales: { '/zh/': { lastUpdated: true } },
    })

    expect(getGitOptions()).toMatchObject({ updatedTime: true })
  })

  it('should let an explicit git config enable the changelog', () => {
    classicTheme({ themePlugins: { git: { changelog: true } } })

    expect(getGitOptions()).toMatchObject({ changelog: true })
  })

  it('should let an explicit git config override the derived options', () => {
    classicTheme({ themePlugins: { git: { updatedTime: false } } })

    expect(getGitOptions()).toMatchObject({
      updatedTime: false,
      contributors: true,
      changelog: false,
    })
  })

  it('should not use the git plugin when it is disabled', () => {
    classicTheme({ themePlugins: { git: false } })

    expect(gitPlugin).not.toHaveBeenCalled()
  })
})
