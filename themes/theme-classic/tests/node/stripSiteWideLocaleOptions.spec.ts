import { describe, expect, it, vi } from 'vitest'

import { stripSiteWideLocaleOptions } from '../../src/node/utils/index.js'
import type { ClassicThemeLocaleOptions } from '../../src/shared/index.js'

const createThemeData = (): ClassicThemeLocaleOptions =>
  ({
    locales: {
      '/': { label: 'English' },
      '/strip-option/': {
        selectLanguageName: '中文',
        sidebarSorter: ['order'],
      },
    },
  }) as unknown as ClassicThemeLocaleOptions

describe(stripSiteWideLocaleOptions, () => {
  it('should warn about and remove a site-wide option from a locale config', () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)

    const themeData = stripSiteWideLocaleOptions(createThemeData())

    expect(themeData.locales?.['/strip-option/']).not.toHaveProperty(
      'sidebarSorter',
    )
    expect(themeData.locales?.['/strip-option/']?.selectLanguageName).toBe(
      '中文',
    )
    expect(warn).toHaveBeenCalledTimes(1)
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining(
        "`locales['/strip-option/'].sidebarSorter` option is a site-wide option",
      ),
    )

    // the same option is only warned about once
    stripSiteWideLocaleOptions(createThemeData())

    expect(warn).toHaveBeenCalledTimes(1)

    warn.mockRestore()
  })

  it('should keep the locale configs without site-wide options untouched', () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)
    const themeData = createThemeData()

    themeData.locales = { '/': { selectLanguageName: 'English' } }
    const result = stripSiteWideLocaleOptions(themeData)

    expect(result.locales).toStrictEqual({
      '/': { selectLanguageName: 'English' },
    })
    expect(warn).not.toHaveBeenCalled()

    warn.mockRestore()
  })
})
