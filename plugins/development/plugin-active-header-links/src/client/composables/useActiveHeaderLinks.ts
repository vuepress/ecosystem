import { tryDecodeURIComponent } from '@vuepress/helper/shared'
import { useDebounceFn, useEventListener } from '@vueuse/core'
import { useRouter, withoutScrollRestoration } from 'vuepress/client'

/**
 * Options for `useActiveHeaderLinks`
 *
 * `useActiveHeaderLinks` 的选项
 */
export interface UseActiveHeaderLinksOptions {
  /**
   * Selector of the header link
   *
   * 标题链接的选择器
   */
  headerLinkSelector: string

  /**
   * Selector of the header anchor
   *
   * 标题锚点的选择器
   */
  headerAnchorSelector: string

  /**
   * Debounce delay of the scroll event listener in milliseconds
   *
   * 滚动事件监听器的防抖延迟，单位为毫秒
   */
  delay: number

  /**
   * Offset in pixels used to determine whether a header anchor is active
   *
   * 判定标题锚点是否为激活状态时使用的偏移量，单位为像素
   *
   * @default 5
   */
  offset?: number
}

let warnedDeprecatedScrollBehavior = false

/**
 * Warn once when the router still uses the deprecated `scrollBehavior` option
 *
 * @param scrollBehavior - The deprecated `scrollBehavior` option / 已废弃的
 *   `scrollBehavior` 选项
 */
const warnDeprecatedScrollBehavior = (scrollBehavior: unknown): void => {
  if (!__VUEPRESS_DEV__ || warnedDeprecatedScrollBehavior || !scrollBehavior)
    return

  warnedDeprecatedScrollBehavior = true
  // oxlint-disable-next-line no-console
  console.warn(
    '[plugin-active-header-links] The `scrollBehavior` router option is deprecated by Vue Router and may conflict with active header links. ' +
      'Remove it and migrate to `ScrollRestoration`. See https://router.vuejs.org/guide/advanced/scroll-behavior.html',
  )
}

/**
 * Track the page scroll position and update the route hash to the active header
 * anchor
 *
 * 监听页面滚动位置，并将路由哈希更新为当前激活的标题锚点
 *
 * @example
 *   import { useActiveHeaderLinks } from '@vuepress/plugin-active-header-links/client'
 *
 *   useActiveHeaderLinks({
 *     headerLinkSelector: 'a.vp-sidebar-item',
 *     headerAnchorSelector: '.header-anchor',
 *     delay: 200,
 *   })
 *
 * @param options - Options for the composable / 组合式函数的选项
 */
