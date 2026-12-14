import type { GitData } from '@vuepress/plugin-git'
import type { Page } from 'vuepress'

import type { FeedPluginFrontmatter } from './frontmatter.js'

/**
 * Page type accepted by the feed plugin, carrying its own feed frontmatter
 *
 * Feed 插件接受的页面类型，带有其 Feed frontmatter
 */
export type FeedPage = Page<
  Record<string, unknown> & { excerpt?: string; git?: GitData },
  FeedPluginFrontmatter
>
