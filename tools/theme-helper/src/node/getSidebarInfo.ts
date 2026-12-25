import type { Page } from 'vuepress/core'

import type {
  SidebarDirInfo,
  SidebarFileInfo,
  SidebarFrontmatter,
  SidebarInfo,
  SidebarSorterFunction,
} from '../shared/index.js'
import { getStructureInfo } from './getStructureInfo.js'
import type { StructureInfo } from './getStructureInfo.js'
import { getTitleFromFilename } from './getTitleFromFilename.js'

/**
 * Options of `getSidebarInfo`
 *
 * `getSidebarInfo` 的选项
 */
export interface SidebarInfoOptions {
  /**
   * Pages of the site
   *
   * 站点的页面
   */
  pages: Page[]

  /**
   * Sorters of the sidebar items
   *
   * 侧边栏条目的排序器
   */
  sorters: SidebarSorterFunction[]

  /**
   * File path scope, should end with a slash and have no leading slash, e.g.
   * `guide/` or an empty string for the root directory
   *
   * 文件路径范围，应以斜线结尾且不以斜线开头，例如 `guide/`，根目录为空字符串
   */
  scope: string
}

type SidebarPage = Page<Record<string, unknown>, SidebarFrontmatter>

// both files are published as the index of their directory, `README.md` is
// preferred when a directory contains both of them
const INDEX_FILE_NAMES = ['readme.md', 'index.md']

/**
 * Whether a file is the index page of its directory
 *
 * VuePress publishes both `README.md` and `index.md` as the index of a
 * directory, resolving them to the path of the directory.
 *
 * 判断文件是否为所在目录的索引页
 *
 * VuePress 会将 `README.md` 和 `index.md` 都作为目录的索引页发布，解析为目录的路径。
 *
 * @example
 *   import { isIndexFile } from '@vuepress/theme-helper'
 *
 *   isIndexFile('README.md') // true
 *
 * @param filename - Name of the file / 文件名
 * @returns Whether the file is a directory index / 文件是否为目录索引页
 */
export const isIndexFile = (filename: string): boolean =>
  INDEX_FILE_NAMES.includes(filename.toLowerCase())

// the names are tested in order, so that `README.md` wins over `index.md`
const findIndexFile = (
  children: StructureInfo[],
): StructureInfo | undefined => {
  for (const name of INDEX_FILE_NAMES) {
    const indexFile = children.find(
      (child) => child.type === 'file' && child.filename.toLowerCase() === name,
    )

    if (indexFile) return indexFile
  }

  return undefined
}

/**
 * Normalize a frontmatter date to a `Date` instance
 *
 * @param value - Date value of the frontmatter / frontmatter 的日期值
 * @returns The normalized date, `undefined` when it is invalid / 规范化后的日期，无效时为
 *   `undefined`
 */
const normalizeDate = (value?: Date | string): Date | undefined => {
  if (value == null) return undefined

  const date = value instanceof Date ? value : new Date(value)

  return Number.isNaN(date.getTime()) ? undefined : date
}

const sortItems = (
  items: SidebarInfo[],
  sorters: SidebarSorterFunction[],
): SidebarInfo[] =>
  items.sort((infoA, infoB) => {
    for (const sorter of sorters) {
      const result = sorter(infoA, infoB)

      if (result !== 0) return result
    }

    return 0
  })

// the page map is built once per `getSidebarInfo` call instead of once per
// directory, and it is not shared between calls: the dev server mutates the
// pages array in place when a page is added, changed or removed, so a map
// cached across calls would serve stale pages
interface SidebarInfoContext {
  pageMap: Map<string, SidebarPage>
  scope: string
  sorters: SidebarSorterFunction[]
}

const getSidebarChildrenInfo = (
  { pageMap, scope, sorters }: SidebarInfoContext,
  children: ReturnType<typeof getStructureInfo>,
): SidebarInfo[] =>
  sortItems(
    children
      .map((item) =>
        // oxlint-disable-next-line no-use-before-define
        getSidebarInfoFromStructure({ pageMap, scope, sorters }, item),
      )
      .filter((item): item is SidebarInfo => item != null),
    sorters,
  )

