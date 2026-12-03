import { useThemeLocaleData } from '@vuepress/plugin-theme-data/client'
import { computed } from 'vue'
import { useRouteLocale, useRoutePath } from 'vuepress/client'

import type { ThemeConfig } from '../../shared/index.js'
import {
  isActive,
  normalize,
  getFlatSideBarLinks,
  getSidebar,
  resolveSidebarData,
  uniqBy,
} from '../utils/index.js'
import { useThemePageFrontmatter } from './useThemePageData.js'

export const usePrevNext = () => {
  const theme = useThemeLocaleData<ThemeConfig>()
  const routePath = useRoutePath()
  const frontmatter = useThemePageFrontmatter()
  const routeLocale = useRouteLocale()

  return computed<{
    prev?: { text?: string; link?: string; target?: string; rel?: string }
    next?: { text?: string; link?: string; target?: string; rel?: string }
  }>(() => {
    const sidebar = resolveSidebarData(
      getSidebar(theme.value.sidebar, routePath.value, routeLocale.value),
    )
    const links = getFlatSideBarLinks(sidebar)
    // ignore inner-page links with hashes
    const candidates = uniqBy(links, (link) => normalize(link.link))
    const index = candidates.findIndex((link) => {
      return isActive(routePath.value, '', link.link, false, true)
    })
    const hidePrev =
      (theme.value.docFooter?.prev === false && !frontmatter.value.prev) ||
      frontmatter.value.prev === false
    const hideNext =
      (theme.value.docFooter?.next === false && !frontmatter.value.next) ||
      frontmatter.value.next === false

    return {
      prev: hidePrev
        ? undefined
        : {
            text:
              (typeof frontmatter.value.prev === 'string'
                ? frontmatter.value.prev
                : typeof frontmatter.value.prev === 'object'
                  ? frontmatter.value.prev.text
                  : undefined) ??
              candidates[index - 1]?.docFooterText ??
              candidates[index - 1]?.text,
            link:
              (typeof frontmatter.value.prev === 'object'
                ? frontmatter.value.prev.link
                : undefined) ?? candidates[index - 1]?.link,
            target:
              (typeof frontmatter.value.prev === 'object'
                ? frontmatter.value.prev.target
                : undefined) ?? candidates[index - 1]?.target,
            rel:
              (typeof frontmatter.value.prev === 'object'
                ? frontmatter.value.prev.rel
                : undefined) ?? candidates[index - 1]?.rel,
          },
      next: hideNext
        ? undefined
        : {
            text:
              (typeof frontmatter.value.next === 'string'
                ? frontmatter.value.next
                : typeof frontmatter.value.next === 'object'
                  ? frontmatter.value.next.text
                  : undefined) ??
              candidates[index + 1]?.docFooterText ??
              candidates[index + 1]?.text,
            link:
              (typeof frontmatter.value.next === 'object'
                ? frontmatter.value.next.link
                : undefined) ?? candidates[index + 1]?.link,
            target:
              (typeof frontmatter.value.next === 'object'
                ? frontmatter.value.next.target
                : undefined) ?? candidates[index + 1]?.target,
            rel:
              (typeof frontmatter.value.next === 'object'
                ? frontmatter.value.next.rel
                : undefined) ?? candidates[index + 1]?.rel,
          },
    }
  })
}
