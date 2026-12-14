// oxlint-disable typescript/no-deprecated -- the classic theme syntax is asserted here
import { execFileSync } from 'node:child_process'
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import {
  collectClientDefines,
  createTestApp,
  createTestPage,
} from '@vuepress/test-utils'
import { describe, expect, it, vi } from 'vitest'
import type { PluginConfig, ThemeObject } from 'vuepress/core'
import { isFunction } from 'vuepress/shared'

import clientConfig from '../../src/client/config.js'
import { getSidebar } from '../../src/client/utils/sidebar.js'
import {
  defaultTheme,
  resolveHintLocales,
  resolveTemplateAppearance,
  resolveThemeData,
} from '../../src/node/defaultTheme.js'
import type { ThemeOptions } from '../../src/node/defaultTheme.js'

const createTheme = (
  options?: Parameters<typeof defaultTheme>[0],
): ThemeObject => defaultTheme(options)

/**
 * Resolve the names of the plugins wired by the theme
 *
 * A plugin factory may return a `PluginFunction`, so the entries have to be
 * resolved with an app before their names can be read, like VuePress core
 * does.
 *
 * 解析主题接入的插件名称
 *
 * 插件工厂可能返回 `PluginFunction`，因此需要先像 VuePress 核心那样用 app 解析条目，才能读取名称。
 *
 * @param plugins - Plugin config of the theme / 主题的插件配置
 * @returns Names of the resolved plugins / 解析后的插件名称
 */
const resolvePluginNames = async (plugins: PluginConfig): Promise<string[]> => {
  // a plugin factory may read the app (the git plugin reads the source
  // directory), so the entries are resolved with a real test app
  const app = await createTestApp()

  try {
    return plugins
      .flat()
      .map((plugin) => (isFunction(plugin) ? plugin(app) : plugin).name)
  } finally {
    app.cleanup()
  }
}

const hasGit = (): boolean => {
  try {
    execFileSync('git', ['--version'], { stdio: 'ignore' })

    return true
  } catch {
    return false
  }
}

const runGit = (cwd: string, args: string[]): void => {
  execFileSync('git', args, {
    cwd,
    env: {
      ...process.env,
      GIT_AUTHOR_EMAIL: 'test@example.com',
      GIT_AUTHOR_NAME: 'Test',
      GIT_COMMITTER_EMAIL: 'test@example.com',
      GIT_COMMITTER_NAME: 'Test',
    },
    stdio: 'ignore',
  })
}

