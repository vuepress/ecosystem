import { describe, expect, it } from 'vitest'
import type { BuildApp, Bundler, Page } from 'vuepress/core'
import { createBuildApp } from 'vuepress/core'
import { path } from 'vuepress/utils'

import type { PageExcerptOptions } from '../../src/node/page/excerpt.js'
import { getPageExcerpt } from '../../src/node/page/excerpt.js'
import { emptyTheme } from '../__fixtures__/theme/empty.js'

const app = createBuildApp({
  bundler: {} as Bundler,
  source: path.resolve(__dirname, '../__fixtures__/src'),
  theme: emptyTheme,
})

// oxlint-disable-next-line node/no-top-level-await
await app.init()

const getPageExcerpts = (
  options: PageExcerptOptions = {},
): { excerpt: string; pagePath: string }[] =>
  app.pages
    .filter((page) => page.path !== '/404.html')
    .map((page) => ({
      pagePath: page.path,
      excerpt: getPageExcerpt(app, page, options),
    }))

describe(getPageExcerpt, () => {
  describe('with default options', () => {
    const excerptData = getPageExcerpts()

    it('generate excerpt for all pages', () => {
      excerptData.forEach(({ excerpt, pagePath }) => {
        expect(excerpt.length).toBeGreaterThan(0)
        expect(excerpt).toMatchSnapshot(pagePath)
      })
    })

    describe('handle contents correctly', () => {
      const { excerpt } = getPageExcerpts({ length: Infinity }).find(
        ({ pagePath }) => pagePath === '/markdown.html',
      )!

      it('clean heading', () => {
        ;[1, 2, 3, 4, 5, 6].forEach((i) => {
          expect(excerpt).toContain(`<h${i}>Heading ${i}</h${i}>`)
        })

        expect(excerpt).toContain(
          '<h3>Heading with <strong>markdown</strong> and <span>html</span></h3>',
        )
      })

      it('handle inline tags', () => {
        expect(excerpt).toContain('<strong>bold</strong>')
        expect(excerpt).toContain('<em>italic</em>')
        expect(excerpt).toContain('<s>delete</s>')
      })

      it('handle block tags', () => {
        expect(excerpt).toContain('<p>')
        expect(excerpt).toContain('<ul>')
        expect(excerpt).toContain('<ol>')
        expect(excerpt).toContain('<li>')
        expect(excerpt).toContain('<blockquote>')
      })

      it('handle links', () => {
        expect(excerpt).toContain(
          '<a href="/excerpt.html" target="_blank">relative markdown link</a>',
        )
        expect(excerpt).toContain(
          '<a href="/excerpt.html" target="_blank">relative html link</a>',
        )
        expect(excerpt).toContain(
          '<a href="/" target="_blank">absolute markdown link</a>',
        )
        expect(excerpt).toContain(
          '<a href="/" target="_blank">absolute html link</a>',
        )
        expect(excerpt).toContain('<a href="#link">Anchor</a>')
      })

      it('remove relative image', () => {
        expect(excerpt).not.toContain('relative.jpg')
      })

      it('preserve image with url or absolute links', () => {
        expect(excerpt).toContain('src="https://exmaple.com/logo.png"')
        expect(excerpt).toContain('src="/logo.png"')
      })

      it('inline code', () => {
        expect(excerpt).toContain('<code>inline code</code>')
      })

      it('code fence', () => {
        expect(excerpt).toContain('<code>inline code</code>')
      })

      it('remove comment', () => {
        expect(excerpt).toContain('Sample text here...')
      })
    })

    it('remove unknown tags', () => {
      excerptData
        .filter(({ pagePath }) => pagePath === '/component.html')
        .forEach(({ excerpt }) => {
          expect(excerpt).not.toContain('custom-element')
          expect(excerpt).not.toContain('VueComponent')
        })
    })
  })

  describe('length option', () => {
    it('only generate when having marker with 0', () => {
      const data = getPageExcerpts({ length: 0 })

      data
        .filter(({ pagePath }) => pagePath === '/separator.html')
        .forEach(({ excerpt, pagePath }) => {
          expect(excerpt).toContain('article excerpt')
          expect(excerpt).not.toContain('main content')
          expect(excerpt).toMatchSnapshot(pagePath)
        })

      data
        .filter(({ pagePath }) => pagePath !== '/separator.html')
        .forEach(({ excerpt }) => {
          expect(excerpt).toHaveLength(0)
        })
    })

    it('extract all content with Infinity', () => {
      const excerptData = getPageExcerpts({ length: Infinity })

      excerptData.forEach(({ excerpt, pagePath }) => {
        expect(excerpt.length).toBeGreaterThan(0)
        expect(excerpt).toMatchSnapshot(pagePath)
      })

      excerptData
        .filter(({ pagePath }) => pagePath === '/long-content.html')
        .forEach(({ excerpt }) => {
          expect(excerpt).toContain('Content ends.')
        })
    })
  })

  describe('separator option', () => {
    it('generate excerpt with default marker', () => {
      getPageExcerpts()
        .filter(({ pagePath }) => pagePath === '/separator.html')
        .forEach(({ excerpt, pagePath }) => {
          expect(excerpt).toContain('article excerpt')
          expect(excerpt).not.toContain('main content')
          expect(excerpt).toMatchSnapshot(pagePath)
        })
    })

    it('generate excerpt with custom marker', () => {
      getPageExcerpts({ separator: 'END_OF_EXCERPT' })
        .filter(({ pagePath }) => pagePath === '/custom-separator.html')
        .forEach(({ excerpt, pagePath }) => {
          expect(excerpt).toContain('article excerpt')
          expect(excerpt).not.toContain('main content')
          expect(excerpt).toMatchSnapshot(pagePath)
        })
    })
  })

  describe('isCustomElement option', () => {
    it('preserve custom element', () => {
      getPageExcerpts({
        isCustomElement: (tag) => tag.startsWith('custom-element'),
      })
        .filter(({ pagePath }) => pagePath === '/component.html')
        .forEach(({ excerpt }) => {
          expect(excerpt).toContain('custom-element1')
          expect(excerpt).toContain('custom-element2')
          expect(excerpt).toContain('custom-element3')
          expect(excerpt).toContain('custom-element4')
          expect(excerpt).toContain('text1')
          expect(excerpt).toContain('text2')
          expect(excerpt).not.toContain('VueComponent')
        })
    })
  })

  describe('keepPageTitle option', () => {
    it('remove first h1', () => {
      getPageExcerpts()
        .filter(({ pagePath }) => pagePath === '/markdown.html')
        .forEach(({ excerpt }) => {
          expect(excerpt).not.toContain('Content Example')
        })
    })

    it('not remove first h1', () => {
      getPageExcerpts({ keepPageTitle: true })
        .filter(({ pagePath }) => pagePath === '/markdown.html')
        .forEach(({ excerpt }) => {
          expect(excerpt).toContain('Content Example')
        })
    })
  })

  describe('rendered content handling', () => {
    const createAppWithBase = async (
      base: `/${string}/`,
    ): Promise<BuildApp> => {
      const buildApp = createBuildApp({
        base,
        bundler: {} as Bundler,
        source: path.resolve(__dirname, '../__fixtures__/src'),
        theme: emptyTheme,
      })

      await buildApp.init()

      return buildApp
    }

    const getRenderedExcerpt = (
      contentRendered: string,
      options: PageExcerptOptions = {},
      {
        app: targetApp = app,
        pagePath = '/fake.html',
      }: { app?: BuildApp; pagePath?: string | null } = {},
    ): string =>
      getPageExcerpt(
        targetApp,
        {
          content: 'A page without an excerpt separator.',
          contentRendered,
          filePath: path.resolve(__dirname, '../__fixtures__/src/fake.md'),
          filePathRelative: 'fake.md',
          frontmatter: {},
          ...(pagePath == null ? {} : { path: pagePath }),
        } as Page,
        { length: Infinity, ...options },
      )

    describe('heading anchor', () => {
      it('unwraps a single span inside the header anchor', () => {
        expect(
          getRenderedExcerpt(
            '<h2><a class="header-anchor" href="#title"><span>Title</span></a></h2>',
          ),
        ).toBe('<h2>Title</h2>')
      })

      it('keeps the heading text when the anchor is not wrapped in a span', () => {
        expect(
          getRenderedExcerpt(
            '<h2><a class="header-anchor" href="#title">Title</a></h2>',
          ),
        ).toBe('<h2>Title</h2>')
      })

      it('keeps all inline content when the anchor is not wrapped in a span', () => {
        expect(
          getRenderedExcerpt(
            '<h2><a class="header-anchor" href="#title">Hello <code>World</code></a></h2>',
          ),
        ).toBe('<h2>Hello <code>World</code></h2>')
      })

      it('keeps the original heading when it has more children than the anchor', () => {
        expect(
          getRenderedExcerpt(
            '<h2><a class="header-anchor" href="#title"><span>Title</span></a> tail</h2>',
          ),
        ).toBe(
          '<h2><a class="header-anchor" href="#title"><span>Title</span></a> tail</h2>',
        )
      })
    })

    describe('table of contents', () => {
      it('drops a table of contents with several classes', () => {
        const excerpt = getRenderedExcerpt(
          '<div class="vp-toc table-of-contents"><p>toc text</p></div><p>content</p>',
        )

        expect(excerpt).not.toContain('toc text')
        expect(excerpt).toContain('<p>content</p>')
      })
    })

    describe('vue router links', () => {
      it('converts a static router link to an anchor', () => {
        const excerpt = getRenderedExcerpt(
          '<RouteLink to="/foo">Foo</RouteLink>',
        )

        expect(excerpt).toBe('<a href="/foo" target="_blank">Foo</a>')
      })

      it('drops a router link without a static target', () => {
        const excerpt = getRenderedExcerpt(
          '<RouteLink :to="path">Foo</RouteLink>',
        )

        expect(excerpt).toBe('')
      })

      it('resolves a relative link target against the current page route', () => {
        const excerpt = getRenderedExcerpt(
          '<RouteLink to="guide/">Guide</RouteLink>',
          {},
          { pagePath: '/nested/page.html' },
        )

        expect(excerpt).toBe(
          '<a href="/nested/guide/" target="_blank">Guide</a>',
        )
      })

      it('resolves a parent relative link target against the current page route', () => {
        const excerpt = getRenderedExcerpt(
          '<RouteLink to="../guide/">Guide</RouteLink>',
          {},
          { pagePath: '/nested/deep/page.html' },
        )

        expect(excerpt).toBe(
          '<a href="/nested/guide/" target="_blank">Guide</a>',
        )
      })

      it('resolves a relative link target from the root page', () => {
        const excerpt = getRenderedExcerpt(
          '<RouteLink to="guide/">Guide</RouteLink>',
          {},
          { pagePath: '/' },
        )

        expect(excerpt).toBe('<a href="/guide/" target="_blank">Guide</a>')
      })

      it('resolves a relative link target from a nested directory page', () => {
        const excerpt = getRenderedExcerpt(
          '<RouteLink to="guide/">Guide</RouteLink>',
          {},
          { pagePath: '/nested/' },
        )

        expect(excerpt).toBe(
          '<a href="/nested/guide/" target="_blank">Guide</a>',
        )
      })

      it('normalizes a relative markdown link target against the page route', () => {
        const excerpt = getRenderedExcerpt(
          '<RouteLink to="../guide/README.md">Guide</RouteLink>',
          {},
          { pagePath: '/nested/page.html' },
        )

        expect(excerpt).toBe('<a href="/guide/" target="_blank">Guide</a>')
      })

      it('preserves hash and query when resolving a relative link target', () => {
        const excerpt = getRenderedExcerpt(
          '<RouteLink to="guide/?page=2#section">Guide</RouteLink>',
          {},
          { pagePath: '/nested/page.html' },
        )

        expect(excerpt).toBe(
          '<a href="/nested/guide/?page=2#section" target="_blank">Guide</a>',
        )
      })

      it('keeps a hash-only router link on the current page', () => {
        const excerpt = getRenderedExcerpt(
          '<RouteLink to="#section">Section</RouteLink>',
        )

        expect(excerpt).toBe('<a href="#section" target="_blank">Section</a>')
      })

      it('drops a relative link target when the page path is missing', () => {
        const excerpt = getRenderedExcerpt(
          '<RouteLink to="guide/">Guide</RouteLink>',
          {},
          { pagePath: null },
        )

        expect(excerpt).toBe('')
      })

      it('drops a relative link target when the page path cannot be resolved', () => {
        const excerpt = getRenderedExcerpt(
          '<RouteLink to="guide/">Guide</RouteLink>',
          {},
          { pagePath: '///[/page.html' },
        )

        expect(excerpt).toBe('')
      })

      it('joins a relative link target with a non-root base', async () => {
        const appWithBase = await createAppWithBase('/docs/')

        const excerpt = getRenderedExcerpt(
          '<RouteLink to="guide/">Guide</RouteLink>',
          {},
          { app: appWithBase, pagePath: '/nested/page.html' },
        )

        expect(excerpt).toBe(
          '<a href="/docs/nested/guide/" target="_blank">Guide</a>',
        )
      })

      it('joins an absolute link target with a non-root base', async () => {
        const appWithBase = await createAppWithBase('/docs/')

        const excerpt = getRenderedExcerpt(
          '<RouteLink to="/guide/">Guide</RouteLink>',
          {},
          { app: appWithBase },
        )

        expect(excerpt).toBe('<a href="/docs/guide/" target="_blank">Guide</a>')
      })

      it('resolves a relative link target in a separated excerpt', () => {
        const excerpt = getPageExcerpt(
          app,
          {
            content:
              'Read <RouteLink to="guide/">the guide</RouteLink>.\n\n<!-- more -->\n\nMore content.',
            contentRendered: '',
            filePath: path.resolve(__dirname, '../__fixtures__/src/fake.md'),
            filePathRelative: 'nested/fake.md',
            frontmatter: {},
            path: '/nested/fake.html',
          } as Page,
          { length: 0 },
        )

        expect(excerpt).toContain(
          '<a href="/nested/guide/" target="_blank">the guide</a>',
        )
      })
    })

    describe('custom element children', () => {
      it('cleans nested content of a custom element', () => {
        const excerpt = getRenderedExcerpt(
          [
            '<custom-element>',
            '<VueComponent />',
            '<RouteLink to="/foo">Foo</RouteLink>',
            '<img src="relative.jpg">',
            '<img src="/logo.png">',
            '<p>Text</p>',
            '</custom-element>',
          ].join(''),
          { isCustomElement: (tag) => tag === 'custom-element' },
        )

        expect(excerpt).toBe(
          '<custom-element><a href="/foo" target="_blank">Foo</a><img src="/logo.png"><p>Text</p></custom-element>',
        )
      })

      it('cleans a router link nested in a custom element under a non-root base', async () => {
        const appWithBase = await createAppWithBase('/docs/')

        const excerpt = getRenderedExcerpt(
          '<custom-element><RouteLink to="guide/">Guide</RouteLink></custom-element>',
          { isCustomElement: (tag) => tag === 'custom-element' },
          { app: appWithBase, pagePath: '/nested/page.html' },
        )

        expect(excerpt).toBe(
          '<custom-element><a href="/docs/nested/guide/" target="_blank">Guide</a></custom-element>',
        )
      })
    })

    describe('code fence', () => {
      // The markup emitted by `@vuepress/plugin-shiki` with the default
      // `preWrapper: true`, `lineNumbers: true` and `collapsedLines`.
      const shikiCodeBlock = [
        '<div class="language-js line-numbers-mode has-collapsed-lines collapsed" data-highlighter="shiki" data-ext="js" style="--vp-collapsed-lines:15;color:red">',
        '<pre v-pre class="shiki vp-code"><code class="language-js"><span class="line"><span style="color:red">const a = 1</span></span>',
        '</code></pre>',
        '<div class="vp-line-numbers" aria-hidden="true" style="counter-reset:line-number 0"><div class="line-number"></div></div>',
        '<div class="vp-collapsed-lines"></div>',
        '</div>',
      ].join('')

      it('removes the line numbers and collapsed lines markers from Shiki code blocks', () => {
        const excerpt = getRenderedExcerpt(shikiCodeBlock)

        expect(excerpt).toContain(
          '<div class="language-js" data-highlighter="shiki"',
        )
        expect(excerpt).not.toContain('line-numbers')
        expect(excerpt).not.toContain('has-collapsed-lines')
        expect(excerpt).not.toContain('class="vp-collapsed-lines"')
        expect(excerpt).toContain('<pre class="shiki vp-code">')
        expect(excerpt).toContain('<code class="language-js">')
      })

      it('keeps the code fence DOM when keepFenceDom is enabled', () => {
        const excerpt = getRenderedExcerpt(shikiCodeBlock, {
          keepFenceDom: true,
        })

        expect(excerpt).toContain('line-numbers-mode')
        expect(excerpt).toContain('collapsed-lines')
        expect(excerpt).toContain('<pre class="shiki vp-code">')
      })

      it('removes the line numbers when `language-` is not the first class', () => {
        const excerpt = getRenderedExcerpt(
          '<div class="line-numbers-mode language-js"><pre><code class="language-js">const a = 1</code></pre><div class="vp-line-numbers"></div></div>',
        )

        expect(excerpt).toContain('<div class="language-js">')
        expect(excerpt).not.toContain('line-numbers')
      })

      it('removes the line numbers from classless `<pre>` of Prism.js code blocks', () => {
        const excerpt = getRenderedExcerpt(
          '<div class="language-js line-numbers-mode" data-highlighter="prismjs" data-ext="js"><pre><code class="language-js">const a = 1</code></pre><div class="vp-line-numbers" aria-hidden="true"><div class="line-number"></div></div></div>',
        )

        expect(excerpt).toContain(
          '<div class="language-js" data-highlighter="prismjs"',
        )
        expect(excerpt).not.toContain('line-numbers')
        expect(excerpt).toContain('<pre><code class="language-js">')
      })
    })
  })
})
