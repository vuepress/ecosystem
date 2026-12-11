import { path, tinyglobby } from 'vuepress/utils'

import type { RegisterComponentsPluginOptions } from './registerComponentsPlugin.js'

/**
 * Get components from the components directory
 *
 * Returns a map from component name to the absolute component file path.
 *
 * 从组件目录获取组件
 *
 * 返回从组件名到组件文件绝对路径的映射。
 *
 * @param options - Resolved plugin options without `components` / 不含
 *   `components` 的已解析插件选项
 * @returns Map from component name to file path / 从组件名到文件路径的映射
 * @throws {Error} If `getComponentName` produces the same name for two files /
 *   当 `getComponentName` 为两个文件生成相同名称时抛出
 */
export const getComponentsFromDir = async ({
  componentsDir,
  componentsPatterns,
  getComponentName,
}: Omit<Required<RegisterComponentsPluginOptions>, 'components'>): Promise<
  Record<string, string>
> => {
  if (!componentsDir) return {}

  // get all matched component files in a deterministic order
  const componentsDirFiles = (
    await tinyglobby.glob(componentsPatterns, {
      cwd: componentsDir,
    })
  ).sort()

  // transform files to name => filepath map
  const componentsMap = new Map<string, string>()

  for (const filename of componentsDirFiles) {
    const name = getComponentName(filename)
    const filepath = path.resolve(componentsDir, filename)
    const existingFilepath = componentsMap.get(name)

    // component names must be unique, otherwise one of the files would
    // silently override the other
    if (existingFilepath !== undefined) {
      throw new Error(
        `Duplicate component name "${name}" generated for "${existingFilepath}" and "${filepath}". ` +
          'Please make sure that `getComponentName` returns a unique name for every component file.',
      )
    }

    componentsMap.set(name, filepath)
  }

  return Object.fromEntries(componentsMap)
}