describe(defaultTheme, () => {
  it('should create the theme with expected metadata', async () => {
    const theme = createTheme()

    expect(theme.name).toBe('@vuepress/theme-default')
    expect(theme.templateBuild).toBeDefined()
    expect(existsSync(theme.templateBuild!)).toBe(true)
    expect(theme.userStyle).toBe('.vuepress/styles/index.css')
    // the names are asserted after resolving the plugin functions, so the
    // order also covers the factories that return a function
    expect(theme.plugins).toHaveLength(14)

    const enabledNames = await resolvePluginNames(theme.plugins!)

    expect(enabledNames).toStrictEqual([
      '@vuepress/plugin-theme-data',
      '@vuepress/plugin-copy-code',
      '@vuepress/plugin-git',
      '@vuepress/plugin-shiki',
      '@vuepress/plugin-markdown-ext',
      '@vuepress/plugin-links-check',
      '@vuepress/plugin-markdown-raw',
      '@vuepress/plugin-markdown-hint',
      '@vuepress/plugin-markdown-tab',
      '@vuepress/plugin-active-header-links',
      '@vuepress/plugin-back-to-top',
      '@vuepress/plugin-icon',
      '@vuepress/plugin-medium-zoom',
      '@vuepress/plugin-nprogress',
    ])
  })

  it('should allow configuring or disabling the wired plugins', async () => {
    const disabled = createTheme({
      themePlugins: {
        icon: false,
        nprogress: false,
        mediumZoom: false,
      },
      markdownPlugins: {
        raw: false,
      },
    })

    expect(disabled.plugins).toHaveLength(10)

    const disabledNames = await resolvePluginNames(disabled.plugins!)

    expect(disabledNames).toStrictEqual([
      '@vuepress/plugin-theme-data',
      '@vuepress/plugin-copy-code',
      '@vuepress/plugin-git',
      '@vuepress/plugin-shiki',
      '@vuepress/plugin-markdown-ext',
      '@vuepress/plugin-links-check',
      '@vuepress/plugin-markdown-hint',
      '@vuepress/plugin-markdown-tab',
      '@vuepress/plugin-active-header-links',
      '@vuepress/plugin-back-to-top',
    ])

    const configured = createTheme({
      themePlugins: { copyCode: { selector: '.custom pre' }, mediumZoom: {} },
    })

    expect(configured.plugins).toHaveLength(14)
  })

  it('should wire the SEO and sitemap plugins only when hostname is given', () => {
    expect(createTheme().plugins).toHaveLength(14)

    const withHostname = createTheme({ hostname: 'https://example.com' })

    expect(withHostname.plugins).toHaveLength(16)

    const disabled = createTheme({
      hostname: 'https://example.com',
      themePlugins: { seo: false, sitemap: false },
    })

    expect(disabled.plugins).toHaveLength(14)
  })

  it('should convert VitePress locale keys to route locale paths', () => {
    const themeData = resolveThemeData({
      locales: {
        root: { label: 'English' },
        ja: { label: '日本語' },
        zh: { label: '简体中文' },
      },
      navbar: [{ text: 'Guide', link: '/guide/' }],
    })

    expect(themeData).toStrictEqual({
      navbar: [{ text: 'Guide', link: '/guide/' }],
      locales: {
        '/': { label: 'English' },
        '/ja/': { label: '日本語' },
        '/zh/': { label: '简体中文' },
      },
    })

    // route-style keys are normalized as well
    expect(
      resolveThemeData({
        locales: {
          '/': { label: 'English' },
          '/zh/': { label: '简体中文' },
        },
      }).locales,
    ).toStrictEqual({
      '/': { label: 'English' },
      '/zh/': { label: '简体中文' },
    })
  })

  it('should derive the route locale path from the locale key', () => {
    const themeData = resolveThemeData({
      locales: {
        root: { label: 'English' },
        ja: { label: '日本語' },
        zh: { label: '简体中文' },
      },
    })

    // the key of a locale decides which routes the locale owns
    expect(themeData.locales).toStrictEqual({
      '/': { label: 'English' },
      '/ja/': { label: '日本語' },
      '/zh/': { label: '简体中文' },
    })
  })

  it('should normalize the locale keys into route locale paths', () => {
    const resolveKeys = (locales: Record<string, unknown>): string[] =>
      Object.keys(
        resolveThemeData({ locales } as unknown as ThemeOptions)
          .locales as Record<string, unknown>,
      )

    // the empty key and `root` both mean the default locale
    expect(resolveKeys({ '': { label: 'Default' } })).toStrictEqual(['/'])
    expect(resolveKeys({ root: { label: 'Default' } })).toStrictEqual(['/'])

    // a bare key and a multi-segment key get the trailing slash
    expect(
      resolveKeys({ 'zh': { label: '中文' }, 'ja/guide': { label: '日本語' } }),
    ).toStrictEqual(['/zh/', '/ja/guide/'])

    // an explicit route locale path is kept as it is
    expect(resolveKeys({ '/zh-CN/': { label: '中文' } })).toStrictEqual([
      '/zh-CN/',
    ])
  })

  it('should drop the deprecated link of a locale', () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)
    const themeData = resolveThemeData({
      // the deprecated link is still accepted from a JavaScript config, but it
      // must not be kept in the theme data
      locales: {
        zh: { label: '简体中文', link: '/zh-CN/' },
      } as unknown as ThemeOptions['locales'],
    })

    expect(themeData.locales).toStrictEqual({
      '/zh/': { label: '简体中文' },
    })
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("locales['/zh/'].link"),
    )
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('deprecated'))

    warn.mockRestore()
  })

  it('should drop the deprecated link of the default locale', () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)
    const themeData = resolveThemeData({
      // the deprecated link is still accepted from a JavaScript config, but it
      // must not be kept in the theme data, even for the default locale
      locales: {
        '/': { label: 'English', link: '/en/' },
      } as unknown as ThemeOptions['locales'],
    })

    expect(themeData.locales).toStrictEqual({
      '/': { label: 'English' },
    })
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("locales['/'].link"),
    )
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('deprecated'))

    warn.mockRestore()
  })

  it('should drop the deprecated lang of a locale', () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)
    const themeData = resolveThemeData({
      // the deprecated lang is still accepted from a JavaScript config, but the
      // language is read from the site locales, so it must not be kept
      locales: {
        zh: { label: '简体中文', lang: 'zh-CN' },
      } as unknown as ThemeOptions['locales'],
    })

    expect(themeData.locales).toStrictEqual({
      '/zh/': { label: '简体中文' },
    })
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining("locales['/zh/'].lang"),
    )
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('deprecated'))

    warn.mockRestore()
  })

  it('should not warn about the synthesized options of a locale config', () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)

    resolveThemeData({
      locales: {
        '/ko/': { colorMode: 'dark', label: '한국어' },
      } as unknown as ThemeOptions['locales'],
    })

    const warnings = vi
      .mocked(warn)
      .mock.calls.map(([message]) => String(message))

    expect(
      warnings.some((message) => message.includes("locales['/ko/'].colorMode")),
    ).toBe(true)
    // the deprecated `colorMode` is normalized once, the site-wide option
    // warning must not be reported again for the synthesized `appearance`
    expect(
      warnings.some((message) =>
        message.includes("locales['/ko/'].appearance"),
      ),
    ).toBe(false)

    warn.mockRestore()
  })

  it('should key the hint locales by the route locale path', () => {
    expect(
      resolveHintLocales({
        locales: {
          zh: { tip: '提示' },
        },
      }),
    ).toStrictEqual({
      '/zh/': { tip: '提示' },
    })
  })

  it('should expand the classic edit link pattern of a locale', () => {
    // the classic edit link options are intentionally absent from the public
    // theme options type, they are only accepted by the runtime normalization
    const themeData = resolveThemeData({
      locales: {
        '/zh/': {
          docsDir: 'docs/zh',
          editLinkPattern: ':repo/edit/:branch/:path',
        },
      },
      repo: 'vuepress/ecosystem',
    } as unknown as Parameters<typeof resolveThemeData>[0]) as {
      locales: Record<string, { editLink?: { pattern: string } }>
    }

    expect(themeData.locales['/zh/']?.editLink).toStrictEqual({
      pattern: 'https://github.com/vuepress/ecosystem/edit/main/docs/zh/:path',
    })
  })

  it('should not override a disabled edit link of the root config in locales', () => {
    const themeData = resolveThemeData({
      editLink: false,
      locales: {
        '/ja/': { editLinkText: 'GitHub で編集する', label: '日本語' },
        '/zh/': { label: '简体中文' },
      },
      repo: 'vuepress/ecosystem',
    } as unknown as Parameters<typeof resolveThemeData>[0]) as {
      locales: Record<string, { editLink?: unknown }>
    }

    // undefined and false are both effective when the client shallow merges
    // the locale config over the root config
    expect(themeData.locales['/zh/']?.editLink).toBeUndefined()
    expect(themeData.locales['/ja/']?.editLink).toBe(false)
  })

  it('should keep an edit link that a locale explicitly configures', () => {
    const localeEditLink = {
      pattern: 'https://github.com/vuepress/ecosystem/edit/main/ja/:path',
    }
    const themeData = resolveThemeData({
      editLink: false,
      locales: {
        '/ja/': { editLink: localeEditLink, label: '日本語' },
      },
    }) as {
      locales: Record<string, { editLink?: unknown }>
    }

    expect(themeData.locales['/ja/']?.editLink).toStrictEqual(localeEditLink)
  })

  it('should inherit the edit link pattern of the root config in locales', () => {
    const themeData = resolveThemeData({
      editLink: {
        pattern: 'https://github.com/vuepress/ecosystem/edit/main/:path',
      },
      locales: {
        '/ja/': { editLinkText: 'GitHub で編集する', label: '日本語' },
      },
    } as unknown as Parameters<typeof resolveThemeData>[0]) as {
      locales: Record<string, { editLink?: unknown }>
    }

    expect(themeData.locales['/ja/']?.editLink).toStrictEqual({
      pattern: 'https://github.com/vuepress/ecosystem/edit/main/:path',
      text: 'GitHub で編集する',
    })
  })

  it('should prefer the edit link pattern that a locale builds from its own repository', () => {
    const themeData = resolveThemeData({
      editLink: {
        pattern: 'https://github.com/vuepress/ecosystem/edit/main/:path',
      },
      locales: {
        '/ja/': { docsRepo: 'vuepress/ecosystem-ja', editLinkText: '編集する' },
      },
    } as unknown as Parameters<typeof resolveThemeData>[0]) as {
      locales: Record<string, { editLink?: unknown }>
    }

    expect(themeData.locales['/ja/']?.editLink).toStrictEqual({
      pattern: 'https://github.com/vuepress/ecosystem-ja/edit/main/:path',
      text: '編集する',
    })
  })

  it('should not duplicate the edit link of the root config in locales', () => {
    const themeData = resolveThemeData({
      editLink: {
        pattern: 'https://github.com/vuepress/ecosystem/edit/main/docs/:path',
      },
      locales: {
        '/zh/': { label: '简体中文' },
      },
      repo: 'vuepress/ecosystem',
    } as unknown as Parameters<typeof resolveThemeData>[0]) as unknown as {
      locales: Record<string, { editLink?: unknown }>
    }

    expect(themeData.locales['/zh/']).not.toHaveProperty('editLink')
  })

  it('should not collect the contributors when the root config disables them', async () => {
    const theme = createTheme({
      contributors: false,
      locales: { '/zh/': { label: '简体中文' } },
    })
    const app = await createTestApp({ theme })
    const defines = await collectClientDefines(app)

    expect(defines.__GIT_CONTRIBUTORS__).toBe(false)
  })

  it('should collect the contributors when a locale enables them', async () => {
    const theme = createTheme({
      contributors: false,
      locales: { '/zh/': { contributors: true } },
    })
    const app = await createTestApp({ theme })
    const defines = await collectClientDefines(app)

    expect(defines.__GIT_CONTRIBUTORS__).toBe(true)
  })

  it.skipIf(!hasGit())(
    'should collect the last updated time when a locale enables it',
    async () => {
      const source = realpathSync(
        mkdtempSync(path.join(tmpdir(), 'vp-theme-default-git-')),
      )

      try {
        mkdirSync(path.join(source, 'zh'), { recursive: true })
        writeFileSync(path.join(source, 'README.md'), '# Home')
        writeFileSync(path.join(source, 'zh', 'README.md'), '# 首页')

        /* The theme applies the Git plugin when the app is created, so the
         * commits must exist before creating the app. */
        runGit(source, ['init', '-q'])
        runGit(source, ['add', '.'])
        runGit(source, ['-c', 'commit.gpgsign=false', 'commit', '-qm', 'init'])

        const theme = createTheme({
          contributors: true,
          lastUpdated: false,
          locales: { '/zh/': { lastUpdated: true } },
        })
        const app = await createTestApp({
          init: false,
          locales: { '/': { lang: 'en-US' }, '/zh/': { lang: 'zh-CN' } },
          source,
          theme,
        })

        await app.init()

        const zhPage = app.pages.find(
          ({ path: pagePath }) => pagePath === '/zh/',
        )

        // The Git plugin collects the timestamp globally, while the locale data
        // decides whether it is displayed.
        expect(
          (zhPage?.data.git as { updatedTime?: number } | undefined)
            ?.updatedTime,
        ).toBeTypeOf('number')
        expect(
          (zhPage?.data.git as { contributors?: { name?: string }[] })
            ?.contributors,
        ).toStrictEqual([expect.objectContaining({ name: 'Test' })])
      } finally {
        rmSync(source, { force: true, recursive: true })
      }
    },
  )

  it('should keep the function values of the theme config', () => {
    const link = (page: { path: string }): string => page.path
    const pattern = (page: { path: string }): string =>
      `https://github.com/vuepress/ecosystem/edit/main/docs${page.path}`

    const themeData = resolveThemeData({
      editLink: { pattern },
      navbar: [
        { link, text: 'Guide' },
        { items: [{ link }], text: 'Group' },
      ],
    }) as unknown as {
      editLink: { pattern: (page: { path: string }) => string }
      navbar: [
        { link: (page: { path: string }) => string; text: string },
        {
          items: { link: (page: { path: string }) => string }[]
          text: string
        },
      ]
    }

    expect(themeData.editLink.pattern).toBe(pattern)
    expect(themeData.editLink.pattern({ path: '/guide/' })).toBe(
      'https://github.com/vuepress/ecosystem/edit/main/docs/guide/',
    )

    expect(themeData.navbar[0].link).toBe(link)
    expect(themeData.navbar[0].link({ path: '/guide/' })).toBe('/guide/')
    expect(themeData.navbar[0].text).toBe('Guide')

    expect(themeData.navbar[1].items[0].link).toBe(link)
    expect(themeData.navbar[1].text).toBe('Group')
  })

  it('should keep the function values of the theme config for locales', () => {
    const pattern = (page: { path: string }): string => `/zh${page.path}`

    const themeData = resolveThemeData({
      locales: { zh: { editLink: { pattern } } },
    }) as unknown as {
      locales: Record<
        string,
        { editLink: { pattern: (page: { path: string }) => string } }
      >
    }

    expect(themeData.locales['/zh/'].editLink.pattern).toBe(pattern)
    expect(
      themeData.locales['/zh/'].editLink.pattern({ path: '/guide/' }),
    ).toBe('/zh/guide/')
  })

  it('should inject the built-in texts of the languages of the site locales', async () => {
    const theme = createTheme()
    const app = await createTestApp({
      locales: {
        '/': { lang: 'en-US' },
        '/de/': { lang: 'de-DE' },
        '/zh/': { lang: 'zh-CN' },
        '/zh-tw/': { lang: 'zh-TW' },
      },
      theme,
    })

    expect(theme.define).toBeTypeOf('function')

    const define = await (
      theme.define as Exclude<
        NonNullable<ThemeObject['define']>,
        Record<string, unknown>
      >
    )(app, true)
    const texts = (
      define as { __THEME_I18NS__: Record<string, { pagerLabel: string }> }
    ).__THEME_I18NS__

    expect(Object.keys(texts)).toStrictEqual([
      'en-US',
      'de-DE',
      'zh-CN',
      'zh-TW',
    ])
    expect(texts['zh-CN'].pagerLabel).toBe('翻页导航')
    expect(texts['de-DE'].pagerLabel).toBe('Seitennavigation')
  })

  it('should use the language of the site for locales without a language', async () => {
    const theme = createTheme()
    const app = await createTestApp({
      lang: 'zh-CN',
      locales: { '/': { title: 'Site' } },
      theme,
    })

    const define = await (
      theme.define as Exclude<
        NonNullable<ThemeObject['define']>,
        Record<string, unknown>
      >
    )(app, true)
    const texts = (
      define as { __THEME_I18NS__: Record<string, { pagerLabel: string }> }
    ).__THEME_I18NS__

    expect(Object.keys(texts)).toStrictEqual(['zh-CN'])
    expect(texts['zh-CN'].pagerLabel).toBe('翻页导航')
  })

  it('should render hint containers through the markdown hint plugin', async () => {
    const app = await createTestApp({ theme: createTheme() })

    expect(app.markdown.render('::: tip\nHello\n:::', {})).toContain(
      '<div class="hint-container tip">\n<p class="hint-container-title">Tips</p>',
    )

    expect(
      app.markdown.render('::: tip Custom title\nHello\n:::', {}),
    ).toContain('<p class="hint-container-title">Custom title</p>')

    expect(app.markdown.render('::: details\nHello\n:::', {})).toContain(
      '<details class="hint-container details"><summary>Details</summary>',
    )

    expect(app.markdown.render('::: warning\nHello\n:::', {})).toContain(
      '<div class="hint-container warning">',
    )
  })

  it('should forward the container labels to the markdown hint plugin', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' }, '/zh/': { lang: 'zh-CN' } },
      theme: createTheme({
        tip: 'Custom Tip',
        warning: 'Be careful',
        locales: {
          root: { label: 'English' },
          zh: { label: '简体中文', tip: '提示' },
        },
      }),
    })

    expect(app.markdown.render('::: tip\nHello\n:::', {})).toContain(
      '<p class="hint-container-title">Custom Tip</p>',
    )

    expect(app.markdown.render('::: warning\nHello\n:::', {})).toContain(
      '<p class="hint-container-title">Be careful</p>',
    )

    expect(
      app.markdown.render('::: tip\nHello\n:::', {
        filePathRelative: 'zh/index.md',
      }),
    ).toContain('<p class="hint-container-title">提示</p>')
  })

  it('should register the layout and the 404 layout', () => {
    const layouts = clientConfig.layouts as Record<string, unknown>

    expect(Object.keys(layouts)).toStrictEqual(['Layout', 'NotFound'])
  })

  it('should keep the page type and layout untouched', async () => {
    const app = await createTestApp()
    const theme = createTheme()

    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'home.md'),
      frontmatter: { type: 'home' },
    })

    await theme.extendsPage?.(page, app)

    expect(page.data.frontmatter.type).toBe('home')
    expect(page.data.frontmatter.layout).toBeUndefined()

    const customPage = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'custom.md'),
      frontmatter: { layout: 'CommentPage', type: 'page' },
    })

    await theme.extendsPage?.(customPage, app)

    expect(customPage.data.frontmatter.layout).toBe('CommentPage')
    expect(customPage.data.frontmatter.type).toBe('page')
  })

  it('should extend the page with client data', async () => {
    const app = await createTestApp()
    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'guide/index.md'),
      frontmatter: { icon: 'lucide:book', title: 'Guide' },
    })

    await createTheme().extendsPage?.(page, app)

    expect(page.data.filePathRelative).toBe('guide/index.md')
    expect(page.routeMeta.title).toBe(page.title)
    expect(page.routeMeta.icon).toBe('lucide:book')
  })

  it('should resolve the frontmatter sidebar against the page directory', async () => {
    const app = await createTestApp({
      locales: { '/': { lang: 'en-US' }, '/zh/': { lang: 'zh-CN' } },
    })
    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'zh/guide/install.md'),
      frontmatter: {
        sidebar: ['', 'usage.md', '/absolute.md'],
      },
    })

    await createTheme().extendsPage?.(page, app)

    expect(page.data.frontmatter.sidebar).toStrictEqual([
      { link: '/zh/guide/' },
      { link: '/zh/guide/usage.md' },
      { link: '/absolute.md' },
    ])
  })

  it('should warn about and ignore a `structure` frontmatter sidebar', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)
    const app = await createTestApp()
    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'structure/string.md'),
      frontmatter: { sidebar: 'structure' },
    })

    await createTheme({ sidebar: ['/guide/'] }).extendsPage?.(page, app)

    // the unsupported value is ignored, so the page falls back to the theme
    // sidebar instead of rendering an empty one
    expect(page.data.frontmatter.sidebar).toBeUndefined()
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('only supported in the theme config'),
    )
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('frontmatter sidebar of this page is ignored'),
    )

    warn.mockRestore()
  })

  it('should warn about and ignore structure groups in a frontmatter sidebar', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)
    const app = await createTestApp()
    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'structure/group.md'),
      frontmatter: {
        sidebar: [{ text: 'API', items: 'structure' }],
      },
    })

    await createTheme().extendsPage?.(page, app)

    expect(page.data.frontmatter.sidebar).toBeUndefined()
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('only supported in the theme config'),
    )

    warn.mockRestore()
  })

  it('should warn about and ignore classic `children: structure` syntax', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)
    const app = await createTestApp()
    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'structure/classic.md'),
      frontmatter: {
        sidebar: [{ text: 'API', children: 'structure' }],
      },
    })

    await createTheme().extendsPage?.(page, app)

    expect(page.data.frontmatter.sidebar).toBeUndefined()
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('only supported in the theme config'),
    )

    warn.mockRestore()
  })

  it('should warn about and ignore a structure entry of a multi sidebar', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)
    const app = await createTestApp()
    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'structure/multi.md'),
      frontmatter: {
        sidebar: { '/guide/': 'structure' },
      },
    })

    await createTheme().extendsPage?.(page, app)

    expect(page.data.frontmatter.sidebar).toBeUndefined()
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('only supported in the theme config'),
    )

    warn.mockRestore()
  })

  it('should warn about and ignore a structure group of a multi sidebar', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)
    const app = await createTestApp()
    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'structure/multi-group.md'),
      frontmatter: {
        sidebar: { '/guide/': { items: 'structure', base: '/guide/' } },
      },
    })

    await createTheme().extendsPage?.(page, app)

    expect(page.data.frontmatter.sidebar).toBeUndefined()
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('only supported in the theme config'),
    )

    warn.mockRestore()
  })

  it('should warn about and ignore a nested structure group', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)
    const app = await createTestApp()
    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'structure/nested.md'),
      frontmatter: {
        sidebar: [
          {
            text: 'Guide',
            items: [{ text: 'API', children: 'structure' }],
          },
        ],
      },
    })

    await createTheme().extendsPage?.(page, app)

    expect(page.data.frontmatter.sidebar).toBeUndefined()
    expect(warn).toHaveBeenCalledWith(
      expect.stringContaining('only supported in the theme config'),
    )

    warn.mockRestore()
  })

  it('should not warn about a manual frontmatter sidebar', async () => {
    const warn = vi.spyOn(console, 'warn').mockReturnValue(undefined)
    const app = await createTestApp()
    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'structure/manual.md'),
      frontmatter: {
        sidebar: ['', '/absolute.md'],
      },
    })

    await createTheme().extendsPage?.(page, app)

    expect(page.data.frontmatter.sidebar).toStrictEqual([
      { link: '/structure/' },
      { link: '/absolute.md' },
    ])
    expect(warn).not.toHaveBeenCalled()

    warn.mockRestore()
  })

  it('should only save a string icon into the route meta', async () => {
    const app = await createTestApp()
    const page = await createTestPage(app, {
      filePath: path.join(app.dir.source(), 'guide/svg.md'),
      frontmatter: { icon: { svg: '<svg></svg>' }, title: 'SVG' },
    })

    await createTheme().extendsPage?.(page, app)

    expect(page.routeMeta.icon).toBeUndefined()
  })
})

