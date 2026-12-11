import { entries } from '@vuepress/helper'

import { DEFAULT_LLMS_DETAILS, DEFAULT_LLMS_TITLE } from './constants.js'
import type { TemplateGetter, TemplateGetterOptions } from './types.js'
import { generateResourceLink, generateTOCLink, logger } from './utils/index.js'

/**
 * Get the title of a locale
 *
 * The home page hero text is used first, then the site locale title, then the
 * home page title, and finally {@link DEFAULT_LLMS_TITLE}.
 *
 * 获取语言环境的标题
 *
 * 优先使用首页的 hero 文本，其次是站点语言环境标题，再次是首页标题，最后回退到 {@link DEFAULT_LLMS_TITLE}。
 *
 * @example
 *   const title = defaultTitleGetter(llmPages, state)
 *
 * @param pages - LLM pages of the locale / 语言环境的 LLM 页面
 * @param state - LLM generation state, which provides the site locale data /
 *   LLM 生成状态，提供站点语言环境数据
 * @returns Title of the locale / 语言环境的标题
 */
export const defaultTitleGetter: TemplateGetter = (pages, { siteLocale }) => {
  const homePage = pages.find((page) => page.path === page.pathLocale)

  return (
    // home page hero title
    (homePage?.frontmatter.heroText as string | undefined) ||
    // site locale title
    siteLocale.title ||
    // home page frontmatter title
    homePage?.title ||
    DEFAULT_LLMS_TITLE
  )
}

/**
 * Get the description of a locale
 *
 * The home page hero tagline is used first, then the site locale description,
 * then the home page `frontmatter.description` unless it is auto-generated. The
 * resolved description is prefixed with `> `, and an empty string is returned
 * when there is none.
 *
 * 获取语言环境的描述
 *
 * 优先使用首页的 hero 标语，其次是站点语言环境描述，再次是首页
 * `frontmatter.description`（自动生成的描述除外）。解析出的描述会加上 `> ` 前缀，没有描述时返回空字符串。
 *
 * @example
 *   const description = defaultDescriptionGetter(llmPages, state)
 *
 * @param pages - LLM pages of the locale / 语言环境的 LLM 页面
 * @param state - LLM generation state, which provides the site locale data /
 *   LLM 生成状态，提供站点语言环境数据
 * @returns Blockquote description of the locale, or an empty string /
 *   语言环境的引用块描述，或空字符串
 */
export const defaultDescriptionGetter: TemplateGetter = (
  pages,
  { siteLocale },
) => {
  const homePage = pages.find((page) => page.path === page.pathLocale)

  const description =
    // home page hero description
    (homePage?.frontmatter.tagline as string | undefined) ||
    // site locale description
    siteLocale.description ||
    (homePage?.data.autoDesc ? '' : homePage?.frontmatter.description)

  return description ? `> ${description}` : ''
}

/**
 * Get the details of a locale
 *
 * The `details` frontmatter of the home page is used first, and
 * {@link DEFAULT_LLMS_DETAILS} is used as the fallback.
 *
 * 获取语言环境的详情
 *
 * 优先使用首页 frontmatter 中的 `details`，并回退到 {@link DEFAULT_LLMS_DETAILS}。
 *
 * @example
 *   const details = defaultDetailsGetter(llmPages, state)
 *
 * @param pages - LLM pages of the locale / 语言环境的 LLM 页面
 * @returns Details of the locale / 语言环境的详情
 */
export const defaultDetailsGetter: TemplateGetter = (pages) => {
  const homePage = pages.find((page) => page.path === page.pathLocale)

  return (
    // home page details
    (homePage?.frontmatter.details as string | undefined) ||
    DEFAULT_LLMS_DETAILS
  )
}

/**
 * Get the links to the `llms.txt` files of the other locales
 *
 * The links are grouped under an `## Alternate Language Versions` heading. An
 * empty string is returned when the files are not generated for all locales or
 * the current locale is not the root one. Locales without a `lang` are reported
 * as an error and omitted.
 *
 * 获取其他语言环境 `llms.txt` 文件的链接
 *
 * 链接会放在 `## Alternate Language Versions` 标题下。当没有为所有语言环境生成
 * 文件，或当前语言环境不是根语言环境时返回空字符串。没有 `lang` 的语言环境会报错并被忽略。
 *
 * @example
 *   const alternateLinks = defaultAlternateLinksGetter(llmPages, state)
 *
 * @param _pages - LLM pages of the locale, which are not used / 语言环境的 LLM
 *   页面，此处未被使用
 * @param state - LLM generation state / LLM 生成状态
 * @returns Markdown block of the alternate language links, or an empty string /
 *   其他语言链接的 Markdown 块，或空字符串
 */
export const defaultAlternateLinksGetter: TemplateGetter = (_pages, state) => {
  const { allLocales, app, currentLocale } = state

  if (!allLocales || currentLocale !== '/') return ''

  const alternateLLMTxtLinks = entries(app.siteData.locales)
    .map(([localePath, { lang }]) => {
      if (localePath === '/') return null

      if (!lang) {
        logger.error(
          `No lang definition found for locale path: ${localePath}, it is omitted.`,
        )

        return null
      }

      return `- [${lang}](${generateResourceLink(`${localePath}llms.txt`, state)})`
    })
    .filter((item) => item != null)

  return alternateLLMTxtLinks.length > 0
    ? `\n\n## Alternate Language Versions\n\n${alternateLLMTxtLinks.join('\n')}\n\n`
    : ''
}

/**
 * Get the table of contents for the provided pages
 *
 * Each page becomes one Markdown list item linking to its generated file.
 *
 * 为给定的页面生成目录
 *
 * 每个页面会成为一个 Markdown 列表项，链接到其生成的文件。
 *
 * @example
 *   const toc = defaultTOCGetter(llmPages, state)
 *
 * @param pages - LLM pages of the locale / 语言环境的 LLM 页面
 * @param state - LLM generation state / LLM 生成状态
 * @returns Table of contents in Markdown / Markdown 格式的目录
 */
export const defaultTOCGetter: TemplateGetter = (pages, state): string =>
  pages.map((page) => generateTOCLink(page, state)).join('')

/**
 * Default getters of the built-in `llms.txt` template variables
 *
 * 内置 `llms.txt` 模板变量的默认取值函数
 */
export const defaultTemplateGetter: TemplateGetterOptions = {
  title: defaultTitleGetter,
  description: defaultDescriptionGetter,
  details: defaultDetailsGetter,
  alternateLinks: defaultAlternateLinksGetter,
  toc: defaultTOCGetter,
}
