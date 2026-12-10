import type { spawnSync } from 'node:child_process'

import type { Command } from 'commander'
import { describe, expect, it, vi } from 'vitest'

import {
  getThemeCommandArgs,
  getThemePackageName,
  mainAction,
  resolveTheme,
} from '../src/action.js'
import { en } from '../src/i18n/en.js'
import type { getLanguage } from '../src/i18n/index.js'
import { zh } from '../src/i18n/zh.js'
import type { getPackageManager } from '../src/utils/getPackageManager.js'

type SpawnSync = typeof spawnSync

const { getLanguageMock, getPackageManagerMock, spawnSyncMock } = vi.hoisted(
  () => ({
    getLanguageMock: vi.fn<typeof getLanguage>(),
    getPackageManagerMock: vi.fn<typeof getPackageManager>(),
    spawnSyncMock: vi.fn<
      (command: string, options?: unknown) => { status: number }
    >(() => ({ status: 0 })),
  }),
)

vi.mock(import('../src/i18n/index.js'), () => ({
  getLanguage: getLanguageMock,
}))

vi.mock(import('../src/utils/getPackageManager.js'), () => ({
  getPackageManager: getPackageManagerMock,
}))

vi.mock(import('node:child_process'), () => ({
  spawnSync: spawnSyncMock as unknown as SpawnSync,
}))

describe(getThemeCommandArgs, () => {
  it('should delegate through yarn dlx on Yarn Berry', () => {
    expect(
      getThemeCommandArgs('yarn', 'vuepress-theme-hope', 'my-site', false),
    ).toStrictEqual(['dlx', 'create-vuepress-theme-hope', 'my-site'])
  })

  it('should delegate through yarn create on Yarn Classic', () => {
    expect(
      getThemeCommandArgs('yarn', 'vuepress-theme-hope', 'my-site', true),
    ).toStrictEqual(['create', 'vuepress-theme-hope', 'my-site'])
  })

  it.each(['npm', 'pnpm'] as const)(
    'should delegate through create with %s',
    (packageManager) => {
      expect(
        getThemeCommandArgs(
          packageManager,
          'vuepress-theme-hope',
          'my-site',
          true,
        ),
      ).toStrictEqual(['create', 'vuepress-theme-hope', 'my-site'])
    },
  )

  it('should quote the target directory on Windows', () => {
    expect(
      getThemeCommandArgs(
        'pnpm',
        'vuepress-theme-hope',
        String.raw`C:\my site`,
        false,
        'win32',
      ),
    ).toStrictEqual(['create', 'vuepress-theme-hope', String.raw`"C:\my site"`])
  })
})

describe(getThemePackageName, () => {
  it('should default to the default theme', () => {
    expect(getThemePackageName(undefined)).toBe('@vuepress/theme-default')
    expect(getThemePackageName('default')).toBe('@vuepress/theme-default')
  })

  it('should keep the classic theme', () => {
    expect(getThemePackageName('classic')).toBe('@vuepress/theme-classic')
  })

  it('should fall back to the default theme for an unsupported theme', () => {
    expect(getThemePackageName('vuepress-theme-foo')).toBe(
      '@vuepress/theme-default',
    )
  })
})

describe(resolveTheme, () => {
  it('should not warn for a theme the scaffold can generate', () => {
    expect(resolveTheme(undefined, en)).toStrictEqual({
      packageName: '@vuepress/theme-default',
    })
    expect(resolveTheme('classic', en)).toStrictEqual({
      packageName: '@vuepress/theme-classic',
    })
  })

  it('should warn when the scaffold does not support the requested theme', () => {
    expect(resolveTheme('vuepress-theme-foo', en)).toStrictEqual({
      packageName: '@vuepress/theme-default',
      warning: en.error.unsupportedTheme('@vuepress/theme-default'),
    })
  })

  it('should use the message of the selected language', () => {
    expect(resolveTheme('vuepress-theme-foo', zh).warning).toBe(
      zh.error.unsupportedTheme('@vuepress/theme-default'),
    )
  })
})

describe(mainAction, () => {
  it.each<[string, { theme?: string }]>([
    ['[dir]', { theme: 'hope' }],
    ['', { theme: 'hope' }],
    ['[dir]', {}],
    ['', {}],
  ])(
    'should reject the placeholder target dir %j with %o before delegating to the theme',
    async (targetDir, options) => {
      getLanguageMock.mockResolvedValue({ lang: 'en', locale: en })
      getPackageManagerMock.mockResolvedValue('pnpm')

      const error = vi.fn<(message: string) => never>((message) => {
        throw new Error(message)
      })

      await expect(
        mainAction.call({ error } as unknown as Command, targetDir, options),
      ).rejects.toThrow(en.error.dirMissing('pnpm'))

      expect(spawnSyncMock).not.toHaveBeenCalled()
    },
  )

  it('should delegate a valid target dir to the theme scaffold', async () => {
    getLanguageMock.mockResolvedValue({ lang: 'en', locale: en })
    getPackageManagerMock.mockResolvedValue('pnpm')

    await mainAction.call(
      { error: vi.fn<(message: string) => never>() } as unknown as Command,
      'my-site',
      { theme: 'hope' },
    )

    expect(spawnSyncMock).toHaveBeenCalledWith(
      'pnpm',
      ['create', 'vuepress-theme-hope', 'my-site'],
      { stdio: 'inherit', shell: false },
    )
  })
})