describe(resolveTemplateAppearance, () => {
  it('should resolve the appearance of the build template', () => {
    expect(resolveTemplateAppearance(false)).toBe('force-light')
    expect(resolveTemplateAppearance('dark')).toBe('dark')
    expect(resolveTemplateAppearance('force-dark')).toBe('force-dark')
    expect(resolveTemplateAppearance('force-auto')).toBe('force-auto')
    expect(resolveTemplateAppearance(true)).toBe('auto')
    expect(resolveTemplateAppearance(undefined)).toBe('auto')
    expect(resolveTemplateAppearance({ initialValue: 'dark' })).toBe('dark')
    expect(resolveTemplateAppearance({ initialValue: 'light' })).toBe('light')
  })
})

describe('templateBuildRenderer', () => {
  const template =
    '<html lang="{{ lang }}" data-appearance="auto"><head><!--vuepress-ssr-head--></head><body><div id="app"><!--vuepress-ssr-content--></div><!--vuepress-ssr-scripts--></body></html>'

  const context = {
    content: '<main>content</main>',
    head: '<meta name="test" content="1" />',
    lang: 'en-US',
    prefetch: '',
    preload: '',
    scripts: '<script type="module" src="/app.js"></script>',
    styles: '',
    version: '2.0.0-rc.32',
  }

  it('should inject the fixed appearance and render the template outlets', () => {
    const theme = defaultTheme({ appearance: 'force-dark' })

    const html = theme.templateBuildRenderer!(template, context)

    expect(html).toContain('lang="en-US"')
    expect(html).toContain('data-appearance="force-dark"')
    expect(html).toContain(context.content)
    expect(html).toContain(context.head)
    expect(html).toContain(context.scripts)
  })

  it('should fall back to auto for the default appearance', () => {
    const html = defaultTheme().templateBuildRenderer!(template, context)

    expect(html).toContain('data-appearance="auto"')
  })

  it('should inject the appearance mapped from the classic color mode', () => {
    const theme = defaultTheme({ colorMode: 'light' } as never)

    const html = theme.templateBuildRenderer!(template, context)

    expect(html).toContain('data-appearance="light"')
  })
})

