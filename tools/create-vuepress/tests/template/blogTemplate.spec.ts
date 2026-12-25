import { readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

import { compileString } from 'sass-embedded'
import { describe, expect, it, vi } from 'vitest'
import type { Component } from 'vue'
import { compile, createSSRApp, h } from 'vue'
import { parse } from 'vue/compiler-sfc'
import { renderToString } from 'vue/server-renderer'

const TEMPLATES = ['blog', 'blog-classic'] as const

type TemplateName = (typeof TEMPLATES)[number]

type Frontmatter = Record<string, unknown>

interface GetInfoContext {
  frontmatter: Frontmatter
  title: string
  data: { excerpt?: string }
}

interface ArticleInfo {
  title: string
  author: string
  date: unknown
  category: string[]
  tag: string[]
  excerpt: string
}

interface TemplatePage {
  path: string
  frontmatter: Frontmatter
}

interface TemplatePluginOptions {
  getInfo: (context: GetInfoContext) => ArticleInfo
  category: { key: string; getter: (page: TemplatePage) => string[] }[]
  type: {
    key: string
    sorter: (pageA: TemplatePage, pageB: TemplatePage) => number
  }[]
}

interface ArticleItem {
  info: {
    title: string
    author?: string
    date?: unknown
    category?: string[]
    tag?: string[]
    excerpt?: string
  }
  path: string
}

interface CssRule {
  body: string
  selectors: string[]
}

const {
  blogOptions,
  blogPluginMock,
  classicThemeMock,
  defaultThemeMock,
  defineUserConfigMock,
} = vi.hoisted(() => {
  const options: unknown[] = []

  return {
    blogOptions: options,
    blogPluginMock: (pluginOptions: unknown): unknown => {
      options.push(pluginOptions)

      return () => ({})
    },
    classicThemeMock: (themeOptions: unknown): unknown => themeOptions,
    defaultThemeMock: (themeOptions: unknown): unknown => themeOptions,
    defineUserConfigMock: <T>(config: T): T => config,
  }
})

// The template dependencies are not built before linting, so their type
// declarations are unavailable to the mock factories.
// oxlint-disable-next-line vitest/prefer-import-in-mock -- no built type declarations
vi.mock('@vuepress/plugin-blog', () => ({
  blogPlugin: blogPluginMock,
}))

// The tests only exercise the blog plugin options, so the theme and bundler
// wrappers are replaced by identity functions.
// oxlint-disable-next-line vitest/prefer-import-in-mock -- no built type declarations
vi.mock('@vuepress/theme-default', () => ({
  defaultTheme: defaultThemeMock,
}))

// oxlint-disable-next-line vitest/prefer-import-in-mock -- no built type declarations
vi.mock('@vuepress/theme-classic', () => ({
  classicTheme: classicThemeMock,
}))

// oxlint-disable-next-line vitest/prefer-import-in-mock
vi.mock('vuepress', () => ({
  defineUserConfig: defineUserConfigMock,
}))

const TEMPLATE_ROOT = fileURLToPath(new URL('../../template/', import.meta.url))

const getTemplateOptions = async (
  template: TemplateName,
): Promise<TemplatePluginOptions> => {
  const configPath = path.join(TEMPLATE_ROOT, template, '.vuepress/config.js')

  await import(pathToFileURL(configPath).href)

  const options = blogOptions.at(-1)

  if (!options) throw new Error(`Missing blog plugin options for ${template}`)

  return options as TemplatePluginOptions
}

const getSfcParts = (
  template: TemplateName,
): { template: string; style: string } => {
  const sfcPath = path.join(
    TEMPLATE_ROOT,
    template,
    '.vuepress/components/ArticleList.vue',
  )
  const { descriptor, errors } = parse(readFileSync(sfcPath, 'utf-8'), {
    filename: sfcPath,
  })

  if (errors[0]) throw errors[0]

  const templateBlock = descriptor.template
  const [styleBlock] = descriptor.styles

  if (!templateBlock || !styleBlock)
    throw new Error(`Missing template or style block in ${sfcPath}`)

  return { template: templateBlock.content, style: styleBlock.content }
}

const renderArticleList = async (
  template: TemplateName,
  items: ArticleItem[],
): Promise<string> => {
  const component: Component = {
    props: { items: { type: Array, required: true }, isTimeline: Boolean },
    render: compile(getSfcParts(template).template),
  }

  return renderToString(createSSRApp({ render: () => h(component, { items }) }))
}

const compileTemplateStyles = (template: TemplateName): string => {
  // The classic template includes the theme content wrapper, which pulls in
  // the theme palette and its build output. Only the template's own hover rule
  // is under test, so that include is removed before compiling the SCSS.
  const source = getSfcParts(template)
    .style.replace(
      /^@use '@vuepress\/theme-classic\/styles\/mixins';\s*$/mu,
      '',
    )
    .replace(/^\s*@include mixins\.content-wrapper;\s*$/mu, '')

  return compileString(source).css
}

const getCssRules = (css: string): CssRule[] =>
  [...css.matchAll(/(?<selector>[^{}]+)\{(?<body>[^{}]*)\}/gu)].map(
    ({ groups }) => ({
      body: groups?.body ?? '',
      selectors: (groups?.selector ?? '')
        .split(',')
        .map((selector) => selector.trim()),
    }),
  )

const findCssRule = (rules: CssRule[], selector: string): CssRule => {
  const rule = rules.find((candidate) => candidate.selectors.includes(selector))

  if (!rule) throw new Error(`Missing CSS rule for ${selector}`)

  return rule
}

const createPage = (
  pagePath: string,
  frontmatter: Frontmatter,
): TemplatePage => ({ frontmatter, path: pagePath })

const getArticleType = (
  options: TemplatePluginOptions,
): TemplatePluginOptions['type'][number] => {
  const articleType = options.type.find(({ key }) => key === 'article')

  if (!articleType) throw new Error('Missing the article blog type')

  return articleType
}

const getCategoryGetter = (
  options: TemplatePluginOptions,
  key: 'category' | 'tag',
): ((page: TemplatePage) => string[]) => {
  const category = options.category.find((candidate) => candidate.key === key)

  if (!category) throw new Error(`Missing the ${key} blog category`)

  return category.getter
}

describe.each(TEMPLATES)('create-vuepress %s blog template', (template) => {
  it('should not render an empty category or tag label', async () => {
    const options = await getTemplateOptions(template)
    const info = options.getInfo({
      frontmatter: {},
      title: 'Untitled',
      data: { excerpt: '' },
    })

    expect(info.category).toStrictEqual([])
    expect(info.tag).toStrictEqual([])

    const html = await renderArticleList(template, [
      { info, path: '/posts/untitled.html' },
    ])

    expect(html).not.toContain('Category:')
    expect(html).not.toContain('Tag:')
  })

  it('should render string category and tag frontmatter as lists', async () => {
    const options = await getTemplateOptions(template)
    const info = options.getInfo({
      frontmatter: { category: 'Tech', tag: 'VuePress' },
      title: 'Hello',
      data: { excerpt: '' },
    })

    // Strings have to be normalized before the article list joins them,
    // otherwise the server-side render throws `join is not a function`.
    const html = await renderArticleList(template, [
      { info, path: '/posts/hello.html' },
    ])

    expect(html).toContain('Category: Tech')
    expect(html).toContain('Tag: VuePress')
    expect(info.category).toStrictEqual(['Tech'])
    expect(info.tag).toStrictEqual(['VuePress'])
  })

  it('should collect string categories and tags as arrays', async () => {
    const options = await getTemplateOptions(template)
    const categoryGetter = getCategoryGetter(options, 'category')
    const tagGetter = getCategoryGetter(options, 'tag')

    expect(
      categoryGetter(createPage('/a', { category: 'Tech' })),
    ).toStrictEqual(['Tech'])
    expect(tagGetter(createPage('/a', { tag: 'VuePress' }))).toStrictEqual([
      'VuePress',
    ])
    expect(categoryGetter(createPage('/a', {}))).toStrictEqual([])
    expect(tagGetter(createPage('/a', {}))).toStrictEqual([])
  })

  it('should sort equally sticky articles by date', async () => {
    const options = await getTemplateOptions(template)
    const { sorter } = getArticleType(options)
    const stickyOlder = createPage('/sticky-older', {
      date: new Date('2024-01-01'),
      sticky: true,
    })
    const stickyNewer = createPage('/sticky-newer', {
      date: new Date('2024-03-01'),
      sticky: true,
    })
    const regular = createPage('/regular', { date: new Date('2024-04-01') })

    expect(sorter(stickyNewer, stickyOlder)).toBeLessThan(0)
    expect(sorter(stickyOlder, stickyNewer)).toBeGreaterThan(0)
    expect(sorter(stickyOlder, regular)).toBeLessThan(0)
    expect(sorter(regular, stickyOlder)).toBeGreaterThan(0)
  })

  it('should sort undated articles last with a strict weak order', async () => {
    const options = await getTemplateOptions(template)
    const { sorter } = getArticleType(options)
    const newer = createPage('/newer', { date: new Date('2024-03-01') })
    const older = createPage('/older', { date: new Date('2024-01-01') })
    const undatedA = createPage('/undated-a', {})
    const undatedB = createPage('/undated-b', {})

    // Two undated articles are equivalent, not ordered against each other.
    expect(sorter(undatedA, undatedB)).toBe(0)
    expect(sorter(undatedB, undatedA)).toBe(0)

    // Dated articles come before undated ones in both argument orders.
    expect(sorter(newer, undatedA)).toBeLessThan(0)
    expect(sorter(undatedA, newer)).toBeGreaterThan(0)

    const pages = [undatedA, older, newer, undatedB]

    for (const pageA of pages) {
      expect(sorter(pageA, pageA)).toBe(0)

      for (const pageB of pages) {
        expect(
          Math.sign(sorter(pageA, pageB)) + Math.sign(sorter(pageB, pageA)),
        ).toBe(0)
      }
    }

    expect(
      [...pages].sort(sorter).map(({ path: pagePath }) => pagePath),
    ).toStrictEqual(['/newer', '/older', '/undated-a', '/undated-b'])
  })

  it('should animate the title underline on hover', () => {
    const rules = getCssRules(compileTemplateStyles(template))
    const underlineRule = findCssRule(rules, '.article .title::after')
    const hoverRule = findCssRule(rules, '.article .title:hover::after')

    expect(underlineRule.body).toMatch(/transform:\s*scaleX\(0\)/u)
    expect(hoverRule.body).toMatch(/visibility:\s*visible/u)
    expect(hoverRule.body).toMatch(/transform:\s*scaleX\(1\)/u)
  })
})
