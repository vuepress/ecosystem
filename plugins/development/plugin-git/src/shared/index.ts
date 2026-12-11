import type { PageFrontmatter } from 'vuepress/shared'

/**
 * Git provider
 *
 * Git 提供商
 */
export type KnownGitProvider = 'bitbucket' | 'gitee' | 'github' | 'gitlab'

/**
 * Co-author information
 *
 * 合作作者信息
 */
export interface CoAuthorInfo {
  /**
   * Co-author name
   *
   * 协同作者名称
   */
  name: string
  /**
   * Co-author email
   *
   * 协同作者邮箱
   */
  email: string
}

/**
 * Git contributor information
 *
 * Git 贡献者信息
 */
export interface GitContributorInfo {
  /**
   * Contributor display name
   *
   * 贡献者显示名称
   */
  name: string
  /**
   * Contributor email
   *
   * 贡献者邮箱
   */
  email: string

  /**
   * Contributor username on the git hosting service
   *
   * 贡献者在 git 托管服务中的用户名
   */
  username: string
  /**
   * Number of commits
   *
   * 提交次数
   */
  commits: number
  /**
   * Contributor avatar
   *
   * 贡献者头像
   */
  avatar?: string
  /**
   * The url of the contributor
   *
   * 贡献者访问地址
   */
  url?: string
}

/**
 * Submodule information
 *
 * 子模块信息
 */
export interface SubmoduleInfo {
  /**
   * Submodule repository URL
   *
   * 子模块仓库地址
   */
  repoUrl?: string

  /**
   * Git provider
   *
   * Git 提供商
   */
  provider?: KnownGitProvider | null

  /**
   * Git URL pattern for the submodule
   *
   * 子模块的 Git URL 模式
   */
  pattern?: GitUrlPattern
}

/**
 * Git changelog information
 *
 * Git 变更日志信息
 */
export interface GitChangelogInfo {
  /**
   * Commit hash
   *
   * 提交哈希
   */
  hash: string
  /**
   * Unix timestamp in milliseconds
   *
   * Unix 时间戳，单位毫秒
   */
  time: number
  /**
   * Commit message
   *
   * 提交信息
   */
  message: string
  /**
   * The url of the commit
   *
   * 提交访问地址
   */
  commitUrl?: string
  /**
   * Release tag
   *
   * 发布标签
   */
  tag?: string
  /**
   * The url of the release tag
   *
   * 标签访问地址
   */
  tagUrl?: string
  /**
   * Commit author name
   *
   * 提交作者名称
   */
  author: string
  /**
   * Commit author email
   *
   * 提交作者邮箱
   */
  email: string

  /**
   * The co-authors of the commit
   *
   * 提交协同作者列表
   */
  coAuthors?: CoAuthorInfo[]

  /**
   * Information about the submodule the commit belongs to
   *
   * 提交所属的子模块信息
   */
  submodule?: SubmoduleInfo
}

/**
 * Git plugin frontmatter
 *
 * Git 插件 frontmatter
 */
export interface GitPluginFrontmatter extends PageFrontmatter {
  /**
   * Extra files whose git history is also collected for the page
   *
   * 计算页面数据时一并收集其 Git 历史的额外文件
   */
  gitInclude?: string[]

  /**
   * Whether to get the contributors of a page
   *
   * - If the value is `false`, it will be ignored
   * - If the value is `string[]`, it will be used as the list of extra
   *   contributors
   *
   * 是否收集页面的贡献者
   *
   * - 值为 `false` 时不收集贡献者
   * - 值为 `string[]` 时作为额外的贡献者列表
   */
  contributors?: string[] | boolean

  /**
   * Whether to get the changelog of a page
   *
   * 是否收集页面的变更日志
   */
  changelog?: boolean
}

/**
 * Git plugin page data
 *
 * Git 插件页面数据
 */
export interface GitPluginPageData extends Record<string, unknown> {
  /**
   * Git information of the page
   *
   * 页面的 Git 信息
   */
  git: GitData
}

/**
 * Git data
 *
 * Git 数据
 */
export interface GitData {
  /**
   * Unix timestamp in milliseconds of the first commit
   *
   * 第一次提交的 Unix 时间戳，单位毫秒
   */
  createdTime?: number

  /**
   * Unix timestamp in milliseconds of the last commit
   *
   * 最后一次提交的 Unix 时间戳，单位毫秒
   */
  updatedTime?: number

  /**
   * Contributors of all commits
   *
   * 所有提交的贡献者
   */
  contributors?: GitContributorInfo[]

  /**
   * Changelog of a page
   *
   * 页面的变更日志
   */
  changelog?: GitChangelogInfo[]
}

/**
 * Git locale data
 *
 * Git 多语言数据
 */
export interface GitLocaleData {
  /**
   * Contributors title
   *
   * 贡献者标题
   */
  contributors: string

  /**
   * Changelog title
   *
   * 变更日志标题
   */
  changelog: string

  /**
   * Word to represent a commit "on" a time
   *
   * 用于表示提交时间“在”某时的词语
   */
  timeOn: string

  /**
   * Changelog button
   *
   * 查看变更日志按钮的文字
   */
  viewChangelog: string

  /**
   * Latest updated
   *
   * 最近更新的文字
   */
  latestUpdateAt: string
}

/**
 * Git URL pattern
 *
 * Git 访问地址模式
 */
export interface GitUrlPattern {
  /**
   * Issue url pattern
   *
   * Issue 访问地址模式
   */
  issue?: string
  /**
   * Tag url pattern
   *
   * Tag 访问地址模式
   */
  tag?: string
  /**
   * Commit url pattern
   *
   * 提交记录访问地址模式
   */
  commit?: string
}

/**
 * Git inject options
 *
 * Git 注入选项
 */
export interface GitInjectOptions {
  /**
   * Git provider
   *
   * Git 提供商
   */
  provider?: KnownGitProvider | null
  /**
   * The url of the git repository
   *
   * Git 仓库的访问地址
   */
  repo?: string
  /**
   * Git url patterns
   *
   * Git 访问地址模式
   */
  pattern?: GitUrlPattern
}
