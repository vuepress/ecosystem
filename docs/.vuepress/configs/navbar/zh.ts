// oxlint-disable typescript/no-deprecated -- docs site uses the classic navbar syntax normalized by the default theme
import type { NavbarOptions } from '@vuepress/theme-default'

export const navbarZh: NavbarOptions = [
  {
    text: '主题',
    prefix: '/zh/themes/',
    icon: 'palette',
    children: [
      'guidelines',
      'default/',
      {
        text: 'Hope 主题',
        icon: 'https://theme-hope-assets.vuepress.dev/logo.svg',
        link: 'https://theme-hope.vuepress.dev/zh/',
      },
      {
        text: 'Plume 主题',
        icon: 'https://theme-plume.vuepress.dev/favicon.ico',
        link: 'https://theme-plume.vuepress.dev',
      },
      {
        text: 'Reco 主题',
        icon: 'https://theme-reco.vuepress.dev/favicon.ico',
        link: 'https://theme-reco.vuepress.dev',
      },
    ],
  },
  {
    text: '插件',
    icon: 'unplug',
    prefix: '/zh/plugins/',
    children: [
      'features/',
      'markdown/',
      'search/',
      'blog/',
      'pwa/',
      'analytics/',
      'seo/',
      'development/',
      'tools/',
      'ai/',
    ],
  },
  {
    text: '工具',
    icon: 'hammer',
    prefix: '/zh/tools/',
    children: [
      'helper/',
      { text: '@vuepress/highlighter-helper', link: 'highlighter-helper' },
      { text: '@vuepress/search-helper', link: 'search-helper' },
      { text: '@vuepress/shiki-twoslash', link: 'shiki-twoslash' },
      { text: '@vuepress/theme-helper', link: 'theme-helper' },
      { text: '@vuepress/test-utils', link: 'test-utils' },
    ],
  },
]