describe(getSidebar, () => {
  it('should disable the sidebar with `false`', () => {
    expect(getSidebar(false, '/guide/')).toStrictEqual([])
    expect(getSidebar(undefined, '/guide/')).toStrictEqual([])
  })

  it('should resolve string items and the deprecated classic theme keys', () => {
    const themeData = resolveThemeData({
      sidebar: [
        '/guide/',
        {
          text: 'Guide',
          prefix: '/guide/',
          children: ['/guide/install', { text: 'Usage', link: '/guide/usage' }],
        },
        {
          text: 'Collapsible',
          collapsible: true,
          expanded: true,
          children: ['/config/'],
        },
      ],
    })

    expect(themeData.sidebar).toStrictEqual([
      { link: '/guide/' },
      {
        text: 'Guide',
        base: '/guide/',
        items: [
          { link: '/guide/install' },
          { text: 'Usage', link: '/guide/usage' },
        ],
      },
      {
        text: 'Collapsible',
        collapsible: true,
        expanded: true,
        items: [{ link: '/config/' }],
      },
    ])
  })

  it('should not crash on the removed modes of the multi sidebar config', () => {
    const themeData = resolveThemeData({
      sidebar: {
        '/legacy/': 'heading',
        '/structure/': { items: 'structure', base: '/structure/' },
      } as never,
    })

    expect(themeData.sidebar).toStrictEqual({
      '/legacy/': [],
      '/structure/': { items: 'structure', base: '/structure/' },
    })
  })

  it('should support `false` in the multi sidebar config', () => {
    const themeData = resolveThemeData({
      sidebar: { '/guide/': ['/guide/a'], '/config/': false },
    })

    expect(themeData.sidebar).toStrictEqual({
      '/guide/': [{ link: '/guide/a' }],
      '/config/': false,
    })
  })
})

