import { isLinkAbsolute, isLinkWithProtocol } from '@vuepress/helper/client'
import { useRoute, useRouter } from 'vuepress/client'

/**
 * Create a navigation helper that routes internal links and opens external ones
 *
 * 创建导航辅助函数，内部链接交给路由，外部链接在新窗口中打开
 *
 * @example
 *   import { useNavigate } from '@vuepress/theme-classic/client'
 *
 *   const navigate = useNavigate()
 *
 *   navigate('/guide/')
 *
 * @returns A function that navigates to the given url / 跳转到给定 url 的函数
 */
export const useNavigate = (): ((url: string) => void) => {
  const router = useRouter()
  const route = useRoute()

  return (url) => {
    if (url) {
      if (isLinkAbsolute(url)) {
        // Inner absolute path
        if (route.fullPath !== url) void router.push(url)
      } else if (isLinkWithProtocol(url)) {
        // external url
        window.open(url)
      } else {
        // relative url
        void router.push(encodeURI(url))
      }
    }
  }
}
