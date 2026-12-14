import type { ComponentField } from './extractIconsFromComponents.js'
import { getComponentTagNames } from './getComponentTagNames.js'

/**
 * Get the tag names of the components of the component fields
 *
 * 获取组件属性中的组件的标签名
 *
 * The tag names are merged into one set, so that the elements of every scanned
 * component are kept when the content of a page is parsed once.
 *
 * 标签名会合并为一个集合，因此页面内容只解析一次时仍会保留每个被扫描组件的元素。
 *
 * @param fields - Component fields / 组件属性
 * @returns Tag names of the components, lowercased / 组件的标签名，已转为小写
 */
export const getComponentFieldsTagNames = (
  fields: readonly ComponentField[],
): Set<string> => {
  const tags = new Set<string>()

  for (const { component } of fields)
    for (const tag of getComponentTagNames(component)) tags.add(tag)

  return tags
}
