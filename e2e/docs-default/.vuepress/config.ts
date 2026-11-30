// oxlint-disable typescript/no-deprecated -- the `link` key of the sidebar items is resolved to the deprecated `String.prototype.link`
import process from 'node:process'

import { rspackBundler } from '@vuepress/bundler-rspack'
import { viteBundler } from '@vuepress/bundler-vite'
import { webpackBundler } from '@vuepress/bundler-webpack'
import { defaultTheme } from '@vuepress/theme-default'
import { defineUserConfig } from 'vuepress/cli'
import { path } from 'vuepress/utils'

const __dirname = import.meta.dirname

const E2E_BASE = (process.env.E2E_BASE ?? '/') as '/' | `/${string}/`
const E2E_BUNDLER = process.env.E2E_BUNDLER ?? 'vite'

export default defineUserConfig({
  base: E2E_BASE,

  dest: path.join(__dirname, 'dist', E2E_BASE),

  port: 9081,

  locales: {
    '/': {
      lang: 'en-US',
      title: 'VuePress Default Theme E2E',
      description: 'VuePress default theme E2E test site',
    },
  },

  bundler:
    E2E_BUNDLER === 'webpack'
      ? webpackBundler()
      : E2E_BUNDLER === 'rspack'
        ? rspackBundler()
        : viteBundler(),

  theme: defaultTheme({
    logo: '/logo.svg',

    navbar: [
      { text: 'Home', link: '/' },
      { text: 'Guide', link: '/guide/' },
      {
        text: 'Resources',
        items: [
          { text: 'Code Blocks', link: '/guide/code.html' },
          {
            text: 'More',
            items: [
              {
                text: 'Nested Page',
                link: '/guide/advanced/nested.html',
              },
            ],
          },
        ],
      },
    ],

    sidebar: {
      '/guide/': [
        {
          text: 'Guide',
          link: '/guide/',
          items: [
            {
              text: 'Getting Started',
              link: '/guide/getting-started.html',
            },
            {
              text: 'Code Blocks',
              link: '/guide/code.html',
            },
            {
              text: 'Advanced',
              link: '/guide/advanced/',
              collapsible: true,
              items: [
                {
                  text: 'Nested Page',
                  link: '/guide/advanced/nested.html',
                },
              ],
            },
          ],
        },
      ],
    },

    footer: {
      message: 'Footer Content',
    },

    // the fixtures are not committed content, so do not depend on their git
    // history for the last updated time and the contributors
    themePlugins: {
      git: false,
      // no fixture page renders an icon, and the iconify runtime is loaded
      // from a third-party CDN by default, which would make the e2e tests
      // depend on the network. Browsing an icon set needs the offline mode,
      // which resolves the sets from the location of the plugin, so it does
      // not see the dependencies of this workspace fixture.
      icon: false,
    },
  }),
})
