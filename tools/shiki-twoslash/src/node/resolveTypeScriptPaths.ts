import fs from 'node:fs/promises'
import { createRequire } from 'node:module'
import path from 'node:path'
import process from 'node:process'

import { entries } from '@vuepress/helper'

/**
 * TypeScript paths mapping configuration
 *
 * TypeScript 路径映射配置
 */
export type TypeScriptPaths = Record<string, string[]>

interface RawCompilerOptions {
  baseUrl?: string
  paths?: Record<string, string[] | string>
}

interface TsconfigJson {
  compilerOptions?: RawCompilerOptions
  extends?: string | string[]
}

interface PathsSource {
  dir: string
  paths: Record<string, string[] | string>
}

interface ResolvedCompilerOptions {
  baseUrl?: string
  paths?: PathsSource
}

/**
 * Strip `//` and `/* *\/` comments from a JSONC string
 *
 * 移除 JSONC 字符串中的 `//` 与 `/* *\/` 注释
 *
 * @param json - The JSONC content / JSONC 内容
 * @returns JSON content without comments / 移除注释后的 JSON 内容
 */
const stripJsonComments = (json: string): string => {
  let result = ''
  let inString = false

  for (let index = 0; index < json.length; index += 1) {
    const char = json[index]
    const nextChar = json[index + 1]

    if (inString) {
      result += char

      if (char === '\\') {
        result += nextChar ?? ''
        index += 1
      } else if (char === '"') {
        inString = false
      }

      continue
    }

    if (char === '"') {
      inString = true
      result += char
      continue
    }

    if (char === '/' && nextChar === '/') {
      index += 2
      while (index < json.length && json[index] !== '\n') index += 1
      continue
    }

    if (char === '/' && nextChar === '*') {
      index += 2
      while (
        index < json.length &&
        !(json[index] === '*' && json[index + 1] === '/')
      )
        index += 1

      index += 1
      continue
    }

    result += char
  }

  return result
}

/**
 * Remove trailing commas from a JSON string
 *
 * 移除 JSON 字符串中的尾随逗号
 *
 * @param json - The JSON content / JSON 内容
 * @returns JSON content without trailing commas / 移除尾随逗号后的 JSON 内容
 */
const stripTrailingCommas = (json: string): string => {
  let result = ''
  let inString = false

  for (let index = 0; index < json.length; index += 1) {
    const char = json[index]

    if (inString) {
      result += char

      if (char === '\\') {
        result += json[index + 1] ?? ''
        index += 1
      } else if (char === '"') {
        inString = false
      }

      continue
    }

    if (char === '"') {
      inString = true
      result += char
      continue
    }

    if (char === ',') {
      let nextIndex = index + 1
      while (nextIndex < json.length && /\s/u.test(json[nextIndex]))
        nextIndex += 1

      if (json[nextIndex] === '}' || json[nextIndex] === ']') continue
    }

    result += char
  }

  return result
}

/**
 * Parse a tsconfig file content, allowing comments and trailing commas
 *
 * 解析 tsconfig 文件内容，允许注释与尾随逗号
 *
 * @param content - The raw file content / 原始文件内容
 * @returns Parsed tsconfig or null when invalid / 解析后的 tsconfig，无效时返回 null
 */
const parseTsconfig = (content: string): TsconfigJson | null => {
  try {
    return JSON.parse(
      stripTrailingCommas(stripJsonComments(content)),
    ) as TsconfigJson
  } catch {
    return null
  }
}

/**
 * Find the first existing tsconfig file among a base path, its `.json` variant
 * and its `tsconfig.json`
 *
 * 在基础路径、其 `.json` 变体以及其 `tsconfig.json` 中查找第一个存在的 tsconfig 文件
 *
 * @param basePath - The base path to look up / 用于查找的基础路径
 * @returns The first existing file path or null / 第一个存在的文件路径，未找到时返回 null
 */
const findTsconfigFile = async (basePath: string): Promise<string | null> => {
  const candidates = [
    basePath,
    `${basePath}.json`,
    path.join(basePath, 'tsconfig.json'),
  ]
  const found = await Promise.all(
    candidates.map(async (candidate) => {
      try {
        return (await fs.stat(candidate)).isFile() ? candidate : null
      } catch {
        return null
      }
    }),
  )

  return found.find((candidate) => candidate != null) ?? null
}

