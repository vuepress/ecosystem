import markdownIt from 'markdown-it'
import type { MarkdownIt } from 'markdown-it'
import { describe, expect, it, vi } from 'vitest'
import type { App, Page, PluginFunction, PluginObject } from 'vuepress/core'
import type { MarkdownEnv } from 'vuepress/markdown'
import { logger } from 'vuepress/utils'

import { linksCheckPlugin } from '../../src/node/linksCheckPlugin.js'

const createApp = ({
  isDev = false,
  isBuild = false,
  pages = [],
}: {
  isDev?: boolean
  isBuild?: boolean
  pages?: Page[]
} = {}): App =>
  ({
    env: { isDev, isBuild },
    pages,
    siteData: { base: '/' },
  }) as unknown as App

const createPlugin = (app: App): PluginObject =>
  (linksCheckPlugin() as PluginFunction)(app)

const createMarkdownIt = (plugin: PluginObject): MarkdownIt => {
  const md = markdownIt()

  ;(plugin.extendsMarkdown as unknown as (md: MarkdownIt) => void)(md)

  // Simulate the ids added by the plugins that generate them
  md.core.ruler.push('test-anchors', (state) => {
    for (const token of state.tokens)
      if (token.type === 'heading_open') token.attrSet('id', `id-${token.tag}`)
  })

  return md
}

const renderHeadingWithAnchorLink = (plugin: PluginObject): MarkdownEnv => {
  const env: MarkdownEnv = {}

  createMarkdownIt(plugin).render('# Title\n\n[broken](#missing)', env)

  return env
}

describe(linksCheckPlugin, () => {
  it('should work without options', () => {
    expect(() => linksCheckPlugin()).not.toThrow()

    const plugin = createPlugin(createApp())

    expect(plugin.name).toBe('@vuepress/plugin-links-check')
    expect(plugin.extendsMarkdown).toBeTypeOf('function')
    expect(plugin.extendsPage).toBeTypeOf('function')
    expect(plugin.onInitialized).toBeTypeOf('function')
  })

  it('should work with empty options', () => {
    const plugin = (linksCheckPlugin({}) as PluginFunction)(createApp())

    expect(plugin.name).toBe('@vuepress/plugin-links-check')
    expect(plugin.extendsMarkdown).toBeTypeOf('function')
  })

  it('should check dead links in dev by default', async () => {
    const warn = vi.spyOn(logger, 'warn').mockImplementation(() => {})
    const page = {
      filePathRelative: 'README.md',
      links: [],
      markdownEnv: { markdownAnchors: [], markdownAnchorLinks: ['#missing'] },
      path: '/',
    } as unknown as Page
    const app = createApp({ isDev: true, pages: [page] })

    await createPlugin(app).onInitialized?.(app)

    expect(warn).toHaveBeenCalledWith(
      'Broken anchors found in README.md: #missing',
    )

    warn.mockRestore()
  })

  it('should collect anchors in dev by default', () => {
    const env = renderHeadingWithAnchorLink(
      createPlugin(createApp({ isDev: true })),
    )

    expect(env.markdownAnchors).toStrictEqual(['id-h1'])
    expect(env.markdownAnchorLinks).toStrictEqual(['#missing'])
  })

  it('should collect anchors during build by default', () => {
    const env = renderHeadingWithAnchorLink(
      createPlugin(createApp({ isBuild: true })),
    )

    expect(env.markdownAnchors).toStrictEqual(['id-h1'])
    expect(env.markdownAnchorLinks).toStrictEqual(['#missing'])
  })
})
