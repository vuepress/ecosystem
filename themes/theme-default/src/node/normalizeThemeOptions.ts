// oxlint-disable typescript/no-deprecated, max-lines, max-lines-per-function, max-statements, complexity -- the classic options are normalized by one table-driven mapping
// oxlint-disable no-console -- unsupported classic values are reported on the console
import { getEditLinkPattern, resolveRepoType } from '@vuepress/theme-helper'
import {
  resolveDirectoryScope,
  resolveGroupScope,
  resolveScopedLink,
} from '@vuepress/theme-helper/shared'
import { isLinkHttp, removeEndingSlash } from 'vuepress/shared'

import type {
  AppearanceOptions,
  DocFooter,
  EditLink,
  LastUpdatedOptions,
  LocaleConfig,
  MarkdownPluginsOptions,
  NavItem,
  NavItemWithChildren,
  NavItemWithLink,
  NavbarGroupOptions,
  NavbarItemOptions,
  NavbarOptions,
  NotFoundOptions,
  Sidebar,
  SidebarArray,
  SidebarArrayOptions,
  SidebarItem,
  SidebarItemOptions,
  SidebarOptions,
  SidebarStructureItem,
  SocialLink,
  ThemeConfig,
  ThemePluginsOptions,
  ThemeableImage,
} from '../shared/index.js'
import { REPO_ICONS } from './repoIcons.js'
import {
  warnDeprecatedThemeOption,
  warnSiteWideThemeOption,
} from './warnDeprecatedThemeOption.js'

type SidebarItemInput = SidebarItemOptions | SidebarStructureItem | string

type NavbarItemInput = NavbarItemOptions

/**
 * The theme options of the classic theme
 *
 * 已废弃的 classic 主题配置项
 */
interface ClassicThemeOptions {
  colorMode?: 'auto' | 'dark' | 'light'
  colorModeSwitch?: boolean
  home?: string
  navbarLabel?: string | null
  pageNavbarLabel?: string | null
  logoDark?: string | null
  logoAlt?: string | null
  repo?: string | null
  repoLabel?: string
  selectLanguageText?: string
  selectLanguageAriaLabel?: string
  selectLanguageName?: string
  sidebarDepth?: number
  editLinkText?: string
  editLinkPattern?: string
  docsRepo?: string
  docsBranch?: string
  docsDir?: string
  lastUpdatedText?: string
  backToHome?: string
  openInNewWindow?: string
  toggleColorMode?: string
  toggleSidebar?: string
  prev?: string | false
  next?: string | false
}

/**
 * The plugin options of the classic theme
 *
 * 已废弃的 classic 主题插件配置项
 */
interface ClassicThemePluginsOptions {
  markdownExt?: MarkdownPluginsOptions['ext']
  markdownHint?: MarkdownPluginsOptions['hint']
  markdownRaw?: MarkdownPluginsOptions['raw']
  markdownTab?: MarkdownPluginsOptions['tab']
  linksCheck?: MarkdownPluginsOptions['linksCheck']
  hint?: MarkdownPluginsOptions['hint']
  tab?: MarkdownPluginsOptions['tab']
  prismjs?: boolean
  shiki?: MarkdownPluginsOptions['shiki']
}

/**
 * The theme config written in the classic theme syntax
 *
 * 使用 classic 主题写法编写的主题配置
 */
type ThemeConfigInput = Omit<
  ThemeConfig,
  | 'editLink'
  | 'locales'
  | 'markdownPlugins'
  | 'navbar'
  | 'notFound'
  | 'sidebar'
  | 'themePlugins'
  | keyof ClassicThemeOptions
> &
  ClassicThemeOptions & {
    editLink?: EditLink | boolean
    label?: string
    link?: string
    locales?: LocaleConfig<ThemeLocaleConfigInput>
    markdownPlugins?: MarkdownPluginsOptions
    navbar?: NavbarOptions | false
    notFound?: NotFoundOptions | string[]
    sidebar?: SidebarOptions
    themePlugins?: ThemePluginsOptions & ClassicThemePluginsOptions
  }

/**
 * The site-wide options that are read from the root theme config only
 *
 * 只从根主题配置中读取的站点级配置项
 */
const SITE_WIDE_LOCALE_OPTIONS = [
  'appearance',
  'colorMode',
  'colorModeSwitch',
  'markdownPlugins',
  'sidebarSorter',
  'themePlugins',
] as const

/**
 * Remove the site-wide options from a locale config
 *
 * 从语言配置中移除站点级配置项
 *
 * @param config - The locale config / 语言配置
 * @param localePath - The path of the locale / 语言路径
 * @returns The locale config without the site-wide options /
 * 不含站点级配置项的语言配置
 */
const stripSiteWideOptions = (
  config: ThemeConfigInput,
  localePath: string,
): ThemeConfigInput => {
  // keep the destructured keys in sync with `SITE_WIDE_LOCALE_OPTIONS`
  const {
    appearance,
    colorMode,
    colorModeSwitch,
    markdownPlugins,
    sidebarSorter,
    themePlugins,
    ...rest
  } = config
  const siteWideOptions: Record<string, unknown> = {
    appearance,
    colorMode,
    colorModeSwitch,
    markdownPlugins,
    sidebarSorter,
    themePlugins,
  }

  for (const option of SITE_WIDE_LOCALE_OPTIONS) {
    if (siteWideOptions[option] !== undefined)
      warnSiteWideThemeOption(`locales['${localePath}'].${option}`)
  }

  return rest
}

