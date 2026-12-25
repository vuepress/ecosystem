import { onMounted, onUnmounted } from 'vue'
import type { RouteLocationNormalized } from 'vue-router'
import { NavigationFailureType, isNavigationFailure } from 'vue-router'
import { useRouter } from 'vuepress/client'

import { nprogress } from '../nprogress.js'

import '../styles/vars.css'
import '../styles/nprogress.scss'

/**
 * Use nprogress
 *
 * 使用 nprogress
 *
 * Show a progress bar for the navigation to a page that is loaded for the first
 * time.
 *
 * 为首次加载的页面导航显示进度条。
 *
 * @example
 *   import { useNprogress } from '@vuepress/plugin-nprogress/client'
 *
 *   useNprogress()
 */
export const useNprogress = (): void => {
  // get vue-router instance
  const router = useRouter()

  // the unregister functions of the router hooks, so that a re-mounted client
  // does not keep the hooks of the unmounted one
  let removeHooks: (() => void)[] = []

  onMounted(() => {
    // record which pages have been loaded
    const loadedPages = new Set()

    // `afterEach` is also called for navigations that failed or were superseded,
    // so the navigation owning the progress bar has to be tracked by a token.
    let activeNavigation = 0
    const navigationTokens = new WeakMap<RouteLocationNormalized, number>()

    // add path of current page as initial value
    loadedPages.add(router.currentRoute.value.path)

    // show progress bar before navigation
    removeHooks = [
      router.beforeEach((to) => {
        activeNavigation += 1
        navigationTokens.set(to, activeNavigation)
        if (!loadedPages.has(to.path)) nprogress.start()
      }),

      // hide progress bar after navigation
      router.afterEach((to, _from, failure) => {
        // a duplicated navigation neither starts nor finishes a progress bar
        if (isNavigationFailure(failure, NavigationFailureType.duplicated))
          return

        // a cancelled or aborted navigation must not finish the bar of a newer
        // one. When the newer navigation has not been tracked yet, it starts its
        // own bar right after this hook, so the bar is never left unfinished.
        if (navigationTokens.get(to) !== activeNavigation) return

        // a failed navigation does not load the page, so it must be retried
        if (!failure) loadedPages.add(to.path)

        nprogress.done()
      }),

      // a navigation rejected by a guard error never reaches `afterEach`
      router.onError((_error, to) => {
        if (navigationTokens.get(to) !== activeNavigation) return

        nprogress.done()
      }),
    ]
  })

  onUnmounted(() => {
    for (const removeHook of removeHooks) removeHook()

    removeHooks = []

    // an unmounted client never finishes the bar of a navigation that is still
    // in flight, and its trickle loop would then run forever
    if (nprogress.isStarted()) nprogress.done(true)
  })
}
