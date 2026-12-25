import { entries, isString } from '@vuepress/helper'
import type { App, Page } from 'vuepress/core'

export interface AlternatePath {
  path: string
  lang: string
}

export const getAlternatePaths = (
  { lang, path, pathLocale }: Page,
  { siteData }: App,
  pagePaths: Set<string>,
): AlternatePath[] =>
  entries(siteData.locales)
    .map(([localePath, { lang: siteLang }]) => ({
      path: `${localePath}${path.replace(pathLocale, '')}`,
      lang: siteLang,
    }))
    .filter(
      (item): item is AlternatePath =>
        isString(item.lang) && item.lang !== lang && pagePaths.has(item.path),
    )
