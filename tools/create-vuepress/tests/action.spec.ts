import { describe, expect, it } from 'vitest'

import {
  getThemeCommandArgs,
  getThemePackageName,
  resolveTheme,
} from '../src/action.js'
import { en } from '../src/i18n/en.js'
import { zh } from '../src/i18n/zh.js'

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
