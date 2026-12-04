import { describe, expect, it } from 'vitest'

import { resolveVersionSpecifier } from '../../src/utils/resolveVersionSpecifier.js'

const context = {
  catalog: { vue: '^3.5.46' },
  getPackageVersion: (name: string): string | undefined =>
    name === '@vuepress/theme-default' ? '2.0.0-rc.143' : undefined,
}

describe(resolveVersionSpecifier, () => {
  it('should keep a semver specifier unchanged', () => {
    expect(resolveVersionSpecifier('vue', '^3.5.46', context)).toBe('^3.5.46')
    expect(resolveVersionSpecifier('vuepress', '2.0.0-rc.33', context)).toBe(
      '2.0.0-rc.33',
    )
  })

  it('should resolve the workspace protocol to the installed version', () => {
    expect(
      resolveVersionSpecifier(
        '@vuepress/theme-default',
        'workspace:*',
        context,
      ),
    ).toBe('2.0.0-rc.143')
    expect(
      resolveVersionSpecifier(
        '@vuepress/theme-default',
        'workspace:^',
        context,
      ),
    ).toBe('^2.0.0-rc.143')
    expect(
      resolveVersionSpecifier(
        '@vuepress/theme-default',
        'workspace:~',
        context,
      ),
    ).toBe('~2.0.0-rc.143')
    expect(
      resolveVersionSpecifier(
        '@vuepress/theme-default',
        'workspace:^1.2.3',
        context,
      ),
    ).toBe('^1.2.3')
  })

  it('should keep an unresolvable workspace protocol unchanged', () => {
    expect(resolveVersionSpecifier('vuepress', 'workspace:*', context)).toBe(
      'workspace:*',
    )
  })

  it('should resolve the catalog protocol to its catalog entry', () => {
    expect(resolveVersionSpecifier('vue', 'catalog:', context)).toBe('^3.5.46')
  })

  it('should fall back to the installed version when the catalog entry is missing', () => {
    expect(
      resolveVersionSpecifier('@vuepress/theme-default', 'catalog:', context),
    ).toBe('^2.0.0-rc.143')
  })

  it('should keep an unresolvable catalog protocol unchanged', () => {
    expect(resolveVersionSpecifier('vuepress', 'catalog:', context)).toBe(
      'catalog:',
    )
  })
})
