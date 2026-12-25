import type { LiteralUnion } from '@vuepress/helper'
import type { Page } from 'vuepress'

import type { TemplateGetterOptions } from './types.js'

/**
 * Options for the LLM-friendly docs plugin
 *
 * 为 LLM 友好文档插件提供的选项
 */
export interface LlmsPluginOptions {
  /**
   * Domain to prepend to file links
   *
   * 添加到文件链接前的域名
   *
   * @example
   *   'https://example.com'
   */
  domain?: string

  /**
   * Whether to generate the `llms.txt` file with site TOC
   *
   * 是否生成包含站点目录的 `llms.txt` 文件
   *
   * @default true
   */
  llmsTxt?: boolean

  /**
   * Whether to generate the `llms-full.txt` file with all content
   *
   * 是否生成包含所有内容的 `llms-full.txt` 文件
   *
   * @default true
   */
  llmsFullTxt?: boolean

  /**
   * Whether to generate LLM-friendly text for each page
   *
   * 是否为每个页面生成 LLM 友好的文本
   *
   * @default true
   */
  llmsPageTxt?: boolean

  /**
   * Whether to strip HTML tags from Markdown files
   *
   * 是否从 Markdown 文件中剥离 HTML 标签
   *
   * @default true
   */
  stripHTML?: boolean

  /**
   * Locale to process, use `'all'` for all locales
   *
   * Defaults to root locale if not set
   *
   * 要处理的语言环境，使用 `'all'` 处理所有语言环境
   *
   * 如果未设置，将使用根语言环境
   *
   * @default '/'
   */
  locale?: LiteralUnion<'all'>

  /**
   * Page filter function
   *
   * 页面过滤函数
   *
   * @default () => true
   */
  filter?: (page: Page) => boolean

  /**
   * Transform the markdown content of a page before generating the files
   *
   * 页面 Markdown 转换函数
   *
   * 在生成文件之前转换页面的 Markdown 内容
   *
   * @default (markdown) => markdown
   * @param markdown - Original markdown content of the page / 页面的原始 Markdown 内容
   * @param page - Current page / 当前页面
   * @returns Transformed markdown / 转换后的 Markdown
   */
  transformMarkdown?: (markdown: string, page: Page) => string

  /**
   * Custom template for `llms.txt` file
   *
   * `llms.txt` 文件的自定义模板
   *
   * @default
   * ```md
   * # {title}
   *
   * {description}
   *
   * {alternateLinks}{details}
   *
   * ## Table of Contents
   *
   * {toc}
   * ```
   */
  llmsTxtTemplate?: string

  /**
   * Custom variables for
   * {@link LlmsPluginOptions.llmsTxtTemplate | `llmsTxtTemplate`}
   *
   * Each variable is either a getter function or a plain string. The built-in
   * `title`, `description`, `alternateLinks`, `details` and `toc` getters can
   * be replaced by providing a variable with the same name.
   *
   * {@link LlmsPluginOptions.llmsTxtTemplate | `llmsTxtTemplate`} 的自定义变量
   *
   * 每个变量可以是取值函数或普通字符串。提供同名变量即可替换内置的 `title`、
   * `description`、`alternateLinks`、`details` 和 `toc` 取值函数。
   *
   * @default {}
   */
  llmsTxtTemplateGetter?: TemplateGetterOptions
}