// oxlint-disable-next-line complexity
const getSidebarInfoFromStructure = (
  { pageMap, scope, sorters }: SidebarInfoContext,
  info: ReturnType<typeof getStructureInfo>[number],
): SidebarInfo | null => {
  // handle file
  if (info.type === 'file') {
    const page = pageMap.get(`${scope}${info.path}`)

    if (!page) return null

    if (page.frontmatter.index === false) return null

    const date = normalizeDate(page.frontmatter.date)
    const { icon } = page.frontmatter

    const fileInfo: SidebarFileInfo = {
      type: 'file',
      filename: info.filename,

      text: page.frontmatter.shortTitle ?? page.title,
      link: page.path,
      ...(icon ? { icon } : {}),
      order: page.frontmatter.order ?? null,
      ...(date ? { date } : {}),

      pageData: page.data,
    }

    return fileInfo
  }

  // handle dir

  const indexFile = findIndexFile(info.children)

  if (indexFile) {
    const indexPage = pageMap.get(`${scope}${indexFile.path}`)

    if (indexPage) {
      // get dir information
      const dirOptions = indexPage.frontmatter.dir

      if (dirOptions?.index === false) return null

      const text =
        dirOptions?.text ?? indexPage.frontmatter.shortTitle ?? indexPage.title
      const icon = dirOptions?.icon ?? indexPage.frontmatter.icon
      const date = normalizeDate(indexPage.frontmatter.date)
      const collapsible = dirOptions?.collapsible ?? true
      const expanded = collapsible && dirOptions?.expanded === true

      const dirInfo: SidebarDirInfo = {
        type: 'dir',
        dirname: info.dirname,
        children: getSidebarChildrenInfo(
          { pageMap, scope, sorters },
          dirOptions?.link
            ? info.children.filter(
                // the index page becomes the link of the group, whichever
                // index file a directory provides
                (item) => item.type !== 'file' || !isIndexFile(item.filename),
              )
            : info.children,
        ),

        text,
        link: dirOptions?.link ? indexPage.path : undefined,
        ...(icon ? { icon } : {}),
        order: dirOptions?.order ?? null,
        ...(date ? { date } : {}),

        collapsible,
        expanded,

        pageData: indexPage.data,
      }

      return dirInfo
    }
  }

  const dirInfo: SidebarDirInfo = {
    type: 'dir',
    dirname: info.dirname,
    children: getSidebarChildrenInfo(
      { pageMap, scope, sorters },
      info.children,
    ),

    text: getTitleFromFilename(info.dirname),
    order: null,

    collapsible: true,
    expanded: false,

    pageData: null,
  }

  return dirInfo
}

/**
 * Get the normalized sidebar information of the pages inside a scope from the
 * file structure
 *
 * The frontmatter fields read by this function are documented in
 * `SidebarFrontmatter`. They are the default conventions, a theme can read any
 * other frontmatter in its own getters.
 *
 * 根据文件结构获取范围内页面的规范化侧边栏信息
 *
 * 此函数读取的 frontmatter 字段记录在 `SidebarFrontmatter` 中，它们只是默认约定，主题可以在自己的获取器中读取任何其它
 * frontmatter。
 *
 * @example
 *   import { getSidebarInfo, getSidebarSorter } from '@vuepress/theme-helper'
 *
 *   const info = getSidebarInfo({
 *     pages: app.pages,
 *     sorters: getSidebarSorter('date-desc'),
 *     scope: 'guide/',
 *   })
 *
 * @param options - Options of the function / 函数的选项
 * @returns The normalized sidebar information / 规范化后的侧边栏信息
 */
export const getSidebarInfo = ({
  pages,
  sorters,
  scope,
}: SidebarInfoOptions): SidebarInfo[] => {
  // the frontmatter of the page is typed as `Record<string, unknown>`, so the
  // pages are narrowed to the frontmatter shape of the sidebar
  const sidebarPages = pages as unknown as SidebarPage[]

  const pageMap = new Map(
    sidebarPages.map((page) => [page.filePathRelative ?? '', page]),
  )

  return sortItems(
    getStructureInfo(pages, scope)
      .map((info) =>
        getSidebarInfoFromStructure({ pageMap, scope, sorters }, info),
      )
      .filter((item): item is SidebarInfo => item != null),
    sorters,
  )
}
