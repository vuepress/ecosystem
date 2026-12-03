import { path, tinyglobby } from 'vuepress/utils'

import type { RegisterComponentsPluginOptions } from './registerComponentsPlugin.js'

export const getComponentsFromDir = async ({
  componentsDir,
  componentsPatterns,
  getComponentName,
}: Omit<Required<RegisterComponentsPluginOptions>, 'components'>): Promise<
  Record<string, string>
> => {
  if (!componentsDir) return {}

  // get all matched component files
  const componentsDirFiles = await tinyglobby.glob(componentsPatterns, {
    cwd: componentsDir,
  })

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
