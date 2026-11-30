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
 * Sort the items by their normalized `order`
 *
 * Positive orders are sorted in ascending order before the items without order,
 * negative orders are sorted in ascending order after them.
 *
 * 按条目的规范化 `order` 排序
 *
 * 正数按升序排在未设置顺序的条目之前，负数按升序排在它们之后。
 *
 * @param infoA - First sidebar item / 第一个侧边栏条目
 * @param infoB - Second sidebar item / 第二个侧边栏条目
 * @returns The comparison result / 比较结果
 */
export const sidebarOrderSorter = (
  infoA: SidebarInfo,
  infoB: SidebarInfo,
): number => {
  // itemA order is absent
  if (infoA.order == null) {
    // both item do not have orders
    if (infoB.order == null) return 0

    // itemA order is absent while itemB order is present
    return infoB.order
  }

  // itemA order is present while itemB order is absent
  if (infoB.order == null) return -infoA.order

  // now we are sure both orders exist

  // itemA order is positive
  if (infoA.order > 0) {
    // both orders are positive
    if (infoB.order > 0) return infoA.order - infoB.order

    // infoA.order is positive while infoB.order is negative
    return -1
  }

  // both orders are negative
  if (infoB.order < 0) return infoA.order - infoB.order

  // infoA.order is negative while infoB.order is positive
  return 1
}

/**
 * Sort the items by their normalized `date` in ascending order
 *
 * 按条目的规范化 `date` 升序排序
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
  info.type === 'file' ? info.filename.replace(/\.md$/u, '') : info.dirname

/**
 * Sort the items by their file or directory name
 *
 * Files are sorted before directories with the same name.
 *
 * 按文件或目录名排序
 *
 * 同名时文件排在目录之前。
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
