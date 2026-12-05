import { useThemeLocaleData } from '@vuepress/plugin-theme-data/client'
import { computed } from 'vue'
import { useRoutePath } from 'vuepress/client'

import type { ThemeConfig } from '../../shared/index.js'
import {
  isActive,
  normalize,
  getFlatSideBarLinks,
  uniqBy,
} from '../utils/index.js'
import type { SidebarLink } from '../utils/index.js'
import { useLayout } from './useLayout.js'
import type { ThemePageLink, ThemePageLinkConfig } from './useThemePageData.js'
import { useThemePageFrontmatter } from './useThemePageData.js'

export const usePrevNext = () => {
  const theme = useThemeLocaleData<ThemeConfig>()
  const routePath = useRoutePath()
  const frontmatter = useThemePageFrontmatter()
  // the sidebar of the layout respects the frontmatter of the page, so the
  // pager keeps the same order as the sidebar that is rendered
  const { sidebar } = useLayout()

  return computed<{ prev?: ThemePageLink; next?: ThemePageLink }>(() => {
    const links = getFlatSideBarLinks(sidebar.value)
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

    const resolveLink = (
      pageLink: ThemePageLinkConfig | undefined,
      candidate: SidebarLink | undefined,
      hidden: boolean,
    ): ThemePageLink | undefined => {
      if (hidden) return undefined

      const text =
        (typeof pageLink === 'string'
          ? pageLink
          : typeof pageLink === 'object'
            ? pageLink.text
            : undefined) ??
        candidate?.docFooterText ??
        candidate?.text
      const link =
        (typeof pageLink === 'object' ? pageLink.link : undefined) ??
        candidate?.link

      // the pager is rendered only when both the text and the link exist, so
      // an empty entry is not returned at all
      if (!text || !link) return undefined

      return {
        text,
        link,
        target:
          (typeof pageLink === 'object' ? pageLink.target : undefined) ??
          candidate?.target,
        rel:
          (typeof pageLink === 'object' ? pageLink.rel : undefined) ??
          candidate?.rel,
      }
    }

    return {
      prev: resolveLink(
        frontmatter.value.prev,
        candidates[index - 1],
        hidePrev,
      ),
      next: resolveLink(
        frontmatter.value.next,
        candidates[index + 1],
        hideNext,
      ),
    }
  })
}
