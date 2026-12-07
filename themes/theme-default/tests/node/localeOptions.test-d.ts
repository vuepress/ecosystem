// oxlint-disable typescript/no-deprecated -- the deprecated locality options are asserted here
import { describe, expectTypeOf, it } from 'vitest'

import type { ThemeOptions } from '../../src/node/index.js'

type ThemeLocale = NonNullable<ThemeOptions['locales']>[string]

describe('theme options', () => {
  it('should not accept the deprecated link and language of a locale', () => {
    const locale: ThemeLocale = {
      label: '简体中文',
      // @ts-expect-error -- the link of a locale is deprecated
      link: '/zh-CN/',
      // @ts-expect-error -- the language of a locale is deprecated
      lang: 'zh-CN',
    }

    expectTypeOf(locale).toExtend<ThemeLocale>()
  })
})
