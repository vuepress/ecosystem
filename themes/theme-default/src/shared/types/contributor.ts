/**
 * A contributor of a page, coming from the Git history
 *
 * 页面的贡献者，来自 Git 提交历史
 */
export interface ThemeContributor {
  /** Name of the contributor / 贡献者名称 */
  name: string

  /** Email of the contributor / 贡献者邮箱 */
  email: string

  /** GitHub username of the contributor / 贡献者的 GitHub 用户名 */
  username?: string

  /** Link to the contributor's GitHub profile / 贡献者的 GitHub 主页链接 */
  url?: string

  /** Avatar URL of the contributor / 贡献者的头像 URL */
  avatar?: string
}
