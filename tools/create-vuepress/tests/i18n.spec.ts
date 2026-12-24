import type { select } from '@inquirer/prompts'
import { describe, expect, it, vi } from 'vitest'

import { en } from '../src/i18n/en.js'
import type { CreateLocaleOptions } from '../src/i18n/index.js'
import { getLanguage } from '../src/i18n/index.js'
import { zh } from '../src/i18n/zh.js'
import type { PackageManager } from '../src/utils/getPackageManager.js'

type Select = typeof select

const { selectMock } = vi.hoisted(() => ({
  selectMock:
    vi.fn<
      (config: {
        choices: { name: string; value: string }[]
        message: string
      }) => Promise<string>
    >(),
}))

vi.mock(import('@inquirer/prompts'), () => ({
  select: selectMock as unknown as Select,
}))

const flattenLocale = (
  value: unknown,
  prefix = '',
): [key: string, type: string][] => {
  if (typeof value === 'function') return [[prefix, 'function']]
  if (typeof value === 'string') return [[prefix, 'string']]
  if (typeof value === 'object' && value != null) {
    return Object.entries(value).flatMap(([key, child]) =>
      flattenLocale(child, prefix ? `${prefix}.${key}` : key),
    )
  }

  throw new TypeError(`Unexpected locale value at "${prefix}"`)
}

const localeShape = (locale: CreateLocaleOptions): string =>
  flattenLocale(locale)
    .map(([key, type]) => `${key}:${type}`)
    .sort()
    .join('\n')

describe('locales', () => {
  it('should keep the translation keys in sync', () => {
    expect(localeShape(zh)).toBe(localeShape(en))
  })

  it('should not keep the fields the scaffold never uses', () => {
    for (const locale of [en, zh]) {
      expect(locale.flow).not.toHaveProperty('getVersion')
      expect(locale.question).not.toHaveProperty('i18n')
    }
  })
})

describe('dirMissing', () => {
  it.each<[PackageManager, string]>([
    ['npm', 'npm init vuepress@latest my-docs'],
    ['pnpm', 'pnpm create vuepress my-docs'],
    ['yarn', 'yarn create vuepress my-docs'],
  ])(
    'should suggest how to create a project with %s',
    (packageManager, command) => {
      for (const locale of [en, zh]) {
        expect(locale.error.dirMissing(packageManager)).toContain(
          `"${command}"`,
        )
      }
    },
  )
})

describe(getLanguage, () => {
  it('should label the languages with proper names', async () => {
    selectMock.mockResolvedValue('en')

    const { lang, locale } = await getLanguage()

    expect(lang).toBe('en')
    expect(locale).toBe(en)
    expect(selectMock).toHaveBeenCalledWith({
      message: 'Select a language to display / 选择显示语言',
      choices: [
        { name: 'English (US)', value: 'en' },
        { name: '简体中文', value: 'zh' },
      ],
    })
  })
})
