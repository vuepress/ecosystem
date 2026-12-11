import type { GetHeadersOptions } from '@vuepress/helper/client'
import { describe, expect, it, vi } from 'vitest'
import type { PluginObject } from 'vuepress/core'

import { tocPlugin } from '../../src/node/tocPlugin.js'
import type { TocRenderOptions } from '../../src/shared/index.js'

interface TocPluginObject extends PluginObject {
  define: {
    __TOC_COMPONENT_NAME__: string
    __TOC_HEADERS_OPTIONS__: GetHeadersOptions
    __TOC_RENDER_OPTIONS__: TocRenderOptions
  }
}

describe(tocPlugin, () => {
  it('should warn when a deprecated option is passed', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      const { define } = tocPlugin({
        // oxlint-disable-next-line typescript/no-deprecated
        headerOptions: { levels: [2, 4] },
      }) as TocPluginObject

      expect(warn).toHaveBeenCalledTimes(1)
      expect(warn.mock.calls[0]?.[0]).toContain(
        '`headerOptions` is deprecated and will be removed in 2.0.0 stable',
      )
      expect(warn.mock.calls[0]?.[0]).toContain(
        'stays compatible during the 2.0 rc series',
      )
      expect(warn.mock.calls[0]?.[0]).toContain('Use `headersOptions` instead.')
      expect(define).toBeDefined()
      expect(define.__TOC_HEADERS_OPTIONS__).toStrictEqual({ levels: [2, 4] })
    } finally {
      warn.mockRestore()
    }
  })

  it('should warn once for each deprecated option passed', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      tocPlugin({
        // oxlint-disable-next-line typescript/no-deprecated
        defaultPropsOptions: {},
        // oxlint-disable-next-line typescript/no-deprecated
        propsOptions: {},
      })

      expect(warn).toHaveBeenCalledTimes(2)
      expect(warn.mock.calls[0]?.[0]).toContain('`defaultPropsOptions`')
      expect(warn.mock.calls[0]?.[0]).toContain('Use `renderOptions` instead.')
      expect(warn.mock.calls[1]?.[0]).toContain('`propsOptions`')
      expect(warn.mock.calls[1]?.[0]).toContain('Use `renderOptions` instead.')
    } finally {
      warn.mockRestore()
    }
  })

  it('should keep the legacy aliases compatible', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      const { define } = tocPlugin({
        // oxlint-disable-next-line typescript/no-deprecated
        headerOptions: { levels: [2, 4] },
        // oxlint-disable-next-line typescript/no-deprecated
        defaultPropsOptions: { listClass: 'custom-list' },
        // oxlint-disable-next-line typescript/no-deprecated
        propsOptions: { listClass: 'ignored-list' },
      }) as TocPluginObject

      expect(warn).toHaveBeenCalledTimes(3)
      expect(define).toBeDefined()
      expect(define.__TOC_HEADERS_OPTIONS__).toStrictEqual({ levels: [2, 4] })
      expect(define.__TOC_RENDER_OPTIONS__).toStrictEqual({
        listClass: 'custom-list',
      })
    } finally {
      warn.mockRestore()
    }
  })

  it('should apply propsOptions when it is the only render alias', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      const { define } = tocPlugin({
        // oxlint-disable-next-line typescript/no-deprecated
        propsOptions: { listClass: 'props-list' },
      }) as TocPluginObject

      expect(warn).toHaveBeenCalledTimes(1)
      expect(define.__TOC_RENDER_OPTIONS__).toStrictEqual({
        listClass: 'props-list',
      })
    } finally {
      warn.mockRestore()
    }
  })

  it('should not warn when only current options are passed', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      tocPlugin({
        componentName: 'Contents',
        headersOptions: { levels: [2, 4] },
        renderOptions: { containerClass: 'vp-toc' },
      })

      expect(warn).not.toHaveBeenCalled()
    } finally {
      warn.mockRestore()
    }
  })
})
