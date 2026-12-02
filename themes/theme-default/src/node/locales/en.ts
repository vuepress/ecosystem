import type { DefaultLocaleInfo } from '@vuepress/helper'

import type { ThemeI18n } from '../../shared/locales.js'

export const enI18n: DefaultLocaleInfo<ThemeI18n> = [
  [
    ['en', 'en-US'],
    {
      darkModeSwitchLabel: 'Appearance',
      lightModeSwitchTitle: 'Switch to light theme',
      darkModeSwitchTitle: 'Switch to dark theme',
      sidebarMenuLabel: 'Menu',
      returnToTopLabel: 'Return to top',
      langMenuLabel: 'Change language',
      navMenuLabel: 'Main Navigation',
      sidebarNavLabel: 'Sidebar Navigation',
      pagerLabel: 'Pager',
      mobileMenuLabel: 'Menu',
      extraMenuLabel: 'More options',
      skipToContentLabel: 'Skip to content',
      editLinkText: 'Edit this page',
      lastUpdatedText: 'Last updated',
      contributorsText: 'Contributors',
      docFooterPrev: 'Previous page',
      docFooterNext: 'Next page',
      outlineLabel: 'On this page',
      notFoundTitle: 'PAGE NOT FOUND',
      notFoundQuote:
        "But if you don't change your direction, and if you keep looking, you may end up where you are heading.",
      notFoundLinkText: 'Take me home',
    },
  ],
]
