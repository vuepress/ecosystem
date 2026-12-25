// oxlint-disable import/max-dependencies
import process from 'node:process'

import { rspackBundler } from '@vuepress/bundler-rspack'
import { viteBundler } from '@vuepress/bundler-vite'
import { webpackBundler } from '@vuepress/bundler-webpack'
import {
  addCreateDate,
  addTitleByFilename,
  autoFrontmatterPlugin,
} from '@vuepress/plugin-auto-frontmatter'
import type { AutoFrontmatterData } from '@vuepress/plugin-auto-frontmatter'
import { blogPlugin } from '@vuepress/plugin-blog'
import { catalogPlugin } from '@vuepress/plugin-catalog'
import { copyrightPlugin } from '@vuepress/plugin-copyright'
import { feedPlugin } from '@vuepress/plugin-feed'
import { flexsearchPlugin } from '@vuepress/plugin-flexsearch'
import { markdownFileTreePlugin } from '@vuepress/plugin-markdown-file-tree'
import { mediaPlugin } from '@vuepress/plugin-media'
import { noticePlugin } from '@vuepress/plugin-notice'
import { photoSwipePlugin } from '@vuepress/plugin-photo-swipe'
import { pwaPlugin } from '@vuepress/plugin-pwa'
import { redirectPlugin } from '@vuepress/plugin-redirect'
import { registerComponentsPlugin } from '@vuepress/plugin-register-components'
import { replaceAssetsPlugin } from '@vuepress/plugin-replace-assets'
import { sassPalettePlugin } from '@vuepress/plugin-sass-palette'
import { sharePlugin } from '@vuepress/plugin-share'
import { watermarkPlugin } from '@vuepress/plugin-watermark'
import { classicTheme } from '@vuepress/theme-classic'
import { defineUserConfig } from 'vuepress/cli'
import { path } from 'vuepress/utils'

const __dirname = import.meta.dirname

const E2E_BASE = (process.env.E2E_BASE ?? '/') as '/' | `/${string}/`
const E2E_BUNDLER = process.env.E2E_BUNDLER ?? 'vite'

