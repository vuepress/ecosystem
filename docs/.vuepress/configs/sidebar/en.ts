import type { SidebarMulti } from '@vuepress/theme-default'

export const sidebarEn: SidebarMulti = {
  '/plugins/': [
    {
      text: 'Common Features',
      link: '/plugins/features/',
    },
    {
      text: 'Markdown',
      link: '/plugins/markdown/',
    },
    {
      text: 'Content Search',
      link: '/plugins/search/',
    },
    {
      text: 'Blogging',
      link: '/plugins/blog/',
    },
    {
      text: 'Analytics',
      link: '/plugins/analytics/',
    },
    {
      text: 'SEO',
      link: '/plugins/seo/',
    },
    {
      text: 'PWA',
      link: '/plugins/pwa/',
    },
    {
      text: 'Theme Development',
      link: '/plugins/development/',
    },
    {
      text: 'Tools',
      link: '/plugins/tools/',
    },
    {
      text: 'AI',
      link: '/plugins/ai/',
    },
  ],

  '/plugins/analytics/': [
    { link: '/plugins/analytics/baidu-analytics' },
    { link: '/plugins/analytics/clarity-analytics' },
    { link: '/plugins/analytics/google-analytics' },
    { link: '/plugins/analytics/umami-analytics' },
  ],

  '/plugins/blog/': [
    {
      text: 'Blog',
      link: '/plugins/blog/blog',
    },
    {
      text: 'Comment',
      link: '/plugins/blog/comment/',
      items: [
        { link: '/plugins/blog/comment/guide' },
        { link: '/plugins/blog/comment/giscus' },
        {
          text: 'Waline',
          link: '/plugins/blog/comment/waline/',
          items: [
            { link: '/plugins/blog/comment/waline/' },
            { link: '/plugins/blog/comment/waline/config' },
          ],
        },
        { link: '/plugins/blog/comment/artalk' },
        { link: '/plugins/blog/comment/twikoo' },
      ],
    },
    {
      text: 'Feed',
      link: '/plugins/blog/feed',
    },
  ],

  '/plugins/development/': [
    { link: '/plugins/development/active-header-links' },
    { link: '/plugins/development/git' },
    { link: '/plugins/development/palette' },
    { link: '/plugins/development/reading-time' },
    { link: '/plugins/development/rtl' },
    {
      text: 'Sass Palette',
      link: '/plugins/development/sass-palette',
    },
    { link: '/plugins/development/theme-data' },
    { link: '/plugins/development/toc' },
  ],

  '/plugins/features/': [
    { link: '/plugins/features/back-to-top' },
    { link: '/plugins/features/catalog' },
    { link: '/plugins/features/copy-code' },
    { link: '/plugins/features/copyright' },
    { link: '/plugins/features/icon' },
    { link: '/plugins/features/media' },
    { link: '/plugins/features/medium-zoom' },
    { link: '/plugins/features/notice' },
    { link: '/plugins/features/nprogress' },
    { link: '/plugins/features/photo-swipe' },
    { link: '/plugins/features/share' },
    { link: '/plugins/features/watermark' },
  ],

  '/plugins/markdown/': [
    { link: '/plugins/markdown/append-date' },
    {
      text: 'markdown-chart',
      link: '/plugins/markdown/markdown-chart/',
      items: [
        { link: '/plugins/markdown/markdown-chart/' },
        { link: '/plugins/markdown/markdown-chart/chartjs' },
        { link: '/plugins/markdown/markdown-chart/echarts' },
        { link: '/plugins/markdown/markdown-chart/flowchart' },
        { link: '/plugins/markdown/markdown-chart/markmap' },
        { link: '/plugins/markdown/markdown-chart/mermaid' },
        { link: '/plugins/markdown/markdown-chart/plantuml' },
      ],
    },
    { link: '/plugins/markdown/markdown-container' },
    { link: '/plugins/markdown/markdown-ext' },
    { link: '/plugins/markdown/markdown-field' },
    { link: '/plugins/markdown/markdown-file-tree' },
    { link: '/plugins/markdown/markdown-image' },
    { link: '/plugins/markdown/markdown-include' },
    { link: '/plugins/markdown/markdown-hint' },
    { link: '/plugins/markdown/markdown-math' },
    { link: '/plugins/markdown/markdown-preview' },
    { link: '/plugins/markdown/markdown-raw' },
    { link: '/plugins/markdown/markdown-stylize' },
    { link: '/plugins/markdown/markdown-tab' },
    { link: '/plugins/markdown/links-check' },
    { link: '/plugins/markdown/prismjs' },
    {
      text: 'revealjs',
      link: '/plugins/markdown/revealjs/',
      items: [
        { link: '/plugins/markdown/revealjs/' },
        { link: '/plugins/markdown/revealjs/demo' },
        { link: '/plugins/markdown/revealjs/themes' },
      ],
    },
    { link: '/plugins/markdown/shiki' },
  ],

  '/plugins/pwa/': [
    {
      text: 'PWA',
      link: '/plugins/pwa/pwa',
    },
    { link: '/plugins/pwa/remove-pwa' },
  ],

  '/plugins/tools/': [
    { link: '/plugins/tools/auto-frontmatter' },
    { link: '/plugins/tools/cache' },
    { link: '/plugins/tools/google-tag-manager' },
    { link: '/plugins/tools/redirect' },
    { link: '/plugins/tools/register-components' },
    { link: '/plugins/tools/replace-assets' },
  ],

  '/plugins/search/': [
    { link: '/plugins/search/guidelines' },
    { link: '/plugins/search/docsearch' },
    { link: '/plugins/search/meilisearch' },
    { link: '/plugins/search/search' },
    { link: '/plugins/search/slimsearch' },
    { link: '/plugins/search/orama' },
    { link: '/plugins/search/flexsearch' },
  ],

  '/plugins/seo/': [
    {
      text: 'SEO',
      link: '/plugins/seo/seo',
    },
    {
      text: 'Sitemap',
      link: '/plugins/seo/sitemap',
    },
  ],

  '/plugins/ai/': [{ link: '/plugins/ai/llms' }],

  '/themes/': [
    { link: '/themes/guidelines' },
    {
      text: 'Default Theme',
      link: '/themes/default/',
      items: [
        { link: '/themes/default/config' },
        { link: '/themes/default/frontmatter' },
        { link: '/themes/default/plugin' },
        { link: '/themes/default/locale' },
        { link: '/themes/default/components' },
        { link: '/themes/default/markdown' },
        { link: '/themes/default/styles' },
        { link: '/themes/default/extending' },
        { link: '/themes/default/migrating-from-classic' },
        { link: '/themes/default/differences' },
      ],
    },
    {
      text: 'Classic Theme',
      link: '/themes/classic/',
      items: [
        { link: '/themes/classic/config' },
        { link: '/themes/classic/plugin' },
        { link: '/themes/classic/locale' },
        { link: '/themes/classic/frontmatter' },
        { link: '/themes/classic/components' },
        { link: '/themes/classic/markdown' },
        { link: '/themes/classic/styles' },
        { link: '/themes/classic/extending' },
      ],
    },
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

  '/tools/': [
    {
      text: '@vuepress/helper',
      link: '/tools/helper/',
      items: [
        {
          text: 'Node',
          icon: 'nonicons:node-16',
          items: [
            { link: '/tools/helper/node/bundler' },
            { link: '/tools/helper/node/locales' },
            { link: '/tools/helper/node/page' },
            { link: '/tools/helper/node/package-manager' },
          ],
        },
        { link: '/tools/helper/client' },
        { link: '/tools/helper/shared' },
        { link: '/tools/helper/style' },
      ],
    },
    {
      text: '@vuepress/highlighter-helper',
      link: '/tools/highlighter-helper',
    },
    {
      text: '@vuepress/search-helper',
      link: '/tools/search-helper',
    },
    {
      text: '@vuepress/shiki-twoslash',
      link: '/tools/shiki-twoslash',
    },
    {
      text: '@vuepress/theme-helper',
      icon: 'hammer',
      link: '/tools/theme-helper',
    },
    {
      text: '@vuepress/test-utils',
      link: '/tools/test-utils',
    },
  ],
}
