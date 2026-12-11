import type { GitData } from '@vuepress/plugin-git'
import type { Page } from 'vuepress/core'

import type { SEOPluginFrontmatter } from './frontmatter.js'

/**
 * Page data added by `@vuepress/plugin-seo`
 *
 * `@vuepress/plugin-seo` 添加的页面数据
 */
export interface SeoPluginPageData extends Record<string, unknown> {
  /**
   * Whether the description is generated automatically
   *
   * 描述是否由插件自动生成
   */
  autoDesc?: true

  /**
   * Excerpt of the page content
   *
   * 页面内容的摘要
   */
  excerpt?: string

  /**
   * Git information of the page
   *
   * 页面的 Git 信息
   */
  git?: GitData
}

/**
 * Page type extended by `@vuepress/plugin-seo`
 *
 * The page data and frontmatter provided by the plugin are merged into the
 * given types.
 *
 * `@vuepress/plugin-seo` 扩展的页面类型
 *
 * 插件提供的页面数据与 frontmatter 会合并进给定的类型。
 */
export type ExtendPage<
  ExtraPageData extends Record<string, unknown> = Record<string, unknown>,
  ExtraPageFrontmatter extends Record<string, unknown> = Record<
    string,
    unknown
  >,
  ExtraPageFields extends Record<string, unknown> = Record<string, unknown>,
> = Page<
  Omit<ExtraPageData, keyof SeoPluginPageData> & SeoPluginPageData,
  ExtraPageFrontmatter & SEOPluginFrontmatter,
  ExtraPageFields
>
