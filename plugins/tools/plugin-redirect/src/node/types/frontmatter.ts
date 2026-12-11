import type { PageFrontmatter } from 'vuepress'

/**
 * Frontmatter of a page that takes part in the redirect map
 *
 * 参与重定向映射的页面的 frontmatter
 */
export interface RedirectPluginFrontmatter extends PageFrontmatter {
  /**
   * Paths or URLs that should redirect to this page
   *
   * 应重定向到该页面的路径或 URL
   */
  redirectFrom?: string[] | string

  /**
   * Path or URL this page should redirect to
   *
   * 该页面应重定向到的路径或 URL
   */
  redirectTo?: string
}
