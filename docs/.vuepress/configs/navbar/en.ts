import type { NavItem } from '@vuepress/theme-default'

export const navbarEn: NavItem[] = [
  {
    text: 'Themes',
    base: '/themes/',
    icon: 'palette',
    items: [
      { link: 'guidelines' },
      { link: 'default/' },
      {
        text: 'Hope Theme',
        icon: 'https://theme-hope-assets.vuejs.press/logo.svg',
        link: 'https://theme-hope.vuejs.press',
      },
      {
        text: 'Plume Theme',
        icon: 'https://theme-plume.vuejs.press/favicon.ico',
        link: 'https://theme-plume.vuejs.press',
      },
      {
        text: 'Reco Theme',
        icon: 'https://theme-reco.vuejs.press/favicon.ico',
        link: 'https://theme-reco.vuejs.press/en',
      },
    ],
  },
  {
    text: 'Plugins',
    base: '/plugins/',
    icon: 'unplug',
    items: [
      { link: 'features/' },
      { link: 'markdown/' },
      { link: 'search/' },
      { link: 'blog/' },
      { link: 'pwa/' },
      { link: 'analytics/' },
      { link: 'seo/' },
      { link: 'development/' },
      { link: 'tools/' },
      { link: 'ai/' },
    ],
  },
  {
    text: 'Tools',
    base: '/tools/',
    icon: 'hammer',
    items: [
      { link: 'helper/' },
      { text: '@vuepress/highlighter-helper', link: 'highlighter-helper' },
      { text: '@vuepress/search-helper', link: 'search-helper' },
      { text: '@vuepress/shiki-twoslash', link: 'shiki-twoslash' },
      { text: '@vuepress/theme-helper', link: 'theme-helper' },
      { text: '@vuepress/test-utils', link: 'test-utils' },
    ],
  },
]
