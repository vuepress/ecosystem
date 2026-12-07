import { onMounted } from 'vue'
import { useRouter } from 'vuepress/client'

import { nprogress } from '../nprogress.js'

import '../styles/vars.css'
import '../styles/nprogress.scss'

/**
 * Use nprogress
 *
 * 使用 nprogress
 */
export const useNprogress = (): void => {
  // get vue-router instance
  const router = useRouter()

  onMounted(() => {
    // record which pages have been loaded
    const loadedPages = new Set()

    // add path of current page as initial value
    // oxlint-disable-next-line unicorn/no-immediate-mutation
    loadedPages.add(router.currentRoute.value.path)

    // show progress bar before navigation
    router.beforeEach((to) => {
      if (!loadedPages.has(to.path)) nprogress.start()
    })

    // hide progress bar after navigation
    router.afterEach((to, _from, failure) => {
      // a failed navigation does not load the page, so it must be retried
      if (!failure) loadedPages.add(to.path)
      nprogress.done()
    })
  })
}
