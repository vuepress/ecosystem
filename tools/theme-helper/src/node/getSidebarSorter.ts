import { isArray, isFunction, isString, keys } from '@vuepress/helper'

import type {
  SidebarInfo,
  SidebarSorter,
  SidebarSorterFunction,
} from '../shared/index.js'
import { isIndexFile } from './getSidebarInfo.js'

/**
 * Put the index page of a directory in front of the other items
 *
 * Both `README.md` and `index.md` are the index page of their directory.
 *
 * 将目录的索引页排在其它条目之前
 *
 * `README.md` 与 `index.md` 都是目录的索引页。
 *
 * @example
 *   import { sidebarReadmeSorter } from '@vuepress/theme-helper'
 *
 *   infos.sort(sidebarReadmeSorter)
 *
 * @param infoA - First sidebar item / 第一个侧边栏条目
 * @param infoB - Second sidebar item / 第二个侧边栏条目
 * @returns The comparison result / 比较结果
 */
export const sidebarReadmeSorter = (
  infoA: SidebarInfo,
  infoB: SidebarInfo,
): number => {
  const isIndexA = infoA.type === 'file' && isIndexFile(infoA.filename)
  const isIndexB = infoB.type === 'file' && isIndexFile(infoB.filename)

  if (isIndexA === isIndexB) return 0

  return isIndexA ? -1 : 1
}

/**
 * Split the items into positive, unset and negative order groups
 *
 * 把条目分为正数、未设置与负数三个顺序分组
 *
 * @param order - The order of the item / 条目的顺序
 * @returns The group of the order / 顺序分组
 */
const getOrderGroup = (order: number | null | undefined): number => {
  if (order == null || order === 0) return 1

  return order > 0 ? 0 : 2
}

/**
 * Sort the items by their normalized `order`
 *
 * Positive orders are sorted in ascending order before the items without order,
 * negative orders are sorted in ascending order after them, `0` is treated as
 * "no order".
 *
 * 按条目的规范化 `order` 排序
 *
 * 正数按升序排在未设置顺序的条目之前，负数按升序排在它们之后，`0` 视作未设置顺序。
 *
 * @example
 *   import { sidebarOrderSorter } from '@vuepress/theme-helper'
 *
 *   infos.sort(sidebarOrderSorter)
 *
 * @param infoA - First sidebar item / 第一个侧边栏条目
 * @param infoB - Second sidebar item / 第二个侧边栏条目
 * @returns The comparison result / 比较结果
 */
export const sidebarOrderSorter = (
  infoA: SidebarInfo,
  infoB: SidebarInfo,
): number => {
  const groupA = getOrderGroup(infoA.order)
  const groupB = getOrderGroup(infoB.order)

  if (groupA !== groupB) return groupA - groupB

  // items within the same group keep their original order
  if (groupA === 1) return 0

  return infoA.order! - infoB.order!
}

/**
 * Sort the items by their normalized `date` in ascending order
 *
 * 按条目的规范化 `date` 升序排序
 *
 * @example
 *   import { sidebarDateSorter } from '@vuepress/theme-helper'
 *
 *   infos.sort(sidebarDateSorter)
 *
 * @param infoA - First sidebar item / 第一个侧边栏条目
 * @param infoB - Second sidebar item / 第二个侧边栏条目
 * @returns The comparison result / 比较结果
 */
export const sidebarDateSorter = (
  infoA: SidebarInfo,
  infoB: SidebarInfo,
): number => {
  if (infoA.date) {
    if (infoB.date) return infoA.date.getTime() - infoB.date.getTime()

    return -1
  }

  if (infoB.date) return 1

  return 0
}

/**
 * Sort the items by their normalized `date` in descending order
 *
 * 按条目的规范化 `date` 降序排序
 *
 * @example
 *   import { sidebarDateDescSorter } from '@vuepress/theme-helper'
 *
 *   infos.sort(sidebarDateDescSorter)
 *
 * @param infoA - First sidebar item / 第一个侧边栏条目
 * @param infoB - Second sidebar item / 第二个侧边栏条目
 * @returns The comparison result / 比较结果
 */
