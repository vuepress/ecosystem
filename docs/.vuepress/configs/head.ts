import type { HeadConfig } from 'vuepress/core'

import { base, isMirror } from './deployment.js'

/**
 * Resolve a file of the `public` directory against the deployment base.
 *
 * @param path - File path inside the `public` directory / `public` 目录内的文件路径
 * @returns The URL of the file / 文件的 URL
 */
const asset = (path: string): string => `${base}${path}`

export const head: HeadConfig[] = [
  [
    'link',
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '16x16',
      href: asset('images/icons/favicon-16x16.png'),
    },
  ],
  [
    'link',
    {
      rel: 'icon',
      type: 'image/png',
      sizes: '32x32',
      href: asset('images/icons/favicon-32x32.png'),
    },
  ],
  ['link', { rel: 'manifest', href: asset('manifest.webmanifest') }],
  ['meta', { name: 'application-name', content: 'VuePress' }],
  [
    'link',
    {
      rel: 'apple-touch-icon',
      href: asset('images/icons/apple-touch-icon.png'),
    },
  ],
  [
    'link',
    {
      rel: 'mask-icon',
      href: asset('images/icons/safari-pinned-tab.svg'),
      color: '#3eaf7c',
    },
  ],
  // the mirror copies the production site, so it must never be indexed
  ...(isMirror
    ? [['meta', { name: 'robots', content: 'noindex, nofollow' }] as HeadConfig]
    : []),
  ['meta', { name: 'theme-color', content: '#3eaf7c' }],
]
