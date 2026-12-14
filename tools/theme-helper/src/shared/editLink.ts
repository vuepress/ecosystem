import {
  isLinkHttp,
  removeEndingSlash,
  removeLeadingSlash,
} from 'vuepress/shared'

/**
 * Options of the page edit link
 *
 * 页面编辑链接选项
 *
 * @deprecated Use {@link EditLinkThemeData} instead. / 请改用
 *   {@link EditLinkThemeData}。
 */
export type EditLinkOptions = EditLinkThemeData

/**
 * The edit link data read from the theme options
 *
 * The classic theme provides these fields for backward compatibility, a theme
 * that only supports the pattern form can pass the values explicitly instead.
 *
 * 从主题配置中读取的编辑链接数据
 *
 * 经典主题为了向后兼容提供这些字段，只支持模式形式的主题也可以直接传入对应值。
 */
export interface EditLinkThemeData {
  /**
   * Source repository link
   *
   * 源代码仓库链接
   */
  repo?: string | null

  /**
   * Whether to show "Edit this page" or not
   *
   * 是否显示“编辑此页面”
   *
   * @default true
   */
  editLink?: boolean

  /**
   * The text of the edit link
   *
   * 编辑链接的文本
   *
   * @default 'Edit this page'
   */
  editLinkText?: string

  /**
   * Pattern of the edit link
   *
   * 编辑链接的模式
   *
   * `:repo` is {@link docsRepo}, `:branch` is {@link docsBranch} and `:path` is
   * {@link docsDir} + page file path.
   *
   * @example
   *   ':repo/edit/:branch/:path'
   */
  editLinkPattern?: string

  /**
   * Repository of the documentation
   *
   * 文档仓库
   *
   * @default repo
   */
  docsRepo?: string

  /**
   * Branch of the documentation repository
   *
   * 文档仓库分支
   *
   * @default 'main'
   */
  docsBranch?: string

  /**
   * Directory of the documentation in the repository
   *
   * 文档在仓库中的目录
   *
   * @default ''
   */
  docsDir?: string
}

/**
 * Pattern of the edit link
 *
 * A string pattern replaces `:path` with the file path of the page, and `:repo`
 * / `:branch` with the documentation repository and branch whenever `docsRepo`
 * is set (`docsBranch` defaults to `main`). A function pattern receives the
 * page data and returns the URL.
 *
 * 编辑链接的模式
 *
 * 字符串模式会把 `:path` 替换为页面的文件路径；只要设置了 `docsRepo`，也会替换 `:repo` /
 * `:branch`（`docsBranch` 默认为 `main`）。函数模式会接收页面数据并返回链接。
 */
export type EditLinkPattern<PageData = EditLinkPageData> =
  | string
  | ((pageData: PageData) => string)

/**
 * The edit link config of a theme
 *
 * 主题的编辑链接配置
 */
export interface EditLink<PageData = EditLinkPageData> {
  /**
   * Pattern of the edit link
   *
   * 编辑链接的模式
   */
  pattern: EditLinkPattern<PageData>

  /**
   * The text of the edit link
   *
   * 编辑链接的文本
   */
  text?: string
}

/**
 * Frontmatter of the page edit link
 *
 * 页面编辑链接的 frontmatter
 */
export type EditLinkFrontmatter = Pick<
  EditLinkThemeData,
  'editLink' | 'editLinkPattern'
>

/**
 * Page data of the page edit link
 *
 * 页面编辑链接的页面数据
 */
export interface EditLinkPageData {
  /**
   * Relative path of the current page
   *
   * 当前页面的相对路径
   */
  filePathRelative: string | null
}

/**
 * Type of the repository
 *
 * 仓库类型
 */
export type RepoType = 'Bitbucket' | 'Gitee' | 'GitHub' | 'GitLab' | null

/**
 * Resolve the type of the repository from its link
 *
 * A repository without a complete link is considered to be hosted on GitHub.
 *
 * 从仓库链接解析仓库类型
 *
 * 没有完整链接的仓库会被视为托管在 GitHub。
 *
 * @example
 *   import { resolveRepoType } from '@vuepress/theme-helper'
 *
 *   resolveRepoType('vuepress/ecosystem') // 'GitHub'
 *
 * @param repo - Repository link or `owner/repo` / 仓库链接或 `owner/repo`
 * @returns Type of the repository, or `null` if it is not recognized /
 *   仓库类型，无法识别时为 `null`
 */
