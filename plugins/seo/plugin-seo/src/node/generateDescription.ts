import { getPageRawExcerpt, getText } from '@vuepress/helper'
import type { App } from 'vuepress/core'

import type { ExtendPage } from '../typings/index.js'

export const generateDescription = (
  app: App,
  page: ExtendPage,
  autoDescription = true,
): void => {
  // generate description
  if (!page.frontmatter.description && autoDescription) {
    const rawExcerpt = getPageRawExcerpt(page.content)

    const content = rawExcerpt
      ? (page.data.excerpt ?? page.contentRendered)
      : page.contentRendered

    // request one more character than the limit to know whether the text
    // is longer than it, as the returned text reaches the requested length
    const pageText = getText(content, app.siteData.base, {
      length: 181,
      singleLine: true,
    })

    if (pageText.length > 0) {
      page.frontmatter.description =
        pageText.length > 180 ? `${pageText.slice(0, 177)}...` : pageText
      page.data.autoDesc = true
    }
  }
}
