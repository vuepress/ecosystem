import type { App } from 'vuepress/core'

import { getComponentsFromDir } from './getComponentsFromDir.js'
import type { RegisterComponentsPluginOptions } from './registerComponentsPlugin.js'

/**
 * Prepare the client config file that registers the components
 *
 * The file is written to the temp directory, and components from `options`
 * override the ones found in `componentsDir` when names collide.
 *
 * 准备用于注册组件的客户端配置文件
 *
 * 文件会写入临时目录；名称冲突时，`options` 中的组件会覆盖 `componentsDir` 中找到的组件。
 *
 * @param app - VuePress app instance / VuePress 应用实例
 * @param options - Resolved plugin options / 已解析的插件选项
 * @param identifier - Identifier of this plugin usage, appended to the filename
 *   / 本次插件使用的标识符，会附加到文件名
 * @returns The path of the generated client config file / 生成的客户端配置文件的路径
 */
export const prepareClientConfigFile = async (
  app: App,
  options: Required<RegisterComponentsPluginOptions>,
  identifier: string,
): Promise<string> => {
  // get components from directory
  const componentsFromDir = await getComponentsFromDir(options)

  // components from options will override components from dir
  // if they have the same component name
  const componentsMap: Record<string, string> = {
    ...componentsFromDir,
    ...options.components,
  }

  // client app enhance file content
  const content = `\
import { defineAsyncComponent } from 'vue'

export default {
  enhance: ({ app }) => {\
    ${Object.entries(componentsMap)
      .map(
        ([name, filepath]) => `
      app.component(${JSON.stringify(
        name,
      )}, defineAsyncComponent(() => import(${JSON.stringify(filepath)})))`,
      )
      .join('\n    ')}
  },
}
`

  // write temp file and return the file path
  return app.writeTemp(
    `register-components/clientConfig.${identifier}.js`,
    content,
  )
}