describe('navbar', () => {
  it('should normalize the classic theme syntax', () => {
    const themeData = resolveThemeData({
      navbar: [
        '/guide/',
        {
          text: 'Themes',
          prefix: '/themes/',
          children: [
            'default/',
            { text: 'Help', link: 'https://vuepress.vuejs.org/' },
          ],
        },
        { component: 'MyNavbarComponent' },
      ],
    })

    expect(themeData.navbar).toStrictEqual([
      { link: '/guide/' },
      {
        text: 'Themes',
        base: '/themes/',
        items: [
          { link: '/themes/default/' },
          { text: 'Help', link: 'https://vuepress.vuejs.org/' },
        ],
      },
      { component: 'MyNavbarComponent' },
    ])
  })

  it('should resolve the links of a locale config against its own scope', () => {
    const themeData = resolveThemeData({
      sidebar: ['guide/'],
      navbar: ['guide/'],
      locales: {
        root: { sidebar: ['guide/'], navbar: ['guide/'] },
        zh: { sidebar: ['guide/'], navbar: ['guide/'] },
      },
    })

    expect(themeData.sidebar).toStrictEqual([{ link: '/guide/' }])
    expect(themeData.navbar).toStrictEqual([{ link: '/guide/' }])
    expect(themeData.locales).toStrictEqual({
      '/': {
        sidebar: [{ link: '/guide/' }],
        navbar: [{ link: '/guide/' }],
      },
      '/zh/': {
        sidebar: [{ link: '/zh/guide/' }],
        navbar: [{ link: '/zh/guide/' }],
      },
    })
  })

  it('should keep `false` to hide the navbar', () => {
    expect(resolveThemeData({ navbar: false }).navbar).toBe(false)
  })
})

