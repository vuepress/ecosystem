import type { SidebarMulti } from '@vuepress/theme-default'

export const sidebarZh: SidebarMulti = {
  '/zh/plugins/': [
    {
      text: '常用功能',
      link: '/zh/plugins/features/',
    },
    {
      text: 'Markdown',
      link: '/zh/plugins/markdown/',
    },
    {
      text: '搜索',
      link: '/zh/plugins/search/',
    },
    {
      text: '博客',
      link: '/zh/plugins/blog/',
    },
    {
      text: '分析统计',
      link: '/zh/plugins/analytics/',
    },
    {
      text: '搜索引擎优化',
      link: '/zh/plugins/seo/',
    },
    {
      text: '渐进式应用',
      link: '/zh/plugins/pwa/',
    },
    {
      text: '主题开发',
      link: '/zh/plugins/development/',
    },
    {
      text: '工具',
      link: '/zh/plugins/tools/',
    },
    {
      text: 'AI',
      link: '/zh/plugins/ai/',
    },
  ],

  '/zh/plugins/analytics/': [
    { link: '/zh/plugins/analytics/baidu-analytics' },
    { link: '/zh/plugins/analytics/clarity-analytics' },
    { link: '/zh/plugins/analytics/google-analytics' },
    { link: '/zh/plugins/analytics/umami-analytics' },
  ],

  '/zh/plugins/blog/': [
    {
      text: '博客',
      link: '/zh/plugins/blog/blog',
    },
    {
      text: '评论',
      link: '/zh/plugins/blog/comment/',
      items: [
        { link: '/zh/plugins/blog/comment/guide' },
        { link: '/zh/plugins/blog/comment/giscus' },
        {
          text: 'Waline',
          link: '/zh/plugins/blog/comment/waline/',
          items: [
            { link: '/zh/plugins/blog/comment/waline/' },
            { link: '/zh/plugins/blog/comment/waline/config' },
          ],
        },
        { link: '/zh/plugins/blog/comment/artalk' },
        { link: '/zh/plugins/blog/comment/twikoo' },
      ],
    },
    {
      text: 'Feed',
      link: '/zh/plugins/blog/feed',
    },
  ],

  '/zh/plugins/development/': [
    { link: '/zh/plugins/development/active-header-links' },
    { link: '/zh/plugins/development/git' },
    { link: '/zh/plugins/development/palette' },
    { link: '/zh/plugins/development/reading-time' },
    { link: '/zh/plugins/development/rtl' },
    {
      text: 'Sass Palette',
      link: '/zh/plugins/development/sass-palette',
    },
    { link: '/zh/plugins/development/theme-data' },
    { link: '/zh/plugins/development/toc' },
  ],

  '/zh/plugins/features/': [
    { link: '/zh/plugins/features/back-to-top' },
    { link: '/zh/plugins/features/catalog' },
    { link: '/zh/plugins/features/copy-code' },
    { link: '/zh/plugins/features/copyright' },
    { link: '/zh/plugins/features/icon' },
    { link: '/zh/plugins/features/media' },
    { link: '/zh/plugins/features/medium-zoom' },
    { link: '/zh/plugins/features/notice' },
    { link: '/zh/plugins/features/nprogress' },
    { link: '/zh/plugins/features/photo-swipe' },
    { link: '/zh/plugins/features/share' },
    { link: '/zh/plugins/features/watermark' },
  ],

  '/zh/plugins/markdown/': [
    { link: '/zh/plugins/markdown/append-date' },
    {
      text: 'markdown-chart',
      link: '/zh/plugins/markdown/markdown-chart/',
      items: [
        { link: '/zh/plugins/markdown/markdown-chart/' },
        { link: '/zh/plugins/markdown/markdown-chart/chartjs' },
        { link: '/zh/plugins/markdown/markdown-chart/echarts' },
        { link: '/zh/plugins/markdown/markdown-chart/flowchart' },
        { link: '/zh/plugins/markdown/markdown-chart/markmap' },
        { link: '/zh/plugins/markdown/markdown-chart/mermaid' },
        { link: '/zh/plugins/markdown/markdown-chart/plantuml' },
      ],
    },
    { link: '/zh/plugins/markdown/markdown-container' },
    { link: '/zh/plugins/markdown/markdown-ext' },
    { link: '/zh/plugins/markdown/markdown-field' },
    { link: '/zh/plugins/markdown/markdown-file-tree' },
    { link: '/zh/plugins/markdown/markdown-image' },
    { link: '/zh/plugins/markdown/markdown-include' },
    { link: '/zh/plugins/markdown/markdown-hint' },
    { link: '/zh/plugins/markdown/markdown-math' },
    { link: '/zh/plugins/markdown/markdown-preview' },
    { link: '/zh/plugins/markdown/markdown-raw' },
    { link: '/zh/plugins/markdown/markdown-stylize' },
    { link: '/zh/plugins/markdown/markdown-tab' },
    { link: '/zh/plugins/markdown/links-check' },
    { link: '/zh/plugins/markdown/prismjs' },
    {
      text: 'revealjs',
      link: '/zh/plugins/markdown/revealjs/',
      items: [
        { link: '/zh/plugins/markdown/revealjs/' },
        { link: '/zh/plugins/markdown/revealjs/demo' },
        { link: '/zh/plugins/markdown/revealjs/themes' },
      ],
    },
    { link: '/zh/plugins/markdown/shiki' },
  ],

  '/zh/plugins/pwa/': [
    {
      text: 'PWA',
      link: '/zh/plugins/pwa/pwa',
    },
    { link: '/zh/plugins/pwa/remove-pwa' },
  ],

  '/zh/plugins/tools/': [
    { link: '/zh/plugins/tools/auto-frontmatter' },
    { link: '/zh/plugins/tools/cache' },
    { link: '/zh/plugins/tools/google-tag-manager' },
    { link: '/zh/plugins/tools/redirect' },
    { link: '/zh/plugins/tools/register-components' },
    { link: '/zh/plugins/tools/replace-assets' },
  ],

  '/zh/plugins/search/': [
    { link: '/zh/plugins/search/guidelines' },
    { link: '/zh/plugins/search/docsearch' },
    { link: '/zh/plugins/search/meilisearch' },
    { link: '/zh/plugins/search/search' },
    { link: '/zh/plugins/search/slimsearch' },
    { link: '/zh/plugins/search/orama' },
    { link: '/zh/plugins/search/flexsearch' },
  ],

  '/zh/plugins/seo/': [
    {
      text: '搜索引擎增强',
      link: '/zh/plugins/seo/seo',
    },
    {
      text: '站点地图',
      link: '/zh/plugins/seo/sitemap',
    },
  ],

  '/zh/plugins/ai/': [{ link: '/zh/plugins/ai/llms' }],

  '/zh/themes/': [
    { link: '/zh/themes/guidelines' },
    {
      text: '默认主题',
      link: '/zh/themes/default/',
      items: [
        { link: '/zh/themes/default/config' },
        { link: '/zh/themes/default/frontmatter' },
        { link: '/zh/themes/default/plugin' },
        { link: '/zh/themes/default/locale' },
        { link: '/zh/themes/default/components' },
        { link: '/zh/themes/default/markdown' },
        { link: '/zh/themes/default/styles' },
        { link: '/zh/themes/default/extending' },
        { link: '/zh/themes/default/migrating-from-classic' },
        { link: '/zh/themes/default/differences' },
      ],
    },
    {
      text: '经典主题',
      link: '/zh/themes/classic/',
      items: [
        { link: '/zh/themes/classic/config' },
        { link: '/zh/themes/classic/plugin' },
        { link: '/zh/themes/classic/locale' },
        { link: '/zh/themes/classic/frontmatter' },
        { link: '/zh/themes/classic/components' },
        { link: '/zh/themes/classic/markdown' },
        { link: '/zh/themes/classic/styles' },
        { link: '/zh/themes/classic/extending' },
      ],
    },
    {
      text: 'Hope 主题',
      icon: 'https://theme-hope-assets.vuejs.press/logo.svg',
      link: 'https://theme-hope.vuejs.press/zh/',
    },
    {
      text: 'Plume 主题',
      icon: 'https://theme-plume.vuejs.press/favicon.ico',
      link: 'https://theme-plume.vuejs.press',
    },
    {
      text: 'Reco 主题',
      icon: 'https://theme-reco.vuejs.press/favicon.ico',
      link: 'https://theme-reco.vuejs.press',
    },
  ],

  '/zh/tools/': [
    {
      text: '@vuepress/helper',
      link: '/zh/tools/helper/',
      items: [
        {
          text: 'Node',
          icon: 'nonicons:node-16',
          items: [
            { link: '/zh/tools/helper/node/bundler' },
            { link: '/zh/tools/helper/node/locales' },
            { link: '/zh/tools/helper/node/page' },
            { link: '/zh/tools/helper/node/package-manager' },
          ],
        },
        { link: '/zh/tools/helper/client' },
        { link: '/zh/tools/helper/shared' },
        { link: '/zh/tools/helper/style' },
      ],
    },
    {
      text: '@vuepress/highlighter-helper',
      link: '/zh/tools/highlighter-helper',
    },
    {
      text: '@vuepress/search-helper',
      link: '/zh/tools/search-helper',
    },
    {
      text: '@vuepress/shiki-twoslash',
      link: '/zh/tools/shiki-twoslash',
    },
    {
      text: '@vuepress/theme-helper',
      icon: 'hammer',
      link: '/zh/tools/theme-helper',
    },
    {
      text: '@vuepress/test-utils',
      link: '/zh/tools/test-utils',
    },
  ],
}
