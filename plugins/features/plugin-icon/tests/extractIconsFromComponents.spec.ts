import { describe, expect, it, vi } from 'vitest'
import type { App } from 'vuepress/core'

import {
  extractIconsFromComponents,
  parseComponentField,
} from '../src/node/extractIconsFromComponents.js'
import type { ComponentField } from '../src/node/extractIconsFromComponents.js'
import { getPageElements } from '../src/node/getPageElements.js'
import { logger } from '../src/node/utils.js'

const createApp = (contentRendered: string, template?: string): App =>
  ({
    pages: [
      {
        contentRendered,
        sfcBlocks: { template: template ? { content: template } : null },
      },
    ],
  }) as unknown as App

const fields = ['VPCustom.icon', 'VPTest.files[*]']
  .map((field) => parseComponentField(field))
  .filter((field) => field != null)

const extract = (
  app: App,
  componentFields: ComponentField[] = fields,
): string[] =>
  extractIconsFromComponents(
    app.pages.map((page) => getPageElements(page)),
    componentFields,
  )

describe(parseComponentField, () => {
  it('should parse a component field', () => {
    expect(parseComponentField('VPCustom.icon')).toStrictEqual({
      component: 'VPCustom',
      field: 'icon',
    })
    expect(parseComponentField('VPTest.files[*]')).toStrictEqual({
      component: 'VPTest',
      field: 'files[*]',
    })
  })

  it('should reject an invalid component field', () => {
    expect(parseComponentField('icon')).toBeNull()
    expect(parseComponentField('.icon')).toBeNull()
    expect(parseComponentField('VPCustom.')).toBeNull()
  })
})

describe(extractIconsFromComponents, () => {
  it('should read a static prop', () => {
    expect(extract(createApp('<VPCustom icon="mdi:home" />'))).toStrictEqual([
      'mdi:home',
    ])
  })

  it('should read the kebab-case form of the component', () => {
    expect(extract(createApp('<v-p-custom icon="mdi:home" />'))).toStrictEqual([
      'mdi:home',
    ])
  })

  it('should read the elements of a bound array prop', () => {
    expect(
      extract(createApp(`<VPTest :files="['mdi:a', 'mdi:b']" />`)),
    ).toStrictEqual(['mdi:a', 'mdi:b'])
  })

  it('should decode the entities of a bound prop', () => {
    expect(
      extract(createApp('<VPTest :files="[&#39;mdi:a&#39;]" />')),
    ).toStrictEqual(['mdi:a'])
  })

  it('should read the icons in the template block', () => {
    expect(
      extract(createApp('<p>Text</p>', '<VPCustom icon="mdi:home" />')),
    ).toStrictEqual(['mdi:home'])
  })

  it('should keep the order of the contents and the fields', () => {
    expect(
      extract(
        createApp(
          `<VPCustom icon="mdi:r1" /><VPTest :files="['mdi:t1']" />`,
          `<VPCustom icon="mdi:r2" /><VPTest :files="['mdi:t2']" />`,
        ),
      ),
    ).toStrictEqual(['mdi:r1', 'mdi:t1', 'mdi:r2', 'mdi:t2'])
  })

  it('should ignore the other components and the missing props', () => {
    expect(extract(createApp('<Other icon="mdi:x" />'))).toStrictEqual([])
    expect(extract(createApp('<VPCustom />'))).toStrictEqual([])
  })

  it('should report the bound props that cannot be parsed', () => {
    const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => {})

    expect(extract(createApp('<VPTest :files="myFiles" />'))).toStrictEqual([])
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('cannot be detected'),
    )

    warnSpy.mockRestore()
  })

  it('should report a spread prop object', () => {
    const warnSpy = vi.spyOn(logger, 'warn').mockImplementation(() => {})

    expect(extract(createApp('<VPCustom v-bind="props" />'))).toStrictEqual([])
    expect(warnSpy).toHaveBeenCalledWith(
      expect.stringContaining('cannot be detected'),
    )

    warnSpy.mockRestore()
  })
})
