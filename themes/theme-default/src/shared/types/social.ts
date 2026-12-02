// footer --------------------------------------------------------------------

/** The footer config / 页脚配置 */
export interface Footer {
  /** The message of the footer / 页脚消息 */
  message?: string

  /** The copyright of the footer / 页脚版权信息 */
  copyright?: string
}
// social link ---------------------------------------------------------------

/** A social link / 社交链接 */
export interface SocialLink {
  /** The icon of the link / 链接图标 */
  icon: SocialLinkIcon

  /** The link of the link / 链接地址 */
  link: string

  /** The `aria-label` attribute / `aria-label` 属性 */
  ariaLabel?: string

  /** The `target` attribute / `target` 属性 */
  target?: string
}

/** The icon of a social link / 社交链接的图标 */
export type SocialLinkIcon = string | { svg: string }
// team ----------------------------------------------------------------------

/** A team member / 团队成员 */
export interface TeamMember {
  /** The avatar of the member / 成员头像 */
  avatar: string

  /** The name of the member / 成员姓名 */
  name: string

  /** The title of the member / 成员头衔 */
  title?: string

  /** The organization of the member / 成员组织 */
  org?: string

  /** The link of the organization / 组织链接 */
  orgLink?: string

  /** The description of the member / 成员描述 */
  desc?: string

  /** The links of the member / 成员链接 */
  links?: SocialLink[]

  /** The sponsor link of the member / 成员的赞助链接 */
  sponsor?: string

  /** The action text of the member / 成员的操作文本 */
  actionText?: string
}
