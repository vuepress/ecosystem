import { watch } from 'chokidar'
import type { Plugin } from 'vuepress/core'
import { hash, path } from 'vuepress/utils'

import { createMatcher } from './createMatcher.js'
import { prepareClientConfigFile } from './prepareClientConfigFile.js'

/**
 * Options of `@vuepress/plugin-register-components`
 *
 * `@vuepress/plugin-register-components` 的选项
 */
export interface RegisterComponentsPluginOptions {
  /**
   * Components to register, mapping component names to their file paths
   *
   * 要注册的组件，将组件名映射到组件文件路径
   *
   * These components take precedence over the ones found in `componentsDir`
   * when the names are the same.
   *
   * 名称相同时，这些组件优先于 `componentsDir` 中找到的组件。
   *
   * @default {}
   */
  components?: Record<string, string>

  /**
   * Absolute path to the components directory
   *
   * 组件目录的绝对路径
   *
   * All component files matched by `componentsPatterns` in this directory are
   * registered automatically.
   *
   * 该目录中所有被 `componentsPatterns` 匹配的组件文件都会被自动注册。
   *
   * @default null
   */
  componentsDir?: string | null

  /**
   * Patterns to match component files using
   * [tinyglobby](https://github.com/SuperchupuDev/tinyglobby)
   *
   * 使用 [tinyglobby](https://github.com/SuperchupuDev/tinyglobby) 匹配组件文件的模式
   *
   * The patterns are relative to `componentsDir`.
   *
   * 模式相对于 `componentsDir`。
   *
   * @default ['**\/*.vue']
   */
  componentsPatterns?: string[]

  /**
   * A function to get the component name from the filename
   *
   * 从文件名获取组件名的函数
   *
   * @default (filename) => path.trimExt(filename.replaceAll(/\/|\\/gu, '-'))
   */
  getComponentName?: (filename: string) => string
}

/**
 * Register components globally
 *
 * 全局注册组件
 *
 * The plugin can be used multiple times, each usage writes its own client
 * config file.
 *
 * 该插件可以多次使用，每次使用都会写入各自的客户端配置文件。
 *
 * @example
 *   import { registerComponentsPlugin } from '@vuepress/plugin-register-components'
 *   import { path } from 'vuepress/utils'
 *
 *   const __dirname = import.meta.dirname
 *
 *   export default {
 *     plugins: [
 *       registerComponentsPlugin({
 *         componentsDir: path.resolve(__dirname, './components'),
 *       }),
 *     ],
 *   }
 */
/*
 * `hash` stringifies a function from its source, so two plugin instances that
 * create `getComponentName` from the same factory with different captured
 * values would get the same hash and overwrite the temp file of each other.
 * The identity of the function is used instead. The ids are local to this
 * module instance, which is enough to keep plugin instances apart.
 */
const functionIds = new WeakMap<(filename: string) => string, number>()
let nextFunctionId = 0

const getFunctionId = (fn: (filename: string) => string): number => {
  const existing = functionIds.get(fn)

  if (existing !== undefined) return existing

  nextFunctionId += 1
  functionIds.set(fn, nextFunctionId)

  return nextFunctionId
}

export const registerComponentsPlugin = ({
  components = {},
  componentsDir = null,
  componentsPatterns = ['**/*.vue'],
  getComponentName = (filename) =>
    path.trimExt(filename.replaceAll(/\/|\\/gu, '-')),
}: RegisterComponentsPluginOptions = {}): Plugin => {
  const options = {
    components,
    componentsDir,
    componentsPatterns,
    getComponentName,
  }

  // use options hash as the identifier of client app enhance file
  // to avoid conflicts when using this plugin multiple times
  const optionsHash = hash({
    ...options,
    getComponentName: getFunctionId(getComponentName),
  })

  return {
    name: '@vuepress/plugin-register-components',

    multiple: true,

    clientConfigFile: (app) =>
      prepareClientConfigFile(app, options, optionsHash),

    onWatched: (app, watchers) => {
      if (componentsDir) {
        const matcher = createMatcher(componentsPatterns)
        const componentsWatcher = watch('.', {
          cwd: componentsDir,
          ignoreInitial: true,
          ignored: (filepath, stats) =>
            Boolean(stats?.isFile()) &&
            !matcher(path.relative(componentsDir, filepath)),
        })
        componentsWatcher.on('add', () => {
          void prepareClientConfigFile(app, options, optionsHash)
        })
        componentsWatcher.on('unlink', () => {
          void prepareClientConfigFile(app, options, optionsHash)
        })
        watchers.push(componentsWatcher)
      }
    },
  }
}
