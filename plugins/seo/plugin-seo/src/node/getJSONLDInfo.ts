import { getDate } from '@vuepress/helper'
import type { App } from 'vuepress/core'

import type {
  ArticleSchema,
  BlogPostingSchema,
  ExtendPage,
  WebPageSchema,
} from '../typings/index.js'
import type { SeoPluginOptions } from './options.js'
import { getSEOAuthor } from './utils/index.js'

export const getJSONLDInfo = (
  page: ExtendPage,
  app: App,
  {
    isArticle,
    author: globalAuthor,
    fallBackImage,
    cover,
    images,
  }: {
    isArticle: Exclude<SeoPluginOptions['isArticle'], undefined>
    author?: SeoPluginOptions['author']
    fallBackImage: Exclude<SeoPluginOptions['fallBackImage'], undefined>
    cover: string | null
    images: string[]
  },
): ArticleSchema | BlogPostingSchema | WebPageSchema => {
  const {
    title,
    frontmatter: { author: pageAuthor, description, time, date = time },
    data: { git = {} },
  } = page

  const author = getSEOAuthor(pageAuthor || globalAuthor)
  const datePublished = getDate(date)?.toISOString()
  const dateModified = git.updatedTime
    ? new Date(git.updatedTime).toISOString()
    : null
  const jsonLDImages = images.length
    ? images
    : [cover || fallBackImage].filter((image): image is string =>
        Boolean(image),
      )

  return isArticle(page)
    ? {
        '@context': 'https://schema.org',
        '@type': 'Article',
        'headline': title,
        ...(jsonLDImages.length ? { image: jsonLDImages } : {}),
        datePublished,
        dateModified,
        'author': author.map((item) =>
          Object.assign({ '@type': `Person` }, item),
        ),
      }
    : {
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        'name': title,
        ...(description ? { description } : {}),
      }
}