describe('markdown containers', () => {
  it('should render the v-pre and raw containers through the plugins', async () => {
    const app = await createTestApp({ theme: createTheme() })

    expect(app.markdown.render('::: raw\nHello\n:::', {})).toContain(
      '<div class="vp-raw">',
    )

    expect(app.markdown.render('::: v-pre\nHello\n:::', {})).toContain(
      '<div v-pre>',
    )
  })

  it('should not render the raw container when the markdown raw plugin is disabled', async () => {
    const app = await createTestApp({
      theme: createTheme({ markdownPlugins: { raw: false } }),
    })

    expect(app.markdown.render('::: raw\nHello\n:::', {})).toContain('::: raw')
  })

  it('should keep the v-pre container when the markdown raw plugin is disabled', async () => {
    const app = await createTestApp({
      theme: createTheme({ markdownPlugins: { raw: false } }),
    })

    expect(app.markdown.render('::: v-pre\nHello\n:::', {})).toContain(
      '<div v-pre>',
    )
  })

  it('should not render the v-pre container when the markdown extensions plugin is disabled', async () => {
    const app = await createTestApp({
      theme: createTheme({ markdownPlugins: { ext: false } }),
    })

    expect(app.markdown.render('::: v-pre\nHello\n:::', {})).toContain(
      '::: v-pre',
    )
  })

  it('should render code tabs through the markdown tab plugin', async () => {
    const app = await createTestApp({ theme: createTheme() })

    const html = app.markdown.render(
      '::: code-tabs\n@tab pnpm\n```bash\npnpm install\n```\n@tab npm\n```bash\nnpm install\n```\n:::',
      {},
    )

    expect(html).toContain('<VPCodeTabs')
    expect(html).toContain('>pnpm</template>')
    expect(html).toContain('>npm</template>')
  })
})
