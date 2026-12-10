import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

import type { TwoslashShikiReturn, TwoslashTypesCache } from '@shikijs/twoslash'
import type { TwoslashExecuteOptions } from 'twoslash'
import { hash as createHash } from 'vuepress/utils'

/**
 * Options for the file system twoslash types cache
 *
 * 文件系统 twoslash 类型缓存的选项
 */
export interface FileSystemTypeResultCacheOptions {
  /**
   * The directory to store the cache files
   *
   * 存储缓存文件的目录
   */
  dir: string
}

/**
 * Resolve the cache file path for a twoslash execution
 *
 * 解析一次 twoslash 执行的缓存文件路径
 *
 * The code, the language and the execution options are all part of the cache
 * key, so that the same code executed with different settings does not hit a
 * stale entry.
 *
 * 代码、语言与执行选项都会参与缓存键，避免同一段代码在不同配置下命中过期结果。
 *
 * @param dir - The directory to store the cache files / 存储缓存文件的目录
 * @param code - The source code / 源代码
 * @param lang - The language of the source code / 源代码的语言
 * @param options - The twoslash execute options / Twoslash 执行选项
 * @returns The absolute path of the cache file / 缓存文件的绝对路径
 */
const resolveCacheFilePath = (
  dir: string,
  code: string,
  lang?: string,
  options?: TwoslashExecuteOptions,
): string =>
  path.join(
    dir,
    `${createHash(JSON.stringify([code, lang ?? null, options ?? null]))}.json`,
  )

/**
 * Create a file system types cache for twoslash
 *
 * 为 twoslash 创建文件系统类型缓存
 *
 * @example
 *   const cache = createFileSystemTypesCache({
 *     dir: path.join(process.cwd(), '.cache', 'twoslash'),
 *   })
 *
 * @param options - Cache options / 缓存选项
 * @param options.dir - The directory to store the cache files / 存储缓存文件的目录
 * @returns Twoslash types cache / Twoslash 类型缓存
 */
export const createFileSystemTypesCache = ({
  dir,
}: FileSystemTypeResultCacheOptions): TwoslashTypesCache => ({
  init(): void {
    mkdirSync(dir, { recursive: true })
  },

  /**
   * Read the cached result for given code, language and options
   *
   * 读取给定代码、语言与选项的缓存结果
   *
   * A missing, corrupted or partially written cache file returns `null`, so
   * that a broken cache never breaks the build.
   *
   * 缓存文件缺失、损坏或写入不完整时返回 `null`，避免损坏的缓存导致构建失败。
   *
   * @param code - The code to read cache for / 要读取缓存的代码
   * @param lang - The language of the code / 代码的语言
   * @param options - The twoslash execute options / Twoslash 执行选项
   * @returns Cached result or null if not found or unreadable /
   *   缓存结果，未找到或无法读取时返回 null
   */
  read(code, lang, options): TwoslashShikiReturn | null {
    const filePath = resolveCacheFilePath(dir, code, lang, options)
    if (!existsSync(filePath)) return null

    try {
      return JSON.parse(readFileSync(filePath, 'utf-8')) as TwoslashShikiReturn
    } catch {
      return null
    }
  },

  /**
   * Write cache for given code, language and options
   *
   * 为给定代码、语言与选项写入缓存
   *
   * @param code - The code to write cache for / 要写入缓存的代码
   * @param data - The result to cache / 要缓存的结果
   * @param lang - The language of the code / 代码的语言
   * @param options - The twoslash execute options / Twoslash 执行选项
   */
  write(code, data, lang, options): void {
    const filePath = resolveCacheFilePath(dir, code, lang, options)
    writeFileSync(filePath, JSON.stringify(data), 'utf-8')
  },
})
