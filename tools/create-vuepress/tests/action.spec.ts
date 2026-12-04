import { describe, expect, it } from 'vitest'

import { getThemeCommandArgs, getThemePackageName } from '../src/action.js'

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
  it('should default the docs preset to the default theme', () => {
    expect(getThemePackageName(undefined, 'docs')).toBe(
      '@vuepress/theme-default',
    )
  })

  it('should keep the classic theme for the docs preset', () => {
    expect(getThemePackageName('classic', 'docs')).toBe(
      '@vuepress/theme-classic',
    )
  })

  it('should always use the classic theme for the blog preset', () => {
    expect(getThemePackageName(undefined, 'blog')).toBe(
      '@vuepress/theme-classic',
    )
    expect(getThemePackageName('default', 'blog')).toBe(
      '@vuepress/theme-classic',
    )
  })

  it('should fall back to the default theme for an unsupported theme', () => {
    expect(getThemePackageName('vuepress-theme-foo', 'docs')).toBe(
      '@vuepress/theme-default',
    )
  })
})
