import { describe, expect, it } from 'vitest'

import { getThemeCommandArgs } from '../src/action.js'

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