/**
 * Resolve the path of a config referenced by `extends`
 *
 * 解析 `extends` 引用的配置文件路径
 *
 * Supports relative paths, absolute paths, and package specifiers resolved
 * through `node_modules` like TypeScript does.
 *
 * 支持相对路径、绝对路径，以及像 TypeScript 一样通过 `node_modules` 解析的包名。
 *
 * @param specifier - The `extends` value / `extends` 的值
 * @param fromDir - The directory of the inheriting tsconfig / 继承方 tsconfig 所在目录
 * @returns Resolved file path or null when not found / 解析后的文件路径，未找到时返回 null
 */
const resolveExtendsPath = async (
  specifier: string,
  fromDir: string,
): Promise<string | null> => {
  if (specifier.startsWith('.') || path.isAbsolute(specifier))
    return findTsconfigFile(path.resolve(fromDir, specifier))

  try {
    const require = createRequire(path.join(fromDir, 'index.js'))

    return await findTsconfigFile(require.resolve(specifier))
  } catch {
    return findTsconfigFile(path.join(fromDir, 'node_modules', specifier))
  }
}

/**
 * Read the compiler options of a tsconfig, following its `extends` chain
 *
 * 读取 tsconfig 的编译器选项，并沿 `extends` 链继承
 *
 * `paths` and `baseUrl` are returned with the directory they were declared in,
 * so that they can later be resolved relative to the correct config file.
 *
 * 返回的 `paths` 与 `baseUrl` 会附带其声明所在目录，便于后续相对正确的配置文件解析。
 *
 * @param tsconfigPath - The path of the tsconfig file / tsconfig 文件路径
 * @param visited - The config files already visited, to avoid circular extends
 *   / 已访问的配置文件，用于避免循环继承
 * @returns Resolved compiler options or null when unreadable /
 *   解析后的编译器选项，无法读取时返回 null
 */
const readCompilerOptions = async (
  tsconfigPath: string,
  visited: Set<string>,
): Promise<ResolvedCompilerOptions | null> => {
  const resolvedPath = path.resolve(tsconfigPath)
  if (visited.has(resolvedPath)) return null
  visited.add(resolvedPath)

  let content: string
  try {
    content = await fs.readFile(resolvedPath, 'utf-8')
  } catch {
    return null
  }

  const tsconfig = parseTsconfig(content)
  if (!tsconfig) return null

  const dirname = path.dirname(resolvedPath)
  const extendsList =
    typeof tsconfig.extends === 'string'
      ? [tsconfig.extends]
      : (tsconfig.extends ?? [])

  const inherited: ResolvedCompilerOptions = {}

  for (const specifier of extendsList) {
    // extends must be merged in declaration order
    // oxlint-disable-next-line no-await-in-loop -- every entry may inherit from the previous one
    const extendsPath = await resolveExtendsPath(specifier, dirname)
    if (!extendsPath) continue

    // oxlint-disable-next-line no-await-in-loop -- every entry may inherit from the previous one
    const extended = await readCompilerOptions(extendsPath, visited)
    if (extended) Object.assign(inherited, extended)
  }

  const compilerOptions = tsconfig.compilerOptions ?? {}
  const baseUrl =
    compilerOptions.baseUrl === undefined
      ? inherited.baseUrl
      : path.resolve(dirname, compilerOptions.baseUrl)
  const paths =
    compilerOptions.paths === undefined
      ? inherited.paths
      : { dir: dirname, paths: compilerOptions.paths }

  return {
    ...(baseUrl === undefined ? {} : { baseUrl }),
    ...(paths === undefined ? {} : { paths }),
  }
}

/**
 * Resolve TypeScript paths from tsconfig.json
 *
 * 从 tsconfig.json 解析 TypeScript 路径
 *
 * Supports JSONC syntax, `extends` chains (including configs from packages),
 * and resolves paths relative to `baseUrl`, or relative to the config file
 * declaring them when `baseUrl` is not set (TypeScript 5.0 behavior).
 *
 * 支持 JSONC 语法、`extends` 继承链（包括来自包的配置）， 并相对于 `baseUrl` 解析路径；未设置 `baseUrl`
 * 时相对于声明路径的配置文件解析（TypeScript 5.0 行为）。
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
    const compilerOptions = await readCompilerOptions(
      path.join(process.cwd(), 'tsconfig.json'),
      new Set(),
    )
    const pathsSource = compilerOptions?.paths

    if (!pathsSource) return null

    const resolveDir = compilerOptions.baseUrl ?? pathsSource.dir

    return entries(pathsSource.paths).reduce<TypeScriptPaths>(
      (result, [key, value]) => {
        result[key] = (Array.isArray(value) ? value : [value]).map((item) =>
          path.resolve(resolveDir, item),
        )

        return result
      },
      {},
    )
  }