export const useActiveHeaderLinks = ({
  headerLinkSelector,
  headerAnchorSelector,
  delay,
  offset = 5,
}: UseActiveHeaderLinksOptions): void => {
  if (__VUEPRESS_SSR__) return

  const router = useRouter()

  // oxlint-disable-next-line typescript/no-deprecated
  warnDeprecatedScrollBehavior(router.options.scrollBehavior)

  let isUpdating = false
  let needsUpdate = false
  // assigned after `updateHash`, which references it
  // oxlint-disable-next-line prefer-const
  let setActiveRouteHash: () => void

  const updateHash = async (hash: string): Promise<void> => {
    if (isUpdating) {
      needsUpdate = true

      return
    }

    isUpdating = true

    const { path, query } = router.currentRoute.value

    try {
      // Skip the client scroll restoration, which would otherwise scroll the
      // page to the hash element and move the viewport while the user is
      // scrolling. The viewport is not touched by this navigation at all.
      await router.replace(withoutScrollRestoration({ path, query, hash }))
    } finally {
      isUpdating = false

      // The scroll position may have changed during the update, so the active
      // header may be different now. Reconcile the hash after the update, unless
      // the user navigated to another page in the meantime.
      if (needsUpdate) {
        needsUpdate = false

        if (router.currentRoute.value.path === path) setActiveRouteHash()
      }
    }
  }

  // get the header anchors that have a corresponding header link
  const getLinkedHeaderAnchors = (): HTMLAnchorElement[] => {
    // collect the hashes of the header links once, so that every anchor is
    // matched in constant time instead of scanning all the links
    const headerLinkHashes = new Set(
      [...document.querySelectorAll<HTMLAnchorElement>(headerLinkSelector)].map(
        (link) => link.hash,
      ),
    )

    return [
      ...document.querySelectorAll<HTMLAnchorElement>(headerAnchorSelector),
    ].filter((anchor) => headerLinkHashes.has(anchor.hash))
  }

  setActiveRouteHash = (): void => {
    if (isUpdating) {
      needsUpdate = true

      return
    }

    // get current scrollTop
    const scrollTop = Math.max(
      window.scrollY,
      document.documentElement.scrollTop,
      document.body.scrollTop,
    )
    // check if we are at page top
    const isAtPageTop = Math.abs(scrollTop) < offset

    // replace current route hash with empty string when scrolling back to the top
    if (isAtPageTop) {
      // skip the redundant navigation when the route has no hash to clear
      if (router.currentRoute.value.hash) void updateHash('')

      return
    }

    // get current scrollBottom
    const scrollBottom = window.innerHeight + scrollTop
    // get the total scroll length of current page
    const scrollHeight = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
    )
    // check if we have reached page bottom
    // notice the `scrollBottom` might not be exactly equal to `scrollHeight`, so we add offset here
    const isAtPageBottom = Math.abs(scrollHeight - scrollBottom) < offset

    // only anchors that have a corresponding link are tracked
    const existedHeaderAnchors = getLinkedHeaderAnchors()

    // The bounding rect of an element is relative to the viewport, so adding
    // the scroll top gives its position in the document. `offsetTop` cannot be
    // used here, because it is relative to the nearest positioned ancestor
    // instead. The element that holds the anchor, normally the heading, is
    // measured, because the inline anchor sits below the padding of the heading
    // and its own rect would move the activation point into the heading.
    const anchorTops = existedHeaderAnchors.map(
      (anchor) =>
        (anchor.parentElement ?? anchor).getBoundingClientRect().top +
        scrollTop,
    )

    for (let i = 0; i < existedHeaderAnchors.length; i++) {
      const anchor = existedHeaderAnchors[i]
      const nextAnchorTop = anchorTops[i + 1] as number | undefined

      // notice the `scrollTop` might not be exactly equal to the position of
      // the anchor after clicking the anchor
      // so we add offset

      // if has scrolled past this anchor
      const hasPassedCurrentAnchor = scrollTop >= anchorTops[i] - offset

      // if has not scrolled past next anchor
      const hasNotPassedNextAnchor =
        nextAnchorTop === undefined || scrollTop < nextAnchorTop - offset

      // if this anchor is the active anchor
      const isActive = hasPassedCurrentAnchor && hasNotPassedNextAnchor

      // continue to find the active anchor
      if (!isActive) continue

      // the hash may be percent-encoded and a literal `%` makes the decoder
      // throw, so decode it safely
      const routeHash = tryDecodeURIComponent(router.currentRoute.value.hash)
      const anchorHash = tryDecodeURIComponent(anchor.hash)

      // if the active anchor hash is current route hash, do nothing
      if (routeHash === anchorHash) return

      // check if anchor is at the bottom of the page to keep hash consistent
      if (isAtPageBottom) {
        for (let j = i + 1; j < existedHeaderAnchors.length; j++) {
          // if current route hash is below the active hash, do nothing
          if (routeHash === tryDecodeURIComponent(existedHeaderAnchors[j].hash))
            return
        }
      }

      // replace current route hash with the active anchor hash
      void updateHash(anchorHash)

      return
    }
  }

  useEventListener('scroll', useDebounceFn(setActiveRouteHash, delay), {
    passive: true,
  })
}