export const resolveRepoType = (repo: string): RepoType => {
  if (isLinkHttp(repo) && !/^(?:https?:)?\/\/github\.com\//u.test(repo)) {
    if (/^(?:https?:)?\/\/bitbucket\.org\//u.test(repo)) return 'Bitbucket'
    if (/^(?:https?:)?\/\/gitlab\.com\//u.test(repo)) return 'GitLab'
    if (/^(?:https?:)?\/\/gitee\.com\//u.test(repo)) return 'Gitee'
    return null
  }

  return 'GitHub'
}

/**
 * Default edit link patterns of the supported repositories
 *
 * 支持的仓库的默认编辑链接模式
 */
export const EDIT_LINK_PATTERNS: Record<Exclude<RepoType, null>, string> = {
  GitHub: ':repo/edit/:branch/:path',
  GitLab: ':repo/-/edit/:branch/:path',
  Gitee: ':repo/edit/:branch/:path',
  Bitbucket:
    ':repo/src/:branch/:path?mode=edit&spa=0&at=:branch&fileviewer=file-view-default',
}

/**
 * Options of {@link getEditLinkPattern}
 *
 * {@link getEditLinkPattern} 的选项
 */
export interface GetEditLinkPatternOptions {
  /** Repository link or `owner/repo` / 仓库链接或 `owner/repo` */
  repo: string

  /**
   * Branch of the repository
   *
   * 仓库分支
   *
   * @default 'main'
   */
  branch?: string

  /**
   * Directory of the documentation in the repository
   *
   * 文档在仓库中的目录
   *
   * @default ''
   */
  dir?: string
}

/**
 * Options of {@link resolveEditLinkUrl}
 *
 * {@link resolveEditLinkUrl} 的选项
 */
export interface ResolveEditLinkUrlOptions<PageData = EditLinkPageData> {
  /**
   * Pattern of the edit link
   *
   * When it is omitted, the pattern is resolved from the type of the
   * documentation repository.
   *
   * 编辑链接的模式
   *
   * 省略时会根据文档仓库的类型解析出模式。
   */
  pattern?: EditLinkPattern<PageData>

  /**
   * Page data passed to a function pattern
   *
   * 传给函数模式的页面数据
   */
  pageData: PageData

  /**
   * Relative file path of the page
   *
   * 页面的相对文件路径
   */
  filePathRelative: string | null

  /**
   * Link or `owner/repo` of the documentation repository
   *
   * 文档仓库链接或 `owner/repo`
   */
  docsRepo?: string

  /**
   * Branch of the documentation repository
   *
   * 文档仓库分支
   *
   * @default 'main'
   */
  docsBranch?: string

  /**
   * Directory of the documentation in the repository
   *
   * 文档在仓库中的目录
   *
   * @default ''
   */
  docsDir?: string
}

/**
 * Resolve the edit link of a page from a pattern or a repository
 *
 * The pattern is a string template or a function. A string template supports
 * the `:path` placeholder (the file path of the page in the documentation
 * directory), and the `:repo` / `:branch` placeholders when `docsRepo` and
 * `docsBranch` are provided. A function receives the page data, which is useful
 * when the link is derived from the page itself.
 *
 * When no pattern is provided, the pattern is resolved from the type of the
 * documentation repository, and `null` is returned when the repository is
 * unrecognized.
 *
 * 从模式或仓库解析页面的编辑链接
 *
 * 模式可以是字符串模板或函数。字符串模板支持 `:path` 占位符（页面在文档目录中的文件路径）， 在提供 `docsRepo` 与
 * `docsBranch` 时还支持 `:repo` / `:branch` 占位符。函数会接收页面数据， 适合从页面本身推导链接的场景。
 *
 * 未提供模式时，会根据文档仓库的类型解析模式，仓库无法识别时返回 `null`。
 *
 * @example
 *   resolveEditLinkUrl({
 *     pattern: 'https://github.com/vuepress/docs/edit/main/:path',
 *     pageData: {},
 *     filePathRelative: 'guide/getting-started.md',
 *   })
 *   // => 'https://github.com/vuepress/docs/edit/main/guide/getting-started.md'
 *
 * @param options - Options to resolve the edit link / 解析编辑链接的选项
 * @returns The edit link, or `null` if it cannot be resolved / 编辑链接，无法解析时为
 *   `null`
 */
export const resolveEditLinkUrl = <PageData = EditLinkPageData>({
  pattern,
  pageData,
  filePathRelative,
  docsRepo,
  docsBranch = 'main',
  docsDir = '',
}: ResolveEditLinkUrlOptions<PageData>): string | null => {
  if (filePathRelative == null) return null

  const repoType = docsRepo ? resolveRepoType(docsRepo) : null
  const resolvedPattern =
    pattern || (repoType ? EDIT_LINK_PATTERNS[repoType] : undefined)

  if (!resolvedPattern) return null

  if (typeof resolvedPattern === 'function')
    return resolvedPattern(pageData) || null

  // the repository placeholders are replaced first, so that a path containing
  // their literal text is not processed again
  const patternWithRepo = docsRepo
    ? resolvedPattern
        .replaceAll(
          ':repo',
          isLinkHttp(docsRepo)
            ? removeEndingSlash(docsRepo)
            : `https://github.com/${removeEndingSlash(docsRepo)}`,
        )
        .replaceAll(':branch', docsBranch)
    : resolvedPattern

  return patternWithRepo.replaceAll(
    ':path',
    removeLeadingSlash(`${removeEndingSlash(docsDir)}/${filePathRelative}`),
  )
}

/**
 * Resolve the edit link pattern of a repository
 *
 * The pattern is a string template that only keeps the `:path` placeholder, so
 * it can be used by the `editLink.pattern` option of the theme. Repositories
 * other than GitHub, GitLab, Gitee and Bitbucket fall back to the `edit` path
 * of Gitea-like forges.
 *
 * 解析仓库的编辑链接模式
 *
 * 模式是只保留 `:path` 占位符的字符串模板，可直接用于主题的 `editLink.pattern` 选项。 除
 * GitHub、GitLab、Gitee、Bitbucket 之外的仓库会回退到 Gitea 类平台的 `edit` 路径。
 *
 * @example
 *   getEditLinkPattern({ repo: 'vuepress/ecosystem' })
 *   // => 'https://github.com/vuepress/ecosystem/edit/main/:path'
 *
 * @param options - Options of the pattern / 模式的选项
 * @returns The edit link pattern / 编辑链接模式
 */
export const getEditLinkPattern = ({
  repo,
  branch = 'main',
  dir = '',
}: GetEditLinkPatternOptions): string => {
  const repoLink = isLinkHttp(repo)
    ? removeEndingSlash(repo)
    : `https://github.com/${removeEndingSlash(repo)}`
  const repoType = resolveRepoType(repo)
  const pattern = repoType
    ? EDIT_LINK_PATTERNS[repoType]
    : ':repo/edit/:branch/:path'
  const normalizedDir = dir
    ? `${removeEndingSlash(removeLeadingSlash(dir))}/`
    : ''

  return pattern
    .replaceAll(':repo', repoLink)
    .replaceAll(':branch', branch)
    .replaceAll(':path', `${normalizedDir}:path`)
}

/**
 * Options of {@link resolveEditLink}
 *
 * {@link resolveEditLink} 的选项
 */
export interface ResolveEditLinkOptions {
  /** Link or `owner/repo` of the documentation repository / 文档仓库链接或 `owner/repo` */
  docsRepo: string

  /**
   * Branch of the documentation repository
   *
   * 文档仓库分支
   *
   * @default 'main'
   */
  docsBranch?: string

  /**
   * Directory of the documentation in the repository
   *
   * 文档在仓库中的目录
   *
   * @default ''
   */
  docsDir?: string

  /** Relative file path of the page / 页面的相对文件路径 */
  filePathRelative: string | null

  /** Custom pattern of the edit link / 自定义编辑链接模式 */
  editLinkPattern?: string
}

/**
 * Resolve the edit link of a page from the documentation repository
 *
 * This is the classic theme flavor of {@link resolveEditLinkUrl}: it always
 * resolves the pattern from the documentation repository, and `null` is
 * returned when the repository is unrecognized or the page has no relative
 * path.
 *
 * 根据文档仓库解析页面的编辑链接
 *
 * 这是 {@link resolveEditLinkUrl} 的经典主题写法：始终根据文档仓库解析模式，仓库无法识别或页面没有相对路径时返回 `null`。
 *
 * @example
 *   import { resolveEditLink } from '@vuepress/theme-helper/shared'
 *
 *   resolveEditLink({
 *     docsRepo: 'vuepress/docs',
 *     filePathRelative: 'guide/getting-started.md',
 *   })
 *   // => 'https://github.com/vuepress/docs/edit/main/guide/getting-started.md'
 *
 * @param options - Options to resolve the edit link / 解析编辑链接的选项
 * @returns The edit link, or `null` if it cannot be resolved / 编辑链接，无法解析时为
 *   `null`
 */
export const resolveEditLink = ({
  docsRepo,
  docsBranch,
  docsDir,
  filePathRelative,
  editLinkPattern,
}: ResolveEditLinkOptions): string | null =>
  filePathRelative
    ? resolveEditLinkUrl({
        pattern: editLinkPattern,
        pageData: { filePathRelative },
        filePathRelative,
        docsRepo,
        ...(docsBranch ? { docsBranch } : {}),
        ...(docsDir ? { docsDir } : {}),
      })
    : null
