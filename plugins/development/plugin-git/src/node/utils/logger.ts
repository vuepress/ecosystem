import { Logger } from '@vuepress/helper'

/**
 * Name of the git plugin
 *
 * Git 插件名称
 */
export const PLUGIN_NAME = '@vuepress/plugin-git'
/**
 * Logger of the git plugin
 *
 * Git 插件的日志记录器
 */
export const logger: Logger = new Logger(PLUGIN_NAME)
