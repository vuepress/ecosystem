import { Logger } from '@vuepress/helper'

import { PLUGIN_NAME } from '../constants.js'

/**
 * Logger instance of the plugin
 *
 * 插件的日志实例
 */
export const logger: Logger = new Logger(PLUGIN_NAME)
