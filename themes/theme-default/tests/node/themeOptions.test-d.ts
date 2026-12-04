// oxlint-disable typescript/no-deprecated -- this spec asserts that the deprecated classic options are still accepted
import { expectTypeOf, it } from 'vitest'

import type { ThemeConfig, ThemeOptions } from '../../src/node/index.js'

/**
 * The deprecated options of the classic theme must be accepted by the
 * user-facing theme options, while the normalized theme config keeps them out.
 *
 * The object is a type-level regression test: it does not compile while the
 * classic options are declared as `never`.
 */
it('should accept the classic theme options', () => {
  const options = {
    hostname: 'https://example.com',
    colorMode: 'dark',
    colorModeSwitch: false,
    home: '/',
    navbarLabel: 'Navigation',
    pageNavbarLabel: 'On this page',
    logoDark: '/logo-dark.svg',
    logoAlt: 'VuePress',
    repo: 'vuepress/ecosystem',
    repoLabel: 'Repository',
    selectLanguageText: 'Languages',
    selectLanguageAriaLabel: 'Languages',
    selectLanguageName: 'English',
    sidebarDepth: 2,
    editLinkText: 'Edit this page',
    editLinkPattern: ':repo_edit/:path',
    docsRepo: 'vuepress/ecosystem',
    docsBranch: 'main',
    docsDir: 'docs',
    lastUpdatedText: 'Last updated',
    backToHome: 'Back to home',
    openInNewWindow: 'Open in new window',
    toggleColorMode: 'Toggle color mode',
    toggleSidebar: 'Toggle sidebar',
    prev: 'Previous',
    next: 'Next',
    themePlugins: {
      markdownExt: true,
      markdownHint: true,
      markdownRaw: true,
      markdownTab: true,
      linksCheck: true,
      hint: true,
      tab: true,
      prismjs: false,
      shiki: true,
    },
  } satisfies ThemeOptions

  expectTypeOf(options).toExtend<ThemeOptions>()
})

it('should keep the normalized theme config free of the classic options', () => {
  expectTypeOf<ThemeConfig['repo']>().toBeUndefined()
})
