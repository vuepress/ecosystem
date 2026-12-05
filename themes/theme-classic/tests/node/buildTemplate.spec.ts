// @vitest-environment happy-dom
import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it, vi } from 'vitest'
import type { ThemeObject } from 'vuepress/core'

import { classicTheme } from '../../src/node/classicTheme.js'

const template = readFileSync(
  path.resolve(import.meta.dirname, '../../templates/build.html'),
  'utf8',
)

// the inline script is the only one in the template, it applies the color mode
// before the first paint
const script =
  /<script[^>]*>(?<script>[\s\S]*?)<\/script\b[^>]*>/iu.exec(template)?.groups
    ?.script ?? ''

const renderFirstPaint = (
  colorMode: string,
  colorModeSwitch: boolean,
  storage?: string,
  prefersDark = false,
): string => {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches: prefersDark })),
  )

  document.documentElement.dataset.colorMode = colorMode
  document.documentElement.dataset.colorModeSwitch = String(colorModeSwitch)
  delete document.documentElement.dataset.theme

  localStorage.clear()
  if (storage !== undefined)
    localStorage.setItem('vuepress-color-scheme', storage)

  // oxlint-disable-next-line eslint/no-eval -- the inline template script must be executed verbatim
  globalThis.eval(script)

  return document.documentElement.dataset.theme!
}

describe('build template color mode', () => {
  it('should paint the stored preference over the initial mode', () => {
    expect(renderFirstPaint('light', true, 'dark')).toBe('dark')
    expect(renderFirstPaint('light', true)).toBe('light')
    expect(renderFirstPaint('dark', true, 'light')).toBe('light')
  })

  it('should follow the stored preference for the auto mode', () => {
    expect(renderFirstPaint('auto', true, 'dark')).toBe('dark')
    expect(renderFirstPaint('auto', true)).toBe('light')
  })

  it('should follow the system preference for the auto mode', () => {
    expect(renderFirstPaint('auto', true, 'auto', true)).toBe('dark')
    expect(renderFirstPaint('auto', true, 'auto')).toBe('light')
    expect(renderFirstPaint('auto', true, undefined, true)).toBe('dark')
  })

  it('should follow the configured mode when switching is disabled', () => {
    expect(renderFirstPaint('dark', false)).toBe('dark')
    expect(renderFirstPaint('dark', false, 'light')).toBe('dark')
    expect(renderFirstPaint('light', false, 'dark')).toBe('light')
    expect(renderFirstPaint('auto', false)).toBe('light')
  })
})

describe('build template renderer', () => {
  it('should inject the color mode options and the page content', async () => {
    const theme: ThemeObject = classicTheme({
      colorMode: 'dark',
      colorModeSwitch: false,
    })
    const renderer = theme.templateBuildRenderer!

    const html = await renderer(template, {
      content: '<p>Content</p>',
      head: '<meta name="test" />',
      lang: 'en-US',
      prefetch: '<!--prefetch-->',
      preload: '<!--preload-->',
      scripts: '<script></script>',
      styles: '<style></style>',
      version: '2.0.0',
    })

    expect(html).toContain('data-color-mode="dark"')
    expect(html).toContain('data-color-mode-switch="false"')
    expect(html).toContain('<html lang="en-US"')
    expect(html).toContain('<p>Content</p>')
    expect(html).toContain('VuePress 2.0.0')
    expect(html).not.toMatch(/<!--vuepress-ssr-/u)
    expect(html).not.toContain('{{ lang }}')
    expect(html).not.toContain('{{ version }}')
  })

  it('should keep the default color mode options', async () => {
    const theme: ThemeObject = classicTheme()
    const renderer = theme.templateBuildRenderer!
    const html = await renderer(template, {
      content: '',
      head: '',
      lang: 'en-US',
      prefetch: '',
      preload: '',
      scripts: '',
      styles: '',
      version: '2.0.0',
    })

    expect(html).toContain('data-color-mode="auto"')
    expect(html).toContain('data-color-mode-switch="true"')
  })
})
