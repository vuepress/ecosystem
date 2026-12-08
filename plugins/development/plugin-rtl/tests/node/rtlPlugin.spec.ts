import { runInNewContext } from 'node:vm'

import { createTestApp } from '@vuepress/test-utils'
import { Window } from 'happy-dom'
import { describe, expect, it } from 'vitest'
import type { HeadConfig, Page } from 'vuepress/core'
import { renderHead } from 'vuepress/utils'

import { rtlPlugin } from '../../src/node/index.js'
import type { RtlOriginals } from '../../src/shared/index.js'

const locales = {
  '/': { lang: 'en-US' },
  '/ar/': { lang: 'ar' },
}

const getHeadScript = (page: Page): string | undefined => {
  const item = page.frontmatter.head?.find(([tag]) => tag === 'script')

  return item
    ? (item as [string, Record<string, string>, string])[2]
    : undefined
}

const readOriginals = (window: Window): RtlOriginals => {
  const recorded: unknown = JSON.parse(
    window.document.documentElement.dataset.vpRtlOriginals,
  )

  return recorded as RtlOriginals
}

describe('rtl plugin head', () => {
  it('should inject the direction script into rtl locale pages only', async () => {
    const app = await createTestApp({
      locales,
      plugins: [rtlPlugin({ locales: ['/ar/'] })],
      files: {
        'README.md': '# Home',
        'en/README.md': '# English',
        'ar/README.md': '# Arabic',
      },
    })

    try {
      const script = getHeadScript(
        app.pages.find(({ path }) => path === '/ar/')!,
      )

      expect(script).toContain('document.documentElement')
      expect(script).toContain('rtl')

      for (const pagePath of ['/', '/en/']) {
        expect(
          getHeadScript(app.pages.find(({ path }) => path === pagePath)!),
        ).toBeUndefined()
      }
    } finally {
      app.cleanup()
    }
  })

  it('should inject the script into every page for the default locales', async () => {
    const app = await createTestApp({
      locales,
      plugins: [rtlPlugin()],
      files: { 'README.md': '# Home', 'en/README.md': '# English' },
    })

    try {
      for (const page of app.pages) expect(getHeadScript(page)).toContain('rtl')
    } finally {
      app.cleanup()
    }
  })

  it('should inject the script for a non-ASCII locale path', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' }, '/العربية/': { lang: 'ar' } },
      plugins: [rtlPlugin({ locales: ['/العربية/'] })],
      files: { 'README.md': '# Home', 'العربية/README.md': '# Arabic' },
    })

    try {
      const arabicPage = app.pages.find(
        ({ path }) => decodeURI(path) === '/العربية/',
      )!

      expect(decodeURI(arabicPage.path)).toBe('/العربية/')
      expect(getHeadScript(arabicPage)).toContain('rtl')
    } finally {
      app.cleanup()
    }
  })

  it('should apply the html attributes and record the original values', async () => {
    const app = await createTestApp({
      locales,
      plugins: [
        rtlPlugin({
          locales: ['/ar/'],
          selector: { html: { 'dir': 'rtl', 'data-direction': 'vertical' } },
        }),
      ],
      files: { 'README.md': '# Home', 'ar/README.md': '# Arabic' },
    })

    try {
      const script = getHeadScript(
        app.pages.find(({ path }) => path === '/ar/')!,
      )!

      // the script runs in the head, before the app is mounted
      const window = new Window()

      window.document.documentElement.setAttribute('dir', 'auto')
      window.document.documentElement.style.setProperty('direction', 'ltr')

      runInNewContext(script, { document: window.document, window })

      const { documentElement } = window.document

      expect(documentElement.getAttribute('dir')).toBe('rtl')
      expect(documentElement.dataset.direction).toBe('vertical')
      expect(documentElement.style.getPropertyValue('direction')).toBe('rtl')
      expect(readOriginals(window)).toStrictEqual({
        attrs: { html: { 'dir': 'auto', 'data-direction': null } },
        classes: {},
        direction: 'ltr',
      })

      window.close()
    } finally {
      app.cleanup()
    }
  })

  it('should apply the html class and record its original presence', async () => {
    const app = await createTestApp({
      locales,
      plugins: [
        rtlPlugin({
          locales: ['/ar/'],
          selector: { html: { class: 'rtl-layout', dir: 'rtl' } },
        }),
      ],
      files: { 'README.md': '# Home', 'ar/README.md': '# Arabic' },
    })

    try {
      const script = getHeadScript(
        app.pages.find(({ path }) => path === '/ar/')!,
      )!
      const window = new Window()

      runInNewContext(script, { document: window.document, window })

      expect(window.document.documentElement.classList).toContain('rtl-layout')
      expect(readOriginals(window).classes).toStrictEqual({
        html: { 'rtl-layout': false },
      })

      window.close()
    } finally {
      app.cleanup()
    }
  })

  it('should be idempotent', async () => {
    const app = await createTestApp({
      locales,
      plugins: [
        rtlPlugin({
          locales: ['/ar/'],
          selector: { html: { dir: 'rtl', class: 'rtl-layout' } },
        }),
      ],
      files: { 'README.md': '# Home', 'ar/README.md': '# Arabic' },
    })

    try {
      const script = getHeadScript(
        app.pages.find(({ path }) => path === '/ar/')!,
      )!
      const window = new Window()

      window.document.documentElement.setAttribute('dir', 'auto')
      runInNewContext(script, { document: window.document, window })
      runInNewContext(script, { document: window.document, window })

      expect(window.document.documentElement.getAttribute('dir')).toBe('rtl')
      expect(window.document.documentElement.classList).toContain('rtl-layout')
      expect(readOriginals(window)).toStrictEqual({
        attrs: { html: { dir: 'auto' } },
        classes: { html: { 'rtl-layout': false } },
        direction: '',
      })

      window.close()
    } finally {
      app.cleanup()
    }
  })

  it('should escape characters that may break the inline script', async () => {
    const value = `"</script><script>alert('x')</script>`
    const app = await createTestApp({
      locales,
      plugins: [
        rtlPlugin({
          locales: ['/ar/'],
          selector: { html: { 'data-direction': value } },
        }),
      ],
      files: { 'README.md': '# Home', 'ar/README.md': '# Arabic' },
    })

    try {
      const script = getHeadScript(
        app.pages.find(({ path }) => path === '/ar/')!,
      )!

      expect(script).not.toContain('</script>')

      const window = new Window()

      runInNewContext(script, { document: window.document, window })

      expect(window.document.documentElement.dataset.direction).toBe(value)

      window.close()
    } finally {
      app.cleanup()
    }
  })

  it('should render the script into the head', async () => {
    const app = await createTestApp({
      locales,
      plugins: [rtlPlugin({ locales: ['/ar/'] })],
      files: { 'README.md': '# Home', 'ar/README.md': '# Arabic' },
    })

    try {
      const { head } = app.pages.find(({ path }) => path === '/ar/')!
        .frontmatter as { head: HeadConfig[] }

      expect(head.map((item) => renderHead(item)).join('\n')).toMatch(
        /^<script>.*document\.documentElement.*<\/script>$/su,
      )
    } finally {
      app.cleanup()
    }
  })

  it('should keep the head entries declared by the page', async () => {
    const app = await createTestApp({
      locales,
      plugins: [rtlPlugin({ locales: ['/ar/'] })],
      files: {
        'ar/README.md': `---\nhead:\n  - - meta\n    - name: foo\n      content: bar\n---\n\n# Arabic`,
      },
    })

    try {
      const { head } = app.pages.find(({ path }) => path === '/ar/')!
        .frontmatter as { head: HeadConfig[] }

      expect(head).toStrictEqual([
        ['meta', { name: 'foo', content: 'bar' }],
        ['script', {}, expect.stringContaining('rtl')],
      ])
    } finally {
      app.cleanup()
    }
  })
})
