import { fileURLToPath } from 'node:url'

import { path } from 'vuepress/utils'

/**
 * Get file path of a given module url
 *
 * The returned path is POSIX-style, so it can be safely embedded in generated
 * ESM strings.
 *
 * 获取给定模块 URL 的文件路径
 *
 * 返回的路径为 POSIX 风格，可以安全地嵌入生成的 ESM 字符串中。
 *
 * @example
 *   getModulePath('vue', import.meta)
 *
 * @param module - Module name / 模块名称
 * @param meta - Import meta object / 导入元数据对象
 * @returns Normalized POSIX-style file path / 标准化的 POSIX 风格文件路径
 */
// `path` is `upath`, whose methods normalize separators to `/`, so the result
// is POSIX-style on every platform.
export const getModulePath = (module: string, meta: ImportMeta): string =>
  path.normalize(fileURLToPath(meta.resolve(module)))