export default defineUserConfig({
  base: E2E_BASE,

  dest: path.join(__dirname, 'dist', E2E_BASE),

  port: 9080,

  head: [
    ['meta', { name: 'foo', content: 'foo' }],
    ['meta', { name: 'bar', content: 'bar' }],
    ['meta', { name: 'baz', content: 'baz' }],
  ],

  locales: {
    '/': {
      lang: 'en-US',
      title: 'VuePress Ecosystem E2E',
      description: 'VuePress Ecosystem E2E Test Site',
    },
    '/zh/': {
      lang: 'zh-CN',
      title: 'VuePress 生态系统 E2e',
      description: 'VuePress 生态系统 E2E 测试站',
    },
  },

  bundler:
    E2E_BUNDLER === 'webpack'
      ? webpackBundler()
      : E2E_BUNDLER === 'rspack'
        ? rspackBundler()
        : viteBundler(),

  theme: classicTheme({
    hostname: 'https://ecosystem-e2e-test.com',
    logo: 'https://v2.vuepress.vuejs.org/images/hero.png',
    navbar: [
      '/',
      {
        text: 'Dropdown',
        children: [
          {
            text: 'item',
            link: '/navbar/',
          },
          {
            text: 'Nested',
            prefix: '/navbar/',
            children: [
              {
                text: 'Nested foo',
                link: '/navbar/foo.html',
              },
              'bar.md',
            ],
          },
        ],
      },
    ],

    sidebar: {
      '/sidebar/heading/': 'heading',
      '/sidebar/config/': [
        {
          text: 'Sidebar',
          link: '',
          children: [
            { text: 'sidebar 1', link: '1.html' },
            { text: 'sidebar 2', link: '2.html' },
          ],
        },
      ],
      '/': [],
    },

    locales: {
      '/zh/': {
        navbar: ['/zh/'],
        sidebar: false,
      },
    },

    themePlugins: {
      mediumZoom: false,
      sitemap: {
        devServer: true,
        devHostname: 'https://ecosystem-e2e-test.com',
        excludePaths: ['/sitemap/config-exclude.html', '/404.html'],
      },
    },
  }),

  shouldPrefetch: false,

  plugins: [
    autoFrontmatterPlugin([
      {
        filter: ['auto-frontmatter/**/*.md', '!*/no-generate.md'],
        handle: async (data, context): Promise<AutoFrontmatterData> => {
          addTitleByFilename(data, context)
          await addCreateDate(data, context)
          return data
        },
      },
    ]),
    blogPlugin({
      // Only files under posts are articles
      filter: ({ filePathRelative }) =>
        filePathRelative ? filePathRelative.startsWith('posts/') : false,

      // Getting article info
      getInfo: ({ frontmatter, title, data }) => ({
        title,
        author: frontmatter.author ?? '',
        date: frontmatter.date || null,
        category: frontmatter.category ?? [],
        tag: frontmatter.tag ?? [],
        excerpt:
          // Support manually set excerpt through frontmatter
          typeof frontmatter.excerpt === 'string'
            ? frontmatter.excerpt
            : data.excerpt || '',
      }),

      // Generate excerpt for all pages excerpt those users choose to disable
      excerptFilter: ({ frontmatter }) =>
        !frontmatter.home &&
        frontmatter.excerpt !== false &&
        typeof frontmatter.excerpt !== 'string',

      category: [
        {
          key: 'category',
          getter: (page): string[] =>
            (page.frontmatter.category as string[] | undefined) ?? [],
          layout: 'Category',
          itemLayout: 'Category',
          frontmatter: (): Record<string, unknown> => ({
            title: 'Categories',
            sidebar: false,
          }),
          itemFrontmatter: (name): Record<string, unknown> => ({
            title: `Category ${name}`,
            sidebar: false,
          }),
        },
        {
          key: 'tag',
          getter: (page): string[] =>
            (page.frontmatter.tag as string[] | undefined) ?? [],
          layout: 'Tag',
          itemLayout: 'Tag',
          frontmatter: (): Record<string, unknown> => ({
            title: 'Tags',
            sidebar: false,
          }),
          itemFrontmatter: (name): Record<string, unknown> => ({
            title: `Tag ${name}`,
            sidebar: false,
          }),
        },
      ],

      type: [
        {
          key: 'article',
          // Remove archive articles
          filter: (page): boolean => !page.frontmatter.archive,
          layout: 'Article',
          frontmatter: (): Record<string, unknown> => ({
            title: 'Articles',
            sidebar: false,
          }),
          // Sort pages with time and sticky
          sorter: (pageA, pageB): number => {
            if (pageA.frontmatter.sticky && pageB.frontmatter.sticky) {
              return (
                (pageB.frontmatter.sticky as number) -
                (pageA.frontmatter.sticky as number)
              )
            }

            if (pageA.frontmatter.sticky && !pageB.frontmatter.sticky) return -1

            if (!pageA.frontmatter.sticky && pageB.frontmatter.sticky) return 1

            if (!pageB.frontmatter.date) return 1
            if (!pageA.frontmatter.date) return -1

            return (
              new Date(pageB.frontmatter.date).getTime() -
              new Date(pageA.frontmatter.date).getTime()
            )
          },
        },
        {
          key: 'timeline',
          // Only article with date should be added to timeline
          filter: (page): boolean => page.frontmatter.date instanceof Date,
          // Sort pages with time
          sorter: (pageA, pageB): number =>
            new Date(pageB.frontmatter.date as Date).getTime() -
            new Date(pageA.frontmatter.date as Date).getTime(),
          layout: 'Timeline',
          frontmatter: (): Record<string, unknown> => ({
            title: 'Timeline',
            sidebar: false,
          }),
        },
      ],
      hotReload: true,
    }),
    catalogPlugin(),
    copyrightPlugin(),
    // The embed players need no packages, so they are tested offline
    mediaPlugin({
      artplayer: true,
      embeds: [
        'bilibili',
        'youtube',
        'vimeo',
        'twitch',
        'dailymotion',
        'tiktok',
        'spotify',
      ],
      videojs: true,
    }),
    feedPlugin({
      hostname: 'https://ecosystem-e2e-test.com',
      devServer: true,
      devHostname: 'https://example.com',
      atom: true,
      json: true,
      rss: true,
    }),
    flexsearchPlugin(),
    markdownFileTreePlugin({
      codeTree: true,
      fileTree: true,
    }),
    noticePlugin({
      config: [
        {
          path: '/notice/',
          title: 'Notice Title',
          content: 'Notice content',
          actions: [
            {
              text: 'Primary Action',
              link: 'https://example.com/',
              type: 'primary',
            },
            { text: 'Default Action' },
          ],
        },
        {
          match: /^\/notice\/fullscreen\.html$/u,
          title: 'Notice Title',
          content: 'Notice fullscreen content',
          actions: [
            {
              text: 'Primary Action',
              link: 'https://example.com/',
              type: 'primary',
            },
            { text: 'Default Action' },
          ],
          fullscreen: true,
        },
        {
          match: /^\/notice\/file\.html$/u,
          title: 'Notice Title',
          contentFile: path.resolve(__dirname, './notice.md'),
          actions: [
            {
              text: 'Primary Action',
              link: 'https://example.com/',
              type: 'primary',
            },
            { text: 'Default Action' },
          ],
        },
      ],
    }),
    photoSwipePlugin(),
    pwaPlugin({
      manifest: {
        icons: [
          {
            src: '/hero.png',
            sizes: '600x600',
            type: 'image/png',
          },
        ],
      },
    }),
    redirectPlugin({
      config: {
        '/redirect/config.html': '/redirect/final.html',
        '/redirect/config/': '/redirect/final.html',
      },
    }),
    registerComponentsPlugin({
      components: {
        GlobalComponent4: path.resolve(
          __dirname,
          './components/GlobalComponent4.vue',
        ),
        GlobalComponent5: path.resolve(
          __dirname,
          './components/GlobalComponent5.ts',
        ),
        GlobalComponent6: path.resolve(
          __dirname,
          './components/GlobalComponent6.js',
        ),
      },
      componentsDir: path.resolve(__dirname, 'global-components/'),
      componentsPatterns: ['**/*.vue', '**/*.ts', '**/*.js'],
    }),
    replaceAssetsPlugin({
      find: /^\/images\/replace-assets\/.*\.(?:png|jpg|svg|gif|webp)$/u,
      replacement: 'https://cdn.example.com',
    }),
    sassPalettePlugin({
      id: 'test',
      defaultConfig: path.resolve(__dirname, './styles/default-config.scss'),
      defaultPalette: path.resolve(__dirname, './styles/default-palette.scss'),
      generator: path.resolve(__dirname, './styles/generator.scss'),
    }),
    sharePlugin(),
    watermarkPlugin({
      enabled: (page) => page.path.startsWith('/watermark/'),

      watermarkOptions: {
        content: 'VuePress Watermark',
        width: 200,
        height: 200,
      },
    }),
  ],
})
