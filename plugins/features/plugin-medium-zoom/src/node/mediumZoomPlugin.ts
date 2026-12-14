import type { PluginFunction } from 'vuepress/core'
import { path } from 'vuepress/utils'

import { logger, PLUGIN_NAME } from './logger.js'
import type { MediumZoomPluginOptions } from './options.js'

const __dirname = import.meta.dirname

/**
 * VuePress plugin - medium-zoom
 *
 * VuePress 插件 - medium-zoom
 */
export const mediumZoomPlugin = (
  options: MediumZoomPluginOptions = {},
): PluginFunction => {
  const {
    selector = '[vp-content] > img, [vp-content] :not(a) > img',
    zoomOptions = {},
  } = options

  return (app) => {
    if (app.env.isDebug) logger.info('Options:', options)

    return {
      name: PLUGIN_NAME,

      clientConfigFile: path.resolve(__dirname, '../client/config.js'),

      define: {
        __MZ_SELECTOR__: selector,
        __MZ_ZOOM_OPTIONS__: zoomOptions,
      },
    }
  }
}