/**
 * The locale config written in the classic theme syntax
 *
 * 使用 classic 主题写法编写的语言配置
 */
type ThemeLocaleConfigInput = Omit<
  ThemeConfigInput,
  | 'appearance'
  | 'colorMode'
  | 'colorModeSwitch'
  | 'locales'
  | 'markdownPlugins'
  | 'sidebarSorter'
  | 'themePlugins'
>

/**
 * Whether the value is a non-empty string
 *
 * 判断该值是否为非空字符串
 *
 * @param value - The value to check / 需要判断的值
 * @returns Whether the value is a non-empty string / 该值是否为非空字符串
 */
const isNonEmptyString = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0
// a regular expression is polynomial here, the input comes from the user
const removeTrailingSlashes = (link: string): string => {
  let result = link

  while (result.endsWith('/')) result = result.slice(0, -1)

  return result
}

/**
 * Remove the leading and trailing slashes of a directory
 *
 * Loops are used instead of a regular expression because the value comes from
 * the user config and a polynomial regular expression is rejected by CodeQL.
 *
 * 移除目录开头和结尾的斜杠
 *
 * 使用循环而不是正则表达式，因为该值来自用户配置，多项式正则表达式会被 CodeQL 拒绝。
 *
 * @param dir - The directory to normalize / 需要归一化的目录
 * @returns The normalized directory / 归一化后的目录
 */
const trimSlashes = (dir: string): string => {
  let result = dir

  while (result.startsWith('/')) result = result.slice(1)

  return removeTrailingSlashes(result)
}

/**
 * Normalize a sidebar item written in the classic theme syntax
 *
 * The link of the item is resolved against the scope of its group, which
 * includes the `base` of the item, so that the client only has to resolve the
 * route of an absolute link.
 *
 * 归一化使用 classic 主题写法编写的侧边栏条目
 *
 * 条目的链接会根据其分组的作用域解析，该作用域包含条目自身的 `base`，客户端只需要解析绝对链接的路由。
 *
 * @param item - The sidebar item to normalize / 需要归一化的侧边栏条目
 * @param scope - The scope of the group / 分组的作用域
 * @returns The normalized sidebar item / 归一化后的侧边栏条目
 */
const normalizeSidebarItem = (
  item: SidebarItemInput,
  scope: string,
): SidebarArray[number] => {
  if (typeof item === 'string') return { link: resolveScopedLink(item, scope) }
  const classicItem = item as SidebarItemOptions & { collapsed?: boolean }

  if ((classicItem as unknown as SidebarStructureItem).items === 'structure') {
    const { collapsed, children, link, prefix, ...rest } = classicItem

    if (collapsed !== undefined) {
      warnDeprecatedThemeOption(
        'sidebar[*].collapsed',
        'Use `collapsible` and `expanded` instead.',
      )
    }
    if (children !== undefined)
      warnDeprecatedThemeOption('sidebar[*].children', 'Use `items` instead.')
    if (prefix !== undefined)
      warnDeprecatedThemeOption('sidebar[*].prefix', 'Use `base` instead.')
    const itemScope = resolveGroupScope(rest.base ?? prefix, scope)

    return {
      ...rest,
      ...(prefix && rest.base == null ? { base: prefix } : {}),
      ...(typeof link === 'string'
        ? { link: resolveScopedLink(link, itemScope) }
        : {}),
      items: 'structure',
    }
  }
  const { children, collapsed, items, link, prefix, ...rest } = classicItem

  if (collapsed !== undefined) {
    warnDeprecatedThemeOption(
      'sidebar[*].collapsed',
      'Use `collapsible` and `expanded` instead.',
    )
  }
  if (children !== undefined)
    warnDeprecatedThemeOption('sidebar[*].children', 'Use `items` instead.')
  if (prefix !== undefined)
    warnDeprecatedThemeOption('sidebar[*].prefix', 'Use `base` instead.')
  const normalizedItems = items ?? children
  const itemScope = resolveGroupScope(rest.base ?? prefix, scope)

  return {
    ...rest,
    ...(prefix && rest.base == null ? { base: prefix } : {}),
    ...(typeof link === 'string'
      ? { link: resolveScopedLink(link, itemScope) }
      : {}),
    ...(normalizedItems
      ? {
          items: Array.isArray(normalizedItems)
            ? normalizedItems.map((child) =>
                normalizeSidebarItem(child, itemScope),
              )
            : 'structure',
        }
      : {}),
  } as SidebarItem
}

/**
 * Normalize the sidebar config written in the classic theme syntax
 *
 * Supports string items, the deprecated `children` and `prefix` keys, and
 * `false` in the multi-sidebar config.
 *
 * The links of the items are resolved against the scope of their sidebar: the
 * locale path for the array syntax, the matched key for the multi-sidebar
 * syntax. The `base` of a group stays raw, so that the client resolves the page
 * links with the route table.
 *
 * 归一化使用 classic 主题写法编写的侧边栏配置
 *
 * 支持字符串条目、已废弃的 `children` 与 `prefix` 键，以及多侧边栏配置中的 `false`。
 *
 * 条目的链接会根据其侧边栏的作用域解析：数组语法使用语言路径，多侧边栏语法使用匹配的键。 分组的 `base` 保持原样，以便客户端通过路由表解析页面链接。
 *
 * @param sidebar - The sidebar config to normalize / 需要归一化的侧边栏配置
 * @param scope - The route scope of the sidebar, the locale path by default /
 *   侧边栏的路由范围，默认为语言路径
 * @returns The normalized sidebar config / 归一化后的侧边栏配置
 */
