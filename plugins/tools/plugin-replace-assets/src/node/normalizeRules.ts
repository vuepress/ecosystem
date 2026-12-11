import { isArray, isFunction } from '@vuepress/helper'

import { KNOWN_IMAGE_EXTENSIONS, KNOWN_MEDIA_EXTENSIONS } from './constants.js'
import type { ReplaceAssetsPluginOptions, ReplacementRule } from './types.js'

/**
 * Create the pattern of a built-in rule
 *
 * The pattern matches asset paths under `/<dir>/` with one of the given
 * extensions, and tolerates a query string.
 *
 * 创建内置规则的匹配模式
 *
 * 该模式匹配 `/<dir>/` 下具有指定扩展名的资源路径，并允许携带查询字符串。
 *
 * @param dir - The directory under the site root / 站点根目录下的目录
 * @param extensions - The file extensions to match / 要匹配的文件扩展名
 * @returns The pattern of the built-in rule / 内置规则的匹配模式
 */
export const createFindPattern = (dir: string, extensions: string[]): RegExp =>
  new RegExp(`^/${dir}/.*\\.(?:${extensions.join('|')})(\\?.*)?$`, 'u')

/**
 * Normalize replacement rules
 *
 * @param options - The plugin options to normalize / 要规范化的插件选项
 * @returns Normalized replacement rules / 规范化后的替换规则
 */
export const normalizeRules = (
  options?: ReplaceAssetsPluginOptions,
): ReplacementRule[] => {
  const normalized: ReplacementRule[] = []

  if (!options) return []

  if (typeof options === 'string' || isFunction(options)) {
    // oxlint-disable-next-line no-param-reassign
    options = {
      all: options,
    }
  }

  if (isArray(options)) {
    normalized.push(...options)
    return normalized
  }

  if ('find' in options) {
    if (options.find && options.replacement) normalized.push(options)
    return normalized
  }

  if (options.rules) {
    normalized.push(
      ...(isArray(options.rules) ? options.rules : [options.rules]),
    )
  }

  if (options.image || options.all) {
    normalized.push({
      find: createFindPattern('images', KNOWN_IMAGE_EXTENSIONS),
      replacement: options.image || options.all!,
    })
  }

  if (options.media || options.all) {
    normalized.push({
      find: createFindPattern('medias', KNOWN_MEDIA_EXTENSIONS),
      replacement: options.media || options.all!,
    })
  }

  return normalized
}
