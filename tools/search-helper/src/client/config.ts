import { defineClientConfig } from 'vuepress/client'
import type { ClientConfig } from 'vuepress/client'

import SearchBox from './components/SearchBox.js'
import SearchModal from './components/SearchModal.js'
import type { SearchClientConfig } from './define.js'
import { setSearchClientConfig } from './define.js'
import { injectSearchConfig } from './helpers/index.js'
import { terminateSearchWorker } from './utils/searchWorker.js'

/**
 * Create the client config of a search plugin.
 *
 * The config injects the search options into the app and registers the search
 * box component and the search modal.
 *
 * 创建搜索插件的客户端配置。
 *
 * 该配置会将搜索选项注入应用，并注册搜索框组件与搜索弹窗。
 *
 * @example
 *   import { createSearchClientConfig } from '@vuepress/search-helper/client'
 *
 *   export default createSearchClientConfig({
 *     options: __ORAMA_OPTIONS__,
 *     locales: __ORAMA_LOCALES__,
 *     customFieldConfig: __ORAMA_CUSTOM_FIELDS__,
 *     store,
 *     createDevWorker: () =>
 *       new Worker(new URL('worker/dev.js', import.meta.url), {
 *         type: 'module',
 *       }),
 *   })
 *
 * @param config - Config of the search client / 搜索客户端的配置
 * @returns Client config / 客户端配置
 */
export const createSearchClientConfig = (
  config: SearchClientConfig,
): ClientConfig => {
  setSearchClientConfig(config)

  return defineClientConfig({
    enhance({ app }) {
      injectSearchConfig(app)
      app.component('SearchBox', SearchBox)
    },
    rootComponents: [SearchModal],
  })
}

/**
 * Create the client config of a search plugin in dev mode.
 *
 * The previous shared worker is terminated before the new config is installed,
 * so that the next request creates a worker reading the updated index instead
 * of reusing the cached modules of the old one. The dev config of a plugin
 * self-accepts its module, so this function runs again whenever the generated
 * index registry or path store is rewritten.
 *
 * 在开发模式下创建搜索插件的客户端配置。
 *
 * 安装新配置前会终止之前的共享工作线程，因此下一次请求会创建读取最新索引的工作线程，而不会复用旧工作线程中缓存的模块。
 * 插件的开发配置会自接受模块更新，因此当生成的索引注册表或路径存储被重写时会再次执行该函数。
 *
 * @param config - Config of the search client / 搜索客户端的配置
 * @returns Client config / 客户端配置
 */
export const createSearchDevClientConfig = (
  config: SearchClientConfig,
): ClientConfig => {
  terminateSearchWorker()

  return createSearchClientConfig(config)
}