export const normalizeSidebar = (
  sidebar: SidebarOptions | undefined,
  scope = '/',
): Sidebar | false | undefined => {
  if (sidebar == null || sidebar === false) return sidebar
  if (typeof sidebar === 'string')
    return sidebar === 'structure' ? sidebar : undefined

  if (Array.isArray(sidebar))
    return sidebar.map((item) => normalizeSidebarItem(item, scope))

  return Object.fromEntries(
    Object.entries(sidebar).map(([dir, value]) => {
      const dirScope = resolveDirectoryScope(dir)

      if (typeof value === 'string')
        // the removed `heading` mode and any other unknown mode disable the
        // sidebar of the scope instead of crashing the build
        return [dir, value === 'structure' ? value : []]

      if (value === false) return [dir, value]

      if (Array.isArray(value))
        return [dir, value.map((item) => normalizeSidebarItem(item, dirScope))]
      const { items, base } = value as {
        base?: string
        items?: SidebarArrayOptions | 'structure'
      }
      const itemScope = resolveGroupScope(base, dirScope)

      return [
        dir,
        {
          ...value,
          items: Array.isArray(items)
            ? items.map((item) => normalizeSidebarItem(item, itemScope))
            : // tolerate the removed modes, `{ items: 'structure' }` included
              'structure',
        },
      ]
    }),
  ) as Sidebar
}

/**
 * Normalize the link of a navbar item
 *
 * A string link is resolved against the scope of its group, so that the client
 * only has to resolve the route of an absolute link. A function link is kept as
 * is, because it is resolved by the client.
 *
 * 归一化导航栏条目的链接
 *
 * 字符串链接会根据其分组的作用域解析，客户端只需要解析绝对链接的路由；函数链接会原样保留，因为它由客户端解析。
 *
 * @param link - The link of the item / 条目的链接
 * @param scope - The scope of the group / 分组的作用域
 * @returns The normalized link fields / 归一化后的链接字段
 */
const resolveNavbarLink = (
  link: NavItemWithLink['link'] | undefined,
  scope: string,
): Partial<NavItemWithLink> => {
  if (typeof link === 'string') return { link: resolveScopedLink(link, scope) }
  if (typeof link === 'function') return { link }

  return {}
}

/**
 * Normalize a navbar item written in the classic theme syntax
 *
 * The link of the item is resolved against the scope of its group, so that the
 * client only has to resolve the route of an absolute link.
 *
 * 归一化使用 classic 主题写法编写的导航栏条目
 *
 * 条目的链接会根据其分组的作用域解析，客户端只需要解析绝对链接的路由。
 *
 * @param item - The navbar item to normalize / 需要归一化的导航栏条目
 * @param scope - The scope of the group / 分组的作用域
 * @returns The normalized navbar item / 归一化后的导航栏条目
 */
const normalizeNavbarItem = (item: NavbarItemInput, scope: string): NavItem => {
  if (typeof item === 'string') return { link: resolveScopedLink(item, scope) }
  if ('component' in item) return item
  const { children, link, prefix, items, ...rest } =
    item as NavbarGroupOptions & {
      base?: string
    } & Partial<NavItemWithLink>

  if (children !== undefined)
    warnDeprecatedThemeOption('navbar[*].children', 'Use `items` instead.')
  if (prefix !== undefined)
    warnDeprecatedThemeOption('navbar[*].prefix', 'Use `base` instead.')
  const normalizedItems = items ?? children

  if (!normalizedItems) {
    const { base: _base, ...linkItem } = rest as NavItemWithLink & {
      base?: string
    }

    return {
      ...linkItem,
      ...resolveNavbarLink(link, scope),
    }
  }
  const itemScope = resolveGroupScope(rest.base ?? prefix, scope)

  return {
    ...(rest as NavItemWithChildren),
    ...(prefix && rest.base == null ? { base: prefix } : {}),
    ...resolveNavbarLink(link, scope),
    items: normalizedItems.map((child) =>
      normalizeNavbarItem(child, itemScope),
    ),
  }
}

/**
 * Normalize the navbar config written in the classic theme syntax
 *
 * Supports string items, the deprecated `children` and `prefix` keys, and
 * `false` to hide the navbar.
 *
 * 归一化使用 classic 主题写法编写的导航栏配置
 *
 * 支持字符串条目、已废弃的 `children` 与 `prefix` 键，以及设为 `false` 隐藏导航栏。
 *
 * @param navbar - The navbar config to normalize / 需要归一化的导航栏配置
 * @param scope - The route scope of the navbar, the locale path by default /
 *   导航栏的路由范围，默认为语言路径
 * @returns The normalized navbar config / 归一化后的导航栏配置
 */
export const normalizeNavbar = (
  navbar: NavbarOptions | undefined,
  scope = '/',
): NavItem[] | false | undefined => {
  if (navbar == null || navbar === false) return navbar

  return navbar.map((item) => normalizeNavbarItem(item, scope))
}

