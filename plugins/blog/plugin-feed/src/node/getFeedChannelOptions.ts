import { isArray } from '@vuepress/helper'
import type { App } from 'vuepress/core'
import { isLinkHttp, isString } from 'vuepress/shared'

import type {
  FeedAuthor,
  FeedChannelOptions,
  FeedPluginOptions,
} from '../typings/index.js'
import { getUrl } from './utils/index.js'

// oxlint-disable-next-line complexity
export const getFeedChannelOptions = (
  app: App,
  options: FeedPluginOptions,
  localePath = '',
): FeedChannelOptions => {
  const { base, title, description, lang, locales } = app.siteData
  const {
    channel: { icon: channelIcon, image: channelImage, ...channel } = {},
    hostname,
    icon,
    image,
  } = options
  const channelAuthor: unknown = options.channel?.author
  const primaryAuthor = isArray(channelAuthor)
    ? channelAuthor[0]
    : channelAuthor
  const authorName = isString(primaryAuthor)
    ? primaryAuthor
    : (primaryAuthor as FeedAuthor | undefined)?.name

  const defaultChannelOption: FeedChannelOptions = {
    title: locales[localePath]?.title || title || locales['/']?.title || '',
    link: getUrl(hostname, base, localePath),
    description:
      locales[localePath]?.description ||
      description ||
      locales['/']?.description ||
      '',
    language: locales[localePath]?.lang || lang,
    copyright: authorName ? `Copyright by ${authorName}` : '',
    pubDate: new Date(),
    lastUpdated: new Date(),
    ...(icon
      ? { icon: isLinkHttp(icon) ? icon : getUrl(hostname, base, icon) }
      : {}),
    ...(image
      ? { image: isLinkHttp(image) ? image : getUrl(hostname, base, image) }
      : {}),
  }

  return {
    ...defaultChannelOption,
    ...channel,
    ...(channelIcon
      ? {
          icon: isLinkHttp(channelIcon)
            ? channelIcon
            : getUrl(hostname, base, channelIcon),
        }
      : {}),
    ...(channelImage
      ? {
          image: isLinkHttp(channelImage)
            ? channelImage
            : getUrl(hostname, base, channelImage),
        }
      : {}),
  }
}
