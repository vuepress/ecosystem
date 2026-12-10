// oxlint-disable typescript/no-deprecated, vitest/no-hooks, no-console -- the deprecated
// options are asserted here, and oxc reports a false positive on `link`

import { resolveEditLinkUrl } from '@vuepress/theme-helper/shared'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { normalizeThemeConfig } from '../../src/node/normalizeThemeOptions.js'
import type { ThemeConfig } from '../../src/shared/index.js'

const normalize = (config: Record<string, unknown>): ThemeConfig =>
  normalizeThemeConfig(config)

const resolveClientEditLink = (
  editLink: ThemeConfig['editLink'],
  filePathRelative = 'guide/getting-started.md',
): string | null => {
  // mirrors the client composable: it only passes the pattern and the page
  // data to `resolveEditLinkUrl`, the repository options are not available
  if (!editLink || typeof editLink === 'boolean') return null

  return resolveEditLinkUrl({
    pattern: editLink.pattern,
    pageData: {
      path: '/guide/getting-started.html',
      title: 'Getting Started',
      lang: 'en-US',
      frontmatter: {},
      filePathRelative,
    },
    filePathRelative,
  })
}

describe(normalizeThemeConfig, () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  describe('appearance', () => {
    it('should map colorMode to appearance', () => {
      expect(normalize({ colorMode: 'auto' }).appearance).toBeUndefined()
      expect(normalize({ colorMode: 'dark' }).appearance).toBe('dark')
      expect(normalize({ colorMode: 'light' }).appearance).toStrictEqual({
        initialValue: 'light',
      })
    })

    it('should force the appearance when colorModeSwitch is disabled', () => {
      expect(
        normalize({ colorMode: 'auto', colorModeSwitch: false }).appearance,
      ).toBe('force-auto')
      expect(
        normalize({ colorMode: 'dark', colorModeSwitch: false }).appearance,
      ).toBe('force-dark')
      expect(
        normalize({ colorMode: 'light', colorModeSwitch: false }).appearance,
      ).toBe(false)
    })

    it('should keep an explicit appearance', () => {
      expect(
        normalize({ appearance: 'force-dark', colorMode: 'light' }).appearance,
      ).toBe('force-dark')
    })
  })

  describe('site-wide options', () => {
    it('should ignore the site-wide options of a locale config', () => {
      const config = normalize({
        appearance: 'dark',
        markdownPlugins: { hint: false },
        sidebarSorter: ['readme'],
        themePlugins: { externalLinkIcon: false },
        locales: {
          '/zh/': {
            appearance: false,
            colorMode: 'light',
            label: '简体中文',
            markdownPlugins: { hint: true },
            sidebarSorter: ['order'],
            themePlugins: { externalLinkIcon: true },
          },
        },
      })

      expect(config.locales?.['/zh/']).toStrictEqual({ label: '简体中文' })
      expect(console.warn).toHaveBeenCalledWith(
        expect.stringContaining("locales['/zh/'].appearance"),
      )
    })

    it('should keep the site-wide options of the root config', () => {
      const config = normalize({
        appearance: 'dark',
        sidebarSorter: ['readme'],
        themePlugins: { externalLinkIcon: false },
      })

      expect(config.appearance).toBe('dark')
      expect(config.sidebarSorter).toStrictEqual(['readme'])
      expect(config.themePlugins).toStrictEqual({ externalLinkIcon: false })
    })

    it('should warn about every site-wide option of a locale config', () => {
      normalize({
        locales: {
          '/fr/': {
            appearance: false,
            label: 'Français',
            markdownPlugins: { hint: false },
            sidebarSorter: ['readme'],
            themePlugins: { externalLinkIcon: false },
          },
        },
      })

      for (const option of [
        'appearance',
        'markdownPlugins',
        'sidebarSorter',
        'themePlugins',
      ]) {
        expect(console.warn).toHaveBeenCalledWith(
          expect.stringContaining(`locales['/fr/'].${option}`),
        )
      }
    })

    it('should not warn about the site-wide options of the root config', () => {
      normalize({
        appearance: 'dark',
        markdownPlugins: { hint: false },
        sidebarSorter: ['readme'],
        themePlugins: { externalLinkIcon: false },
      })

      const warnings = vi
        .mocked(console.warn)
        .mock.calls.map(([message]) => String(message))
        .filter((message) => message.includes('site-wide option'))

      expect(warnings).toStrictEqual([])
    })

    it('should report the deprecated colorMode of a locale config as a site-wide option', () => {
      normalize({
        locales: {
          '/de/': { colorMode: 'light', label: 'Deutsch' },
        },
      })

      expect(console.warn).toHaveBeenCalledWith(
        expect.stringContaining("locales['/de/'].colorMode"),
      )
    })

    it('should report the deprecated colorModeSwitch of a locale config as a site-wide option', () => {
      normalize({
        locales: {
          '/it/': { colorModeSwitch: false, label: 'Italiano' },
        },
      })

      expect(console.warn).toHaveBeenCalledWith(
        expect.stringContaining("locales['/it/'].colorModeSwitch"),
      )
    })

    it('should warn about each site-wide option only once', () => {
      normalize({
        locales: {
          '/ja/': { appearance: false, label: '日本語' },
        },
      })
      normalize({
        locales: {
          '/ja/': { appearance: true, label: '日本語' },
        },
      })

      expect(
        vi
          .mocked(console.warn)
          .mock.calls.filter(([message]) =>
            String(message).includes("locales['/ja/'].appearance"),
          ),
      ).toHaveLength(1)
    })
  })

  describe('logo', () => {
    it('should merge logoDark and logoAlt into logo', () => {
      expect(
        normalize({ logo: '/logo.svg', logoDark: '/logo-dark.svg' }).logo,
      ).toStrictEqual({ light: '/logo.svg', dark: '/logo-dark.svg' })
      expect(
        normalize({ logo: { src: '/logo.png' }, logoDark: '/logo-dark.png' })
          .logo,
      ).toStrictEqual({ light: '/logo.png', dark: '/logo-dark.png' })
      expect(normalize({ logoDark: '/logo-dark.svg' }).logo).toBe(
        '/logo-dark.svg',
      )
    })
  })

  describe('editLink', () => {
    it('should build the pattern from the repository options', () => {
      expect(
        normalize({
          editLink: true,
          editLinkText: 'Edit this page',
          repo: 'vuepress/ecosystem',
        }).editLink,
      ).toStrictEqual({
        pattern: 'https://github.com/vuepress/ecosystem/edit/main/:path',
        text: 'Edit this page',
      })

      expect(
        normalize({
          docsBranch: 'dev',
          docsDir: 'docs',
          docsRepo: 'https://gitlab.com/vuepress/ecosystem',
        }).editLink,
      ).toStrictEqual({
        pattern: 'https://gitlab.com/vuepress/ecosystem/-/edit/dev/docs/:path',
      })
    })

    it('should disable the edit link', () => {
      expect(
        normalize({ editLink: false, repo: 'vuepress/ecosystem' }).editLink,
      ).toBe(false)
    })

    it('should keep the edit link undefined without a repository', () => {
      expect(normalize({ editLink: true }).editLink).toBeUndefined()
    })

    it('should inherit the edit link pattern of the root config in a locale', () => {
      const config = normalize({
        editLink: {
          pattern: 'https://github.com/vuepress/ecosystem/edit/main/:path',
        },
        locales: {
          '/ja/': { editLinkText: 'GitHub で編集する' },
        },
      })

      expect(config.locales?.['/ja/']?.editLink).toStrictEqual({
        pattern: 'https://github.com/vuepress/ecosystem/edit/main/:path',
        text: 'GitHub で編集する',
      })
    })

    it('should expand the classic edit link pattern at build time', () => {
      const { editLink } = normalize({
        docsBranch: 'master',
        docsDir: 'docs',
        docsRepo: 'https://gitlab.com/owner/name',
        editLinkPattern: ':repo/-/edit/:branch/:path',
      })

      expect(editLink).toStrictEqual({
        pattern: 'https://gitlab.com/owner/name/-/edit/master/docs/:path',
      })
      expect(resolveClientEditLink(editLink)).toBe(
        'https://gitlab.com/owner/name/-/edit/master/docs/guide/getting-started.md',
      )
    })

    it('should fall back to the repo and the main branch when expanding the classic edit link pattern', () => {
      const { editLink } = normalize({
        docsDir: 'docs',
        editLinkPattern: ':repo/edit/:branch/:path',
        repo: 'vuepress/ecosystem',
      })

      expect(editLink).toStrictEqual({
        pattern: 'https://github.com/vuepress/ecosystem/edit/main/docs/:path',
      })
      expect(resolveClientEditLink(editLink, 'guide/getting-started.md')).toBe(
        'https://github.com/vuepress/ecosystem/edit/main/docs/guide/getting-started.md',
      )
    })

    it('should normalize the docs branch and directory when expanding the classic edit link pattern', () => {
      const pattern = ':repo/edit/:branch/:path'

      expect(
        normalize({
          docsBranch: '',
          docsDir: '/',
          editLinkPattern: pattern,
          repo: 'vuepress/ecosystem',
        }).editLink,
      ).toStrictEqual({
        pattern: 'https://github.com/vuepress/ecosystem/edit/main/:path',
      })
      expect(
        normalize({
          docsDir: 'docs/',
          editLinkPattern: pattern,
          repo: 'vuepress/ecosystem',
        }).editLink,
      ).toStrictEqual({
        pattern: 'https://github.com/vuepress/ecosystem/edit/main/docs/:path',
      })
      expect(
        normalize({
          docsDir: '/docs/',
          editLinkPattern: pattern,
          repo: 'vuepress/ecosystem',
        }).editLink,
      ).toStrictEqual({
        pattern: 'https://github.com/vuepress/ecosystem/edit/main/docs/:path',
      })
    })

    it('should expand the classic edit link pattern of a locale with the root repository options', () => {
      const normalized = normalize({
        editLinkPattern: ':repo/edit/:branch/:path',
        locales: {
          '/zh/': {
            docsDir: 'docs/zh',
            editLinkPattern: ':repo/edit/:branch/:path',
          },
        },
        repo: 'vuepress/ecosystem',
      })

      expect(normalized.locales?.['/zh/']?.editLink).toStrictEqual({
        pattern:
          'https://github.com/vuepress/ecosystem/edit/main/docs/zh/:path',
      })
    })

    it('should let the classic edit link options of a locale override the root ones', () => {
      const normalized = normalize({
        editLinkPattern: ':repo/edit/:branch/:path',
        locales: {
          '/zh/': {
            docsBranch: 'master',
            docsRepo: 'https://gitlab.com/owner/name',
            editLinkPattern: ':repo/edit/:branch/:path',
          },
        },
        repo: 'vuepress/ecosystem',
      })

      expect(normalized.locales?.['/zh/']?.editLink).toStrictEqual({
        pattern: 'https://gitlab.com/owner/name/edit/master/:path',
      })
    })

    it('should not inherit the root repository when a locale defines it as null', () => {
      const normalized = normalize({
        editLinkPattern: ':repo/edit/:branch/:path',
        locales: {
          '/zh/': { repo: null },
        },
        repo: 'vuepress/ecosystem',
      })

      // the locale overrides the root repository, so no default edit link is
      // generated with the repository of the root config
      expect(normalized.locales?.['/zh/']?.editLink).toBeUndefined()
    })

    it('should keep the classic edit link pattern without a repository', () => {
      expect(
        normalize({ editLinkPattern: ':repo/edit/:branch/:path' }).editLink,
      ).toStrictEqual({ pattern: ':repo/edit/:branch/:path' })
    })

    it('should keep the edit link pattern option untouched', () => {
      const pattern = 'https://example.com/:path'

      expect(
        normalize({
          docsBranch: 'dev',
          docsDir: 'docs',
          docsRepo: 'vuepress/docs',
          editLink: { pattern },
        }).editLink,
      ).toStrictEqual({ pattern })
      expect(
        resolveClientEditLink(normalize({ editLink: { pattern } }).editLink),
      ).toBe('https://example.com/guide/getting-started.md')
    })

    it('should keep a function edit link pattern untouched', () => {
      const pattern = (): string => 'https://example.com/fixed'

      expect(
        normalize({
          docsRepo: 'vuepress/docs',
          editLink: { pattern },
        }).editLink,
      ).toStrictEqual({ pattern })
    })

    it('should keep an explicit edit link', () => {
      expect(
        normalize({ editLink: { pattern: 'https://example.com/:path' } })
          .editLink,
      ).toStrictEqual({ pattern: 'https://example.com/:path' })
    })

    it('should apply the classic text to an explicit edit link', () => {
      expect(
        normalize({
          editLink: { pattern: 'https://example.com/:path' },
          editLinkText: 'Improve this page',
        }).editLink,
      ).toStrictEqual({
        pattern: 'https://example.com/:path',
        text: 'Improve this page',
      })
    })
  })

  describe('notFound', () => {
    it('should use the first classic not found message as the quote', () => {
      expect(
        normalize({
          backToHome: 'Back home',
          home: '/',
          notFound: ['Page not found', 'Not here'],
        }).notFound,
      ).toStrictEqual({
        link: '/',
        linkText: 'Back home',
        quote: 'Page not found',
      })
    })
  })

  describe('logoLink', () => {
    it('should use home as the logo link', () => {
      expect(normalize({ home: '/guide/' }).logoLink).toBe('/guide/')
      expect(normalize({ home: '/guide/', logoLink: '/home/' }).logoLink).toBe(
        '/home/',
      )
    })
  })

  describe('lastUpdated and docFooter', () => {
    it('should merge lastUpdatedText and prev/next', () => {
      const config = normalize({
        lastUpdatedText: 'Updated at',
        next: 'Next page',
        prev: 'Previous page',
      })

      expect(config.lastUpdated).toStrictEqual({ text: 'Updated at' })
      expect(config.docFooter).toStrictEqual({
        next: 'Next page',
        prev: 'Previous page',
      })
    })
  })

  describe('socialLinks', () => {
    it('should add a social link with the brand icon for the repository', () => {
      const { socialLinks } = normalize({
        repo: 'vuepress/ecosystem',
        repoLabel: 'GitHub repository',
      })

      expect(socialLinks).toHaveLength(1)

      const [socialLink] = socialLinks!

      expect(socialLink.link).toBe('https://github.com/vuepress/ecosystem')
      expect(socialLink.ariaLabel).toBe('GitHub repository')
      expect((socialLink.icon as { svg: string }).svg).toMatch(/^<svg/u)
    })

    it('should label the repository link with the repository type by default', () => {
      const [socialLink] = normalize({
        repo: 'vuepress/ecosystem',
      }).socialLinks!

      expect(socialLink.ariaLabel).toBe('GitHub')
    })

    it('should not duplicate an existing social link with a trailing slash', () => {
      const { socialLinks } = normalize({
        repo: 'vuepress/ecosystem',
        socialLinks: [
          { icon: 'github', link: 'https://github.com/vuepress/ecosystem/' },
        ],
      })

      expect(socialLinks).toHaveLength(1)
    })

    it('should not duplicate an existing social link', () => {
      const { socialLinks } = normalize({
        repo: 'vuepress/ecosystem',
        socialLinks: [
          { icon: 'github', link: 'https://github.com/vuepress/ecosystem' },
        ],
      })

      expect(socialLinks).toHaveLength(1)
    })

    it('should skip an unsupported repository', () => {
      expect(
        normalize({ repo: 'https://example.com/foo' }).socialLinks,
      ).toStrictEqual([])
    })
  })

  describe('markdownPlugins', () => {
    it('should move the classic markdown plugin options', () => {
      expect(
        normalize({
          themePlugins: {
            hint: { themes: ['tip'] },
            prismjs: false,
            tab: false,
          },
        }).markdownPlugins,
      ).toStrictEqual({ hint: { themes: ['tip'] }, tab: false })
    })

    it('should warn about the classic markdown plugin options', () => {
      normalize({ themePlugins: { markdownExt: { gfm: true } } })

      expect(console.warn).toHaveBeenCalledWith(
        expect.stringContaining('`themePlugins.markdownExt`'),
      )
    })

    it('should move the classic links check options', () => {
      expect(
        normalize({
          themePlugins: { linksCheck: { exclude: [/^#\//u] } },
        }).markdownPlugins,
      ).toStrictEqual({ linksCheck: { exclude: [/^#\//u] } })
      expect(console.warn).toHaveBeenCalledWith(
        expect.stringContaining('`themePlugins.linksCheck`'),
      )
    })

    it('should prefer the markdownPlugins option', () => {
      expect(
        normalize({
          markdownPlugins: { hint: false },
          themePlugins: { markdownHint: { themes: ['tip'] } },
        }).markdownPlugins,
      ).toStrictEqual({ hint: false })
    })
  })

  describe('labels', () => {
    it('should map the classic labels', () => {
      const config = normalize({
        navbarLabel: 'Navigation',
        selectLanguageAriaLabel: 'Choose language',
        toggleColorMode: 'Switch theme',
        toggleSidebar: 'Toggle sidebar',
      })

      expect(config.navMenuLabel).toBe('Navigation')
      expect(config.langMenuLabel).toBe('Choose language')
      expect(config.darkModeSwitchLabel).toBe('Switch theme')
      expect(config.sidebarMenuLabel).toBe('Toggle sidebar')
    })

    it('should not use the language menu label as the language name', () => {
      expect(
        (normalize({ selectLanguageText: 'Languages' }) as { label?: string })
          .label,
      ).toBeUndefined()
    })

    it('should map the locale language name', () => {
      const config = normalize({
        locales: {
          '/zh/': { selectLanguageName: '简体中文' } as never,
        },
      })

      const zhLocale = config.locales?.['/zh/'] as { label?: string }

      expect(zhLocale.label).toBe('简体中文')
    })
  })

  describe('warnings', () => {
    it('should warn about a deprecated option once', () => {
      normalize({ openInNewWindow: 'open in new window' })
      normalize({ openInNewWindow: 'open in new window' })

      const warnings = vi
        .mocked(console.warn)
        .mock.calls.filter(([message]) =>
          String(message).includes('openInNewWindow'),
        )

      expect(warnings).toHaveLength(1)
      expect(String(warnings[0][0])).toContain('Use `externalLinkIcon` instead')
    })
  })
})

describe('links', () => {
  beforeEach(() => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should resolve the sidebar links against the locale scope', () => {
    expect(
      normalizeThemeConfig(
        {
          sidebar: [
            'guide/',
            '',
            '/absolute.md',
            'https://example.com/',
            '#hash',
            '?query',
          ],
        },
        '/zh/',
      ).sidebar,
    ).toStrictEqual([
      { link: '/zh/guide/' },
      { link: '/zh/' },
      { link: '/absolute.md' },
      { link: 'https://example.com/' },
      { link: '#hash' },
      { link: '?query' },
    ])
  })

  it('should resolve the sidebar links against the matched key scope', () => {
    expect(
      normalizeThemeConfig({
        sidebar: {
          '/guide/': [
            '',
            'install.md',
            {
              text: 'API',
              base: 'api/',
              items: ['index.md', '/root.md'],
            },
          ],
        },
      }).sidebar,
    ).toStrictEqual({
      '/guide/': [
        { link: '/guide/' },
        { link: '/guide/install.md' },
        {
          text: 'API',
          base: 'api/',
          items: [{ link: '/guide/api/index.md' }, { link: '/root.md' }],
        },
      ],
    })
  })

  it('should resolve the nested sidebar group scopes', () => {
    expect(
      normalizeThemeConfig({
        sidebar: [
          {
            text: 'Guide',
            base: '/guide/',
            items: [
              {
                text: 'API',
                base: 'api/',
                items: ['reference.md', ''],
              },
            ],
          },
        ],
      }).sidebar,
    ).toStrictEqual([
      {
        text: 'Guide',
        base: '/guide/',
        items: [
          {
            text: 'API',
            base: 'api/',
            items: [
              { link: '/guide/api/reference.md' },
              { link: '/guide/api/' },
            ],
          },
        ],
      },
    ])
  })

  it('should apply the base of a group to the link of the group and its items', () => {
    expect(
      normalizeThemeConfig({
        sidebar: [
          {
            text: 'Comment',
            base: 'comment/',
            link: 'guide.md',
            items: ['index.md'],
          },
          {
            text: 'Guide',
            base: '/guide/',
            link: 'install.md',
            items: ['api.md'],
          },
          {
            text: 'Absolute',
            base: 'api/',
            link: '/root.md',
            items: ['/other.md', '#hash', ''],
          },
          {
            text: 'Nested',
            base: 'root/',
            link: 'index.md',
            items: [
              {
                text: 'Inner',
                base: 'inner/',
                link: 'guide.md',
                items: ['a.md'],
              },
            ],
          },
        ],
      }).sidebar,
    ).toStrictEqual([
      {
        text: 'Comment',
        base: 'comment/',
        link: '/comment/guide.md',
        items: [{ link: '/comment/index.md' }],
      },
      {
        text: 'Guide',
        base: '/guide/',
        link: '/guide/install.md',
        items: [{ link: '/guide/api.md' }],
      },
      {
        text: 'Absolute',
        base: 'api/',
        link: '/root.md',
        items: [{ link: '/other.md' }, { link: '#hash' }, { link: '/api/' }],
      },
      {
        text: 'Nested',
        base: 'root/',
        link: '/root/index.md',
        items: [
          {
            text: 'Inner',
            base: 'inner/',
            link: '/root/inner/guide.md',
            items: [{ link: '/root/inner/a.md' }],
          },
        ],
      },
    ])
  })

  it('should apply a relative base of a group to its link under a sidebar key', () => {
    expect(
      normalizeThemeConfig({
        sidebar: {
          '/guide/': [
            {
              text: 'API',
              base: 'api/',
              link: 'index.md',
              items: ['a.md'],
            },
          ],
        },
      }).sidebar,
    ).toStrictEqual({
      '/guide/': [
        {
          text: 'API',
          base: 'api/',
          link: '/guide/api/index.md',
          items: [{ link: '/guide/api/a.md' }],
        },
      ],
    })
  })

  it('should apply the deprecated prefix of a group to the link of the group', () => {
    expect(
      normalizeThemeConfig({
        sidebar: [
          {
            text: 'Guide',
            prefix: '/guide/',
            link: 'install.md',
            children: ['a.md'],
          },
        ],
      }).sidebar,
    ).toStrictEqual([
      {
        text: 'Guide',
        base: '/guide/',
        link: '/guide/install.md',
        items: [{ link: '/guide/a.md' }],
      },
    ])
  })

  it('should apply the base of a structure group to the link of the group', () => {
    expect(
      normalizeThemeConfig({
        sidebar: [
          {
            text: 'API',
            base: 'api/',
            link: 'index.md',
            items: 'structure',
          },
        ],
      }).sidebar,
    ).toStrictEqual([
      { text: 'API', base: 'api/', link: '/api/index.md', items: 'structure' },
    ])
  })

  it('should resolve the deprecated prefix of a sidebar group', () => {
    expect(
      normalizeThemeConfig({
        sidebar: [
          { text: 'Guide', prefix: '/guide/', children: ['install.md', ''] },
        ],
      }).sidebar,
    ).toStrictEqual([
      {
        text: 'Guide',
        base: '/guide/',
        items: [{ link: '/guide/install.md' }, { link: '/guide/' }],
      },
    ])
  })

  it('should keep the structure sidebar scope untouched', () => {
    expect(
      normalizeThemeConfig({
        sidebar: {
          '/guide/': { base: 'api/', items: 'structure' },
          '/config/': false,
        } as never,
      }).sidebar,
    ).toStrictEqual({
      '/guide/': { base: 'api/', items: 'structure' },
      '/config/': false,
    })
  })

  it('should resolve the navbar links against the locale scope', () => {
    expect(
      normalizeThemeConfig(
        {
          navbar: [
            'guide/',
            '',
            '/absolute.md',
            'https://example.com/',
            '#hash',
            '?query',
          ],
        },
        '/zh/',
      ).navbar,
    ).toStrictEqual([
      { link: '/zh/guide/' },
      { link: '/zh/' },
      { link: '/absolute.md' },
      { link: 'https://example.com/' },
      { link: '#hash' },
      { link: '?query' },
    ])
  })

  it('should resolve the nested navbar group scopes', () => {
    expect(
      normalizeThemeConfig({
        navbar: [
          {
            text: 'Plugins',
            prefix: '/plugins/',
            children: [
              {
                text: 'Features',
                prefix: 'features/',
                children: ['icon.md', ''],
              },
              { text: 'Help', link: 'help.md' },
            ],
          },
        ],
      }).navbar,
    ).toStrictEqual([
      {
        text: 'Plugins',
        base: '/plugins/',
        items: [
          {
            text: 'Features',
            base: 'features/',
            items: [
              { link: '/plugins/features/icon.md' },
              { link: '/plugins/features/' },
            ],
          },
          { text: 'Help', link: '/plugins/help.md' },
        ],
      },
    ])
  })
})