/**
 * Resolve the appearance option from the classic color mode options
 *
 * 从 classic 的颜色模式配置解析外观选项
 *
 * @param config - The theme config / 主题配置
 * @returns The appearance option / 外观选项
 */
const resolveAppearance = (
  config: ThemeConfigInput,
): AppearanceOptions | undefined => {
  const { appearance, colorMode, colorModeSwitch } = config

  if (appearance !== undefined) return appearance
  if (colorMode === undefined && colorModeSwitch === undefined) return undefined
  // classic enables the switch by default
  if (colorModeSwitch === false) {
    if (colorMode === 'dark') return 'force-dark'
    if (colorMode === 'light') return false

    return 'force-auto'
  }
  // `appearance: true` keeps the switch and starts from the preferred color
  // scheme, it is the only shape that can represent the classic `auto` mode
  if (colorMode === 'dark') return 'dark'
  if (colorMode === 'light') return { initialValue: 'light' }

  return undefined
}

/**
 * Resolve the logo option from the classic logo options
 *
 * 从 classic 的 Logo 配置解析 Logo 选项
 *
 * @param config - The theme config / 主题配置
 * @returns The logo option / Logo 选项
 */
const resolveLogo = (config: ThemeConfigInput): ThemeableImage | undefined => {
  const { logo, logoAlt, logoDark } = config

  if (!isNonEmptyString(logoDark) && !isNonEmptyString(logoAlt)) return logo
  // a dark logo without a light one is the only logo the site has
  if (!logo) return isNonEmptyString(logoDark) ? logoDark : undefined

  if (typeof logo === 'string') {
    if (isNonEmptyString(logoDark)) {
      return {
        light: logo,
        dark: logoDark,
        ...(isNonEmptyString(logoAlt) ? { alt: logoAlt } : {}),
      }
    }

    return { src: logo, ...(isNonEmptyString(logoAlt) ? { alt: logoAlt } : {}) }
  }

  if ('light' in logo) {
    return {
      ...logo,
      ...(isNonEmptyString(logoDark) ? { dark: logoDark } : {}),
      ...(isNonEmptyString(logoAlt) ? { alt: logoAlt } : {}),
    }
  }

  if (isNonEmptyString(logoDark)) {
    return {
      light: logo.src,
      dark: logoDark,
      ...(isNonEmptyString(logoAlt ?? logo.alt)
        ? { alt: logoAlt ?? logo.alt }
        : {}),
    }
  }

  return {
    ...logo,
    ...(isNonEmptyString(logoAlt) ? { alt: logoAlt } : {}),
  }
}

/**
 * Expand a classic edit link pattern with the repository options
 *
 * The classic theme expands `:repo`, `:branch` and the directory prefix of
 * `:path` at runtime, while the client only replaces `:path`, so the pattern
 * has to be expanded before it reaches the client.
 *
 * 使用仓库配置展开 classic 的编辑链接模式
 *
 * Classic 主题会在运行时展开 `:repo`、`:branch` 以及 `:path` 的目录前缀，而客户端只会替换
 * `:path`，因此模式需要在传给客户端之前展开。
 *
 * @param pattern - The classic edit link pattern / classic 的编辑链接模式
 * @param docsRepo - The documentation repository / 文档仓库
 * @param docsBranch - The documentation branch / 文档仓库分支
 * @param docsDir - The documentation directory / 文档目录
 * @returns The expanded pattern / 展开后的模式
 */
const expandEditLinkPattern = (
  pattern: string,
  docsRepo: string,
  docsBranch?: string | null,
  docsDir?: string | null,
): string => {
  const repoLink = isLinkHttp(docsRepo)
    ? removeEndingSlash(docsRepo)
    : `https://github.com/${removeEndingSlash(docsRepo)}`
  // the classic theme treats an empty branch as unset and normalizes the
  // directory, so `''`, `'/'` and `'docs/'` all produce a valid path prefix
  const branch = isNonEmptyString(docsBranch) ? docsBranch : 'main'
  const dir = trimSlashes(docsDir ?? '')

  return pattern
    .replaceAll(':repo', repoLink)
    .replaceAll(':branch', branch)
    .replaceAll(':path', dir ? `${dir}/:path` : ':path')
}

/**
 * The classic edit link options inherited from the root theme config
 *
 * The locale config of the classic theme is merged with the root config at
 * runtime, so the edit link placeholders of a locale can be expanded with the
 * repository options of the root config.
 *
 * 从根主题配置继承的 classic 编辑链接配置
 *
 * Classic 主题的语言配置会在运行时与根配置合并，因此语言配置中的编辑链接占位符可以用根配置的仓库配置展开。
 */
interface InheritedEditLinkOptions {
  docsBranch?: string | null
  docsDir?: string | null
  docsRepo?: string | null
  editLink?: EditLink | boolean
  repo?: string | null
}

/**
 * Resolve the edit link option from the classic edit link options
 *
 * The classic theme builds the edit link from the repository options, the
 * normalized option keeps the same result with a static pattern.
 *
 * 从 classic 的编辑链接配置解析编辑链接选项
 *
 * Classic 主题会根据仓库配置生成编辑链接，归一化后的选项使用静态模式保持相同结果。
 *
 * @param config - The theme config / 主题配置
 * @param inherited - The classic edit link options inherited from the root
 *   config / 从根配置继承的 classic 编辑链接配置
 * @returns The edit link option / 编辑链接选项
 */
