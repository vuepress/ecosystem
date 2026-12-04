import fs from 'node:fs/promises'
import path from 'node:path'
import process from 'node:process'

import { entries } from '@vuepress/helper'
import { parseTsconfig } from 'get-tsconfig'
import type { TsConfigJsonResolved } from 'get-tsconfig'

/**
 * TypeScript paths mapping configuration
 *
 * TypeScript 路径映射配置
 */
export type TypeScriptPaths = Record<string, string[]>

/**
 * Resolve TypeScript paths from the `tsconfig.json` of the working directory
 *
 * 从工作目录的 `tsconfig.json` 解析 TypeScript 路径
 *
 * The tsconfig file is parsed by `get-tsconfig`, which supports JSONC syntax
 * and resolves `extends` chains. Paths are resolved against `baseUrl` when it
 * is set, otherwise against the directory of the tsconfig file.
 *
 * 由 `get-tsconfig` 解析 tsconfig 文件，支持 JSONC 语法并解析 `extends` 继承链。 设置了 `baseUrl`
 * 时相对于 `baseUrl` 解析路径，否则相对于 tsconfig 文件所在目录解析。
 *
 * @example
 *   const paths = await resolveTypeScriptPaths()
 *   console.log(paths) // { "@/*": ["/src/*"] }
 *
 * @returns The resolved paths configuration or null if not found /
 *   解析的路径配置，如果未找到则返回 null
 */
export const resolveTypeScriptPaths =
  async (): Promise<TypeScriptPaths | null> => {
    const tsconfigPath = path.join(process.cwd(), 'tsconfig.json')

    let tsconfig: TsConfigJsonResolved
    try {
      await fs.access(tsconfigPath)
      tsconfig = parseTsconfig(tsconfigPath)
    } catch {
      return null
    }

    const { baseUrl, paths } = tsconfig.compilerOptions ?? {}
    if (!paths) return null

    const resolveDir = baseUrl
      ? path.resolve(path.dirname(tsconfigPath), baseUrl)
      : path.dirname(tsconfigPath)

    return entries(paths).reduce<TypeScriptPaths>((result, [key, value]) => {
      result[key] = value.map((item) => path.resolve(resolveDir, item))

      return result
    }, {})
  }