export const sidebarDateDescSorter = (
  infoA: SidebarInfo,
  infoB: SidebarInfo,
): number => {
  if (infoA.date) {
    if (infoB.date) return infoB.date.getTime() - infoA.date.getTime()

    return -1
  }

  if (infoB.date) return 1

  return 0
}

const getFilename = (info: SidebarInfo): string =>
  info.type === 'file' ? info.filename.replace(/\.md$/iu, '') : info.dirname

/**
 * Sort the items by their file or directory name
 *
 * Files are sorted before directories with the same name.
 *
 * 按文件或目录名排序
 *
 * 同名时文件排在目录之前。
 *
 * @example
 *   import { sidebarFilenameSorter } from '@vuepress/theme-helper'
 *
 *   infos.sort(sidebarFilenameSorter)
 *
 * @param infoA - First sidebar item / 第一个侧边栏条目
 * @param infoB - Second sidebar item / 第二个侧边栏条目
 * @returns The comparison result / 比较结果
 */
export const sidebarFilenameSorter = (
  infoA: SidebarInfo,
  infoB: SidebarInfo,
): number => {
  const result = getFilename(infoA).localeCompare(
    getFilename(infoB),
    undefined,
    {
      numeric: true,
      sensitivity: 'accent',
    },
  )

  if (result !== 0) return result

  if (infoA.type === 'file' && infoB.type === 'dir') return -1
  if (infoA.type === 'dir' && infoB.type === 'file') return 1

  return 0
}

/**
 * Sort the items by their text
 *
 * 按条目文本排序
 *
 * @example
 *   import { sidebarTitleSorter } from '@vuepress/theme-helper'
 *
 *   infos.sort(sidebarTitleSorter)
 *
 * @param infoA - First sidebar item / 第一个侧边栏条目
 * @param infoB - Second sidebar item / 第二个侧边栏条目
 * @returns The comparison result / 比较结果
 */
export const sidebarTitleSorter = (
  infoA: SidebarInfo,
  infoB: SidebarInfo,
): number =>
  infoA.text.localeCompare(infoB.text, undefined, {
    numeric: true,
  })

const sortKeyMap: Record<string, SidebarSorterFunction> = {
  'readme': sidebarReadmeSorter,
  'order': sidebarOrderSorter,
  'date': sidebarDateSorter,
  'date-desc': sidebarDateDescSorter,
  'filename': sidebarFilenameSorter,
  'title': sidebarTitleSorter,
}

const availableKeywords = keys(sortKeyMap)

/**
 * Get the sorter functions from the sidebar sorter option
 *
 * The `readme`, `order`, `title` and `filename` sorters are used by default.
 *
 * 从侧边栏排序器选项中获取排序函数
 *
 * 默认使用 `readme`、`order`、`title` 和 `filename` 排序器。
 *
 * @example
 *   import { getSidebarSorter } from '@vuepress/theme-helper'
 *
 *   const sorters = getSidebarSorter(['readme', 'order'])
 *
 * @param sorter - Sorter option / 排序器选项
 * @returns The sorter functions / 排序函数
 */
export const getSidebarSorter = (
  sorter?: SidebarSorter,
): SidebarSorterFunction[] => {
  if (isString(sorter) && availableKeywords.includes(sorter))
    return [sortKeyMap[sorter]]

  if (isFunction(sorter)) return [sorter]

  if (isArray(sorter)) {
    const result = sorter
      .map((item) => (isString(item) ? sortKeyMap[item] : item))
      .filter((item) => isFunction(item))

    if (result.length > 0) return result
  }

  return [
    sidebarReadmeSorter,
    sidebarOrderSorter,
    sidebarTitleSorter,
    sidebarFilenameSorter,
  ]
}
