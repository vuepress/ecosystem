import {
  isLinkAbsolute,
  isLinkWithProtocol,
  normalizePath,
  removeLeadingSlash,
} from '@vuepress/helper'
import type { App, Page } from 'vuepress/core'

import type { RedirectPluginFrontmatter } from './types/index.js'
import { getRedirectScript } from './utils/redirectUrl.js'

export const handleRedirectTo = ({ frontmatter }: Page, app: App): void => {
  const { base } = app.siteData
  const { redirectTo } = frontmatter as RedirectPluginFrontmatter

  if (redirectTo) {
    const redirectUrl = isLinkWithProtocol(redirectTo)
      ? redirectTo
      : normalizePath(
          isLinkAbsolute(redirectTo)
            ? `${base}${removeLeadingSlash(redirectTo)}`
            : redirectTo,
        )

    ;(frontmatter.head ??= []).unshift([
      'script',
      {},
      getRedirectScript(redirectUrl),
    ])
  }
}
