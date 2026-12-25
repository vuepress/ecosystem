import type { GitPluginPageData } from '@vuepress/plugin-git'
import type { PageFrontmatter } from 'vuepress/shared'

import type { AutoLinkOptions } from './nav.js'
import type { SidebarArrayOptions } from './sidebar.js'

/**
 * Page data of the classic theme
 *
 * 经典主题的页面数据
 */
export interface ClassicThemePageData extends Partial<GitPluginPageData> {
  /**
   * Path of the page relative to the source directory
   *
   * 页面相对于源目录的路径
   */
  filePathRelative: string | null
}

/**
 * Frontmatter of a page of the classic theme
 *
 * 经典主题的页面 frontmatter
 */
export interface ClassicThemePageFrontmatter extends PageFrontmatter {
  /**
   * Whether the page is a home page
   *
   * 页面是否为首页
   */
  home?: boolean

  /**
   * Whether to show the navbar on the page
   *
   * 页面是否显示导航栏
   */
  navbar?: boolean

  /**
   * Extra class name of the page container
   *
   * 页面容器的额外类名
   */
  pageClass?: string

  /**
   * Whether to show the external link icon in the page content
   *
   * 是否在页面内容中显示外部链接图标
   */
  externalLinkIcon?: boolean
}

/**
 * Frontmatter of a home page of the classic theme
 *
 * 经典主题首页的 frontmatter
 */
export interface ClassicThemeHomePageFrontmatter extends ClassicThemePageFrontmatter {
  /**
   * Whether the page is a home page
   *
   * 页面是否为首页
   */
  home: true

  /**
   * Image of the hero section
   *
   * 主视觉区域的图片
   */
  heroImage?: string

  /**
   * Image of the hero section in dark mode
   *
   * 主视觉区域在暗色模式下的图片
   */
  heroImageDark?: string

  /**
   * Alt text of the hero image
   *
   * 主视觉区域图片的替代文本
   */
  heroAlt?: string

  /**
   * Height of the hero section in pixels
   *
   * 主视觉区域的高度（像素）
   */
  heroHeight?: number

  /**
   * Text of the hero section
   *
   * 主视觉区域的文本
   */
  heroText?: string | null

  /**
   * Tagline below the hero text
   *
   * 主视觉文本下方的标语
   */
  tagline?: string | null

  /**
   * Action buttons of the hero section
   *
   * 主视觉区域的行动按钮
   */
  actions?: {
    /**
     * Text of the button
     *
     * 按钮文本
     */
    text: string

    /**
     * Link of the button
     *
     * 按钮的链接
     */
    link: string

    /**
     * Style of the button
     *
     * 按钮的样式
     */
    type?: 'primary' | 'secondary'
  }[]

  /**
   * Feature blocks of the home page
   *
   * 首页的特性区块
   */
  features?: {
    /**
     * Title of the feature
     *
     * 特性的标题
     */
    title: string

    /**
     * Details of the feature
     *
     * 特性的详情
     */
    details: string
  }[]

  /**
   * Footer text of the home page
   *
   * 首页的页脚文本
   */
  footer?: string

  /**
   * Whether the footer is HTML
   *
   * 页脚是否为 HTML
   */
  footerHtml?: boolean
}

/**
 * Frontmatter of a normal page of the classic theme
 *
 * 经典主题普通页面的 frontmatter
 */
export interface ClassicThemeNormalPageFrontmatter extends ClassicThemePageFrontmatter {
  /**
   * Whether the page is a home page
   *
   * 页面是否为首页
   */
  home?: false

  /**
   * Whether to show the edit link of the page
   *
   * 是否显示页面编辑链接
   */
  editLink?: boolean

  /**
   * Pattern of the edit link
   *
   * 编辑链接的模式
   */
  editLinkPattern?: string

  /**
   * Whether to show the last updated time of the page
   *
   * 是否显示页面的最后更新时间
   */
  lastUpdated?: boolean

  /**
   * Whether to show the contributors of the page
   *
   * 是否显示页面的贡献者
   */
  contributors?: boolean

  /**
   * Sidebar items of the page
   *
   * 页面的侧边栏条目
   */
  sidebar?: SidebarArrayOptions | 'heading' | false

  /**
   * Depth of the sidebar headings
   *
   * 侧边栏标题的深度
   */
  sidebarDepth?: number

  /**
   * Previous link of the page
   *
   * 页面的上一页链接
   */
  prev?: AutoLinkOptions | string

  /**
   * Next link of the page
   *
   * 页面的下一页链接
   */
  next?: AutoLinkOptions | string
}