const resolveEditLink = (
  config: ThemeConfigInput,
  inherited?: InheritedEditLinkOptions,
): EditLink | boolean | undefined => {
  const { editLink, editLinkPattern, editLinkText } = config
  // the classic theme reads these options from the merged locale data, so the
  // values of the root config are used when the locale does not define them
  // an option that the locale defines, even as `null`, overrides the root
  // value instead of inheriting it
  const docsBranch =
    config.docsBranch === undefined ? inherited?.docsBranch : config.docsBranch
  const docsDir =
    config.docsDir === undefined ? inherited?.docsDir : config.docsDir
  const docsRepo =
    config.docsRepo === undefined ? inherited?.docsRepo : config.docsRepo
  const repo = config.repo === undefined ? inherited?.repo : config.repo
  const editRepo = docsRepo ?? repo
  // the classic `editLinkPattern` contains the repository placeholders, which
  // the client cannot expand, so they are expanded here at build time
  const classicPattern =
    isNonEmptyString(editLinkPattern) && isNonEmptyString(editRepo)
      ? expandEditLinkPattern(editLinkPattern, editRepo, docsBranch, docsDir)
      : editLinkPattern
  const pattern =
    classicPattern ??
    (isNonEmptyString(editRepo)
      ? getEditLinkPattern({
          repo: editRepo,
          ...(docsBranch ? { branch: docsBranch } : {}),
          ...(docsDir ? { dir: docsDir } : {}),
        })
      : undefined)
  // the locale inherits the edit link of the root config through the runtime
  // merge when it does not customize any edit link option itself, so it must
  // not synthesize a pattern of its own
  const hasOwnEditLinkOptions =
    editLink !== undefined ||
    editLinkPattern !== undefined ||
    editLinkText !== undefined ||
    config.docsBranch !== undefined ||
    config.docsDir !== undefined ||
    config.docsRepo !== undefined ||
    config.repo !== undefined
  const inheritedEditLink = inherited?.editLink

  if (inherited && !hasOwnEditLinkOptions) return undefined

  // the root config disables the edit link, a locale cannot enable it back by
  // only customizing the text or the repository options
  if (inheritedEditLink === false && editLink === undefined) return false

  if (editLink === false) return false
  // the locale only customizes the text, so it keeps the edit link of the
  // root config, including its pattern; a locale that provides a pattern
  // source of its own keeps the pattern built from its own options
  const hasOwnEditLinkPatternSource =
    editLinkPattern !== undefined ||
    config.docsRepo !== undefined ||
    config.repo !== undefined

  if (
    editLink === undefined &&
    isNonEmptyString(editLinkText) &&
    inheritedEditLink &&
    typeof inheritedEditLink === 'object' &&
    !hasOwnEditLinkPatternSource
  )
    return { ...inheritedEditLink, text: editLinkText }
  // classic shows the edit link by default, it only has a target when a
  // repository is configured
  if (editLink === true || editLink === undefined) {
    if (!pattern) return undefined

    return {
      pattern,
      ...(isNonEmptyString(editLinkText) ? { text: editLinkText } : {}),
    }
  }

  return isNonEmptyString(editLinkText)
    ? { ...editLink, text: editLink.text ?? editLinkText }
    : editLink
}

/**
 * Resolve the not found option from the classic not found options
 *
 * 从 classic 的 404 页配置解析 404 页选项
 *
 * @param config - The theme config / 主题配置
 * @returns The not found option / 404 页选项
 */
const resolveNotFound = (
  config: ThemeConfigInput,
): NotFoundOptions | undefined => {
  const { backToHome, home, notFound } = config
  const base: NotFoundOptions = Array.isArray(notFound)
    ? { quote: notFound[0] }
    : (notFound ?? {})
  const result: NotFoundOptions = { ...base }

  if (isNonEmptyString(backToHome) && result.linkText === undefined)
    result.linkText = backToHome
  if (isNonEmptyString(home) && result.link === undefined) result.link = home

  return Object.keys(result).length > 0 ? result : undefined
}

/**
 * Resolve the last updated option from the classic last updated options
 *
 * 从 classic 的最后更新配置解析最后更新选项
 *
 * @param config - The theme config / 主题配置
 * @returns The last updated option / 最后更新选项
 */
const resolveLastUpdated = (
  config: ThemeConfigInput,
): LastUpdatedOptions | boolean | undefined => {
  const { lastUpdated, lastUpdatedText } = config

  if (!isNonEmptyString(lastUpdatedText)) return lastUpdated
  if (lastUpdated === false) return false
  if (lastUpdated === true || lastUpdated === undefined)
    return { text: lastUpdatedText }

  return { ...lastUpdated, text: lastUpdatedText }
}

/**
 * Resolve the doc footer option from the classic prev/next options
 *
 * 从 classic 的上一页/下一页配置解析文档页脚选项
 *
 * @param config - The theme config / 主题配置
 * @returns The doc footer option / 文档页脚选项
 */
const resolveDocFooter = (config: ThemeConfigInput): DocFooter | undefined => {
  const { docFooter, next, prev } = config
  const result: DocFooter = { ...docFooter }

  if (prev !== undefined) result.prev = prev
  if (next !== undefined) result.next = next

  return Object.keys(result).length > 0 ? result : undefined
}

