import { describe, expect, it } from 'vitest'
import type { Bundler } from 'vuepress/core'
import { createBuildApp } from 'vuepress/core'
import { path } from 'vuepress/utils'

import { blogPlugin } from '../../../../blog/plugin-blog/src/node/blogPlugin.js'
import { generateDescription } from '../../src/node/generateDescription.js'
import { seoPlugin } from '../../src/node/index.js'
import type { ExtendPage } from '../../src/typings/index.js'
import { emptyTheme } from '../__fixtures__/theme/empty.js'

const app = createBuildApp({
  bundler: {} as Bundler,
  source: path.resolve(__dirname, '../__fixtures__/src'),
  theme: emptyTheme,
  locales: {
    '/': {
      lang: 'en-US',
    },
    '/zh/': {
      lang: 'zh-CN',
    },
  },
  plugins: [
    blogPlugin({}),
    seoPlugin({
      hostname: 'https://exmaple.com',
      canonical: 'https://exmaple.com',
    }),
  ],
})

await app.init()

describe('should generate seo information', () => {
  it('should contain basic properties', () => {
    app.pages.forEach(({ frontmatter }) => {
      expect(frontmatter.head).toMatchSnapshot()
    })
  })
})

describe(generateDescription, () => {
  const createPage = (contentRendered: string): ExtendPage =>
    ({
      content: contentRendered,
      contentRendered,
      data: {},
      frontmatter: {},
    }) as unknown as ExtendPage

  it('keeps a complete text of the limit', () => {
    const page = createPage(`<p>${'a'.repeat(180)}</p>`)

    generateDescription(app, page)

    expect(page.frontmatter.description).toBe('a'.repeat(180))
  })

  it('adds the ellipsis to a text longer than the limit', () => {
    const page = createPage(
      `<p>${'a'.repeat(180)}</p><p>${'a'.repeat(100)}</p>`,
    )

    generateDescription(app, page)

    expect(page.frontmatter.description).toBe(`${'a'.repeat(177)}...`)
  })
})