/**
 * Resolve the social links from the classic repository options
 *
 * The brand icon of the repository is shipped by the theme, so the link works
 * even when the site disables the icon plugin.
 *
 * 从 classic 的仓库配置解析社交链接
 *
 * 主题内置了仓库的品牌图标，因此即使站点禁用了图标插件，链接也能正常显示。
 *
 * @param config - The theme config / 主题配置
 * @returns The social links option / 社交链接选项
 */
const resolveSocialLinks = (
  config: ThemeConfigInput,
): SocialLink[] | undefined => {
  const { repo, repoLabel, socialLinks } = config
  const links: SocialLink[] = socialLinks ? [...socialLinks] : []

  if (!isNonEmptyString(repo))
    return socialLinks === undefined ? undefined : links
  const link = isLinkHttp(repo) ? repo : `https://github.com/${repo}`
  // the same link may have been written with a trailing slash
  const comparableLink = removeTrailingSlashes(link)

  if (links.some((item) => removeTrailingSlashes(item.link) === comparableLink))
    return links
  const repoType = resolveRepoType(repo)

  if (!repoType) {
    console.warn(
      `[theme-default] The \`repo\` option "${repo}" is not a supported repository. Add the link to \`socialLinks\` manually to display it.`,
    )

    return links
  }

  links.push({
    icon: { svg: REPO_ICONS[repoType] },
    link,
    // the classic theme labels the repository link with the repository type
    // when no label is configured
    ariaLabel: isNonEmptyString(repoLabel) ? repoLabel : repoType,
  })

  return links
}

/**
 * Resolve the Markdown plugin options from the classic plugin options
 *
 * 从 classic 的插件配置解析 Markdown 插件选项
 *
 * @param config - The theme config / 主题配置
 * @returns The Markdown plugin options / Markdown 插件选项
 */
const resolveMarkdownPlugins = (
  config: ThemeConfigInput,
): MarkdownPluginsOptions | undefined => {
  const { markdownPlugins, themePlugins } = config
  const result: MarkdownPluginsOptions = { ...markdownPlugins }

  if (!themePlugins) return result
  const setPlugin = (
    name: keyof MarkdownPluginsOptions,
    value: MarkdownPluginsOptions[keyof MarkdownPluginsOptions] | undefined,
  ): void => {
    if (value !== undefined && result[name] === undefined)
      (result as Record<string, unknown>)[name] = value
  }

  setPlugin('ext', themePlugins.markdownExt)
  setPlugin('hint', themePlugins.markdownHint ?? themePlugins.hint)
  setPlugin('linksCheck', themePlugins.linksCheck)
  setPlugin('raw', themePlugins.markdownRaw)
  setPlugin('shiki', themePlugins.shiki)
  setPlugin('tab', themePlugins.markdownTab ?? themePlugins.tab)

  return result
}

/**
 * Remove the classic Markdown plugin keys from the plugin options
 *
 * 从插件配置中移除 classic 的 Markdown 插件键
 *
 * @param plugins - The plugin options / 插件配置
 * @returns The plugin options without the classic Markdown keys / 不含 classic
 *   Markdown 键的插件配置
 */
const resolveThemePlugins = (
  plugins: ThemeConfigInput['themePlugins'],
): ThemePluginsOptions | undefined => {
  if (!plugins) return undefined
  const {
    hint: _hint,
    linksCheck: _linksCheck,
    markdownExt: _markdownExt,
    markdownHint: _markdownHint,
    markdownRaw: _markdownRaw,
    markdownTab: _markdownTab,
    prismjs: _prismjs,
    shiki: _shiki,
    tab: _tab,
    ...rest
  } = plugins

  if (plugins.icon !== undefined) {
    const icon = plugins.icon as { component?: unknown }

    if (icon.component !== undefined) {
      warnDeprecatedThemeOption(
        'themePlugins.icon.component',
        'The theme always uses its own `VPIcon` component.',
      )
    }
  }

  return rest
}

/**
 * Drop the deprecated language declaration of a locale config.
 *
 * The language of a locale is read from the `locales` option of the site, so
 * the theme config must not declare it any more.
 *
 * 丢弃语言配置中已废弃的语言声明。
 *
 * 语言由站点配置的 `locales` 读取，主题配置不再声明它。
 *
 * @param config - The normalized locale config / 归一化后的语言配置
 * @param localePath - The route locale path of the locale / 语言的路由语言路径
 * @returns The locale config without the deprecated `lang` / 不含已废弃 `lang` 的语言配置
 */
const stripDeprecatedLocaleLang = (
  config: ThemeConfig,
  localePath: string,
): ThemeConfig => {
  if ((config as ThemeConfig & { lang?: unknown }).lang === undefined)
    return config

  warnDeprecatedThemeOption(
    `locales['${localePath}'].lang`,
    'The language of a locale is read from the `locales` option of the site instead.',
  )

  return Object.fromEntries(
    Object.entries(config).filter(([key]) => key !== 'lang'),
  ) as ThemeConfig
}

/**
 * Normalize the theme config written in the classic theme syntax
 *
 * The classic options are mapped to their modern counterparts, every deprecated
 * option emits a warning once.
 *
 * 归一化使用 classic 主题写法编写的主题配置
 *
 * Classic 配置项会被映射到对应的现代配置项，每个已废弃的配置项只警告一次。
 *
 * @param config - The theme config / 主题配置
 * @param scope - The route scope of the config, the locale path by default /
 *   配置的路由范围，默认为语言路径
 * @param isLocale - Whether the config is the config of one locale /
 *   该配置是否为某个语言的配置
 * @param inheritedEditLinkOptions - The classic edit link options inherited
 *   from the root config / 从根配置继承的 classic 编辑链接配置
 * @returns The normalized theme config / 归一化后的主题配置
 */
export const normalizeThemeConfig = (
  config: ThemeConfigInput,
  scope = '/',
  isLocale = false,
  inheritedEditLinkOptions?: InheritedEditLinkOptions,
): ThemeConfig => {
  const {
    backToHome,
    colorMode,
    editLink: editLinkInput,
    colorModeSwitch,
    docsBranch,
    docsDir,
    docsRepo,
    editLinkPattern,
    editLinkText,
    home,
    lastUpdatedText,
    link,
    logoAlt,
    logoDark,
    locales,
    navbar: navbarInput,
    next,
    openInNewWindow,
    pageNavbarLabel,
    prev,
    repo,
    repoLabel,
    selectLanguageAriaLabel,
    selectLanguageName,
    selectLanguageText,
    sidebar: sidebarInput,
    sidebarDepth,
    themePlugins,
    toggleColorMode,
    toggleSidebar,
    ...rest
  } = config

  if (colorMode !== undefined)
    warnDeprecatedThemeOption('colorMode', 'Use `appearance` instead.')
  if (colorModeSwitch !== undefined)
    warnDeprecatedThemeOption('colorModeSwitch', 'Use `appearance` instead.')
  if (home !== undefined) {
    warnDeprecatedThemeOption(
      'home',
      'Use `logoLink` and `notFound.link` instead, and `type: home` for `home: true`.',
    )
  }
  if (pageNavbarLabel !== undefined || rest.navbarLabel !== undefined)
    warnDeprecatedThemeOption('navbarLabel', 'Use `navMenuLabel` instead.')
  // the link of a locale is deprecated: the language menu links to the route
  // locale path of the language, which is the key of the locale
  if (link !== undefined && (isLocale || scope !== '/')) {
    warnDeprecatedThemeOption(
      `locales['${scope}'].link`,
      'The language menu links to the route locale path of the language instead; use that path as the key of the locale.',
    )
  }
  if (logoDark !== undefined) {
    warnDeprecatedThemeOption(
      'logoDark',
      'Use `logo: { light, dark }` instead.',
    )
  }
  if (logoAlt !== undefined)
    warnDeprecatedThemeOption('logoAlt', 'Use `logo.alt` instead.')
  if (repo !== undefined) {
    warnDeprecatedThemeOption(
      'repo',
      'Use `socialLinks` with the brand icon of the repository instead.',
    )
  }
  if (repoLabel !== undefined) {
    warnDeprecatedThemeOption(
      'repoLabel',
      'Use `socialLinks[*].ariaLabel` instead.',
    )
  }
  if (selectLanguageText !== undefined) {
    warnDeprecatedThemeOption(
      'selectLanguageText',
      'Use `langMenuLabel` instead.',
    )
  }
  if (selectLanguageAriaLabel !== undefined) {
    warnDeprecatedThemeOption(
      'selectLanguageAriaLabel',
      'Use `langMenuLabel` instead.',
    )
  }
  if (selectLanguageName !== undefined) {
    warnDeprecatedThemeOption(
      'selectLanguageName',
      'Use `locales.<locale>.label` instead.',
    )
  }
  if (sidebarDepth !== undefined) {
    warnDeprecatedThemeOption(
      'sidebarDepth',
      'The theme no longer renders the page headers in the sidebar. Use `@vuepress/plugin-toc` instead.',
    )
  }
  if (editLinkText !== undefined)
    warnDeprecatedThemeOption('editLinkText', 'Use `editLink.text` instead.')

  if (editLinkPattern !== undefined) {
    warnDeprecatedThemeOption(
      'editLinkPattern',
      'Use `editLink.pattern` instead.',
    )
  }
  if (docsRepo !== undefined) {
    warnDeprecatedThemeOption(
      'docsRepo',
      'Use `getEditLinkPattern` with `editLink.pattern` instead.',
    )
  }
  if (docsBranch !== undefined) {
    warnDeprecatedThemeOption(
      'docsBranch',
      'Use `getEditLinkPattern` with `editLink.pattern` instead.',
    )
  }
  if (docsDir !== undefined) {
    warnDeprecatedThemeOption(
      'docsDir',
      'Use `getEditLinkPattern` with `editLink.pattern` instead.',
    )
  }
  if (lastUpdatedText !== undefined) {
    warnDeprecatedThemeOption(
      'lastUpdatedText',
      'Use `lastUpdated.text` instead.',
    )
  }
  if (backToHome !== undefined)
    warnDeprecatedThemeOption('backToHome', 'Use `notFound.linkText` instead.')

  if (openInNewWindow !== undefined) {
    warnDeprecatedThemeOption(
      'openInNewWindow',
      'Use `externalLinkIcon` instead, the label of the icon is built in.',
    )
  }
  if (toggleColorMode !== undefined) {
    warnDeprecatedThemeOption(
      'toggleColorMode',
      'Use `darkModeSwitchLabel` instead.',
    )
  }
  if (toggleSidebar !== undefined) {
    warnDeprecatedThemeOption(
      'toggleSidebar',
      'Use `sidebarMenuLabel` instead.',
    )
  }
  if (prev !== undefined)
    warnDeprecatedThemeOption('prev', 'Use `docFooter.prev` instead.')
  if (next !== undefined)
    warnDeprecatedThemeOption('next', 'Use `docFooter.next` instead.')
  if (themePlugins?.prismjs !== undefined) {
    warnDeprecatedThemeOption(
      'themePlugins.prismjs',
      'Prism is no longer bundled, install `@vuepress/plugin-prismjs` and disable `markdownPlugins.shiki` instead.',
    )
  }
  if (themePlugins?.hint !== undefined) {
    warnDeprecatedThemeOption(
      'themePlugins.hint',
      'Use `markdownPlugins.hint` instead.',
    )
  }
  if (themePlugins?.tab !== undefined) {
    warnDeprecatedThemeOption(
      'themePlugins.tab',
      'Use `markdownPlugins.tab` instead.',
    )
  }

  for (const key of [
    'linksCheck',
    'markdownExt',
    'markdownHint',
    'markdownRaw',
    'markdownTab',
    'shiki',
  ] as const) {
    if (themePlugins?.[key] !== undefined) {
      warnDeprecatedThemeOption(
        `themePlugins.${key}`,
        `Use \`markdownPlugins.${key.replace(/^markdown/u, '').replace(/^./u, (char) => char.toLowerCase())}\` instead.`,
      )
    }
  }
  const appearance = resolveAppearance({ ...rest, colorMode, colorModeSwitch })
  const logo = resolveLogo({
    ...rest,
    logoAlt,
    logoDark,
  })
  const editLink = resolveEditLink(
    {
      ...rest,
      editLink: editLinkInput,
      docsBranch,
      docsDir,
      docsRepo,
      editLinkPattern,
      editLinkText,
      repo,
    },
    inheritedEditLinkOptions,
  )
  const notFound = resolveNotFound({ ...rest, backToHome, home })
  const logoLink = rest.logoLink ?? (isNonEmptyString(home) ? home : undefined)
  const lastUpdated = resolveLastUpdated({ ...rest, lastUpdatedText })
  const docFooter = resolveDocFooter({ ...rest, next, prev })
  const socialLinks = resolveSocialLinks({ ...rest, repo, repoLabel })
  const markdownPlugins = resolveMarkdownPlugins({
    ...rest,
    themePlugins,
  })
  const normalizedPlugins = resolveThemePlugins(themePlugins)
  const navMenuLabel =
    rest.navMenuLabel ??
    [rest.navbarLabel, pageNavbarLabel].find((item) => isNonEmptyString(item))
  const langMenuLabel =
    rest.langMenuLabel ??
    [selectLanguageAriaLabel, selectLanguageText].find((item) =>
      isNonEmptyString(item),
    )
  // `selectLanguageText` is the menu button label, not the language name
  const label = isNonEmptyString(rest.label) ? rest.label : selectLanguageName

  return {
    ...rest,
    ...(appearance === undefined ? {} : { appearance }),
    ...(logo === undefined ? {} : { logo }),
    ...(editLink === undefined ? {} : { editLink }),
    ...(notFound === undefined ? {} : { notFound }),
    ...(logoLink === undefined ? {} : { logoLink }),
    ...(lastUpdated === undefined ? {} : { lastUpdated }),
    ...(docFooter === undefined ? {} : { docFooter }),
    ...(socialLinks === undefined ? {} : { socialLinks }),
    ...(markdownPlugins === undefined ||
    Object.keys(markdownPlugins).length === 0
      ? {}
      : { markdownPlugins }),
    ...(normalizedPlugins === undefined
      ? {}
      : { themePlugins: normalizedPlugins }),
    ...(navMenuLabel === undefined ? {} : { navMenuLabel }),
    ...(langMenuLabel === undefined ? {} : { langMenuLabel }),
    ...(rest.darkModeSwitchLabel === undefined && toggleColorMode !== undefined
      ? { darkModeSwitchLabel: toggleColorMode }
      : {}),
    ...(rest.sidebarMenuLabel === undefined && toggleSidebar !== undefined
      ? { sidebarMenuLabel: toggleSidebar }
      : {}),
    ...(label === undefined ? {} : { label }),
    ...(navbarInput === undefined
      ? {}
      : { navbar: normalizeNavbar(navbarInput, scope) }),
    ...(sidebarInput === undefined
      ? {}
      : { sidebar: normalizeSidebar(sidebarInput, scope) }),
    ...(locales === undefined
      ? {}
      : {
          locales: Object.fromEntries(
            Object.entries(locales).map(([key, value]) => [
              key,
              stripDeprecatedLocaleLang(
                normalizeThemeConfig(
                  stripSiteWideOptions(value, key),
                  key,
                  true,
                  {
                    docsBranch,
                    docsDir,
                    docsRepo,
                    editLink,
                    repo,
                  },
                ),
                key,
              ),
            ]),
          ),
        }),
  } as ThemeConfig
}
