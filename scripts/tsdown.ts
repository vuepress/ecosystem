import path from 'node:path'

import { NodePackageImporter } from 'sass-embedded'
import type {
  UserConfig,
  CopyEntry,
  TsdownInputOption,
  TreeshakingOptions,
} from 'tsdown'
import { defineConfig } from 'tsdown'

const isProduction = process.env.NODE_ENV === 'production'

type ModuleSideEffectsOptions = Exclude<
  TreeshakingOptions['moduleSideEffects'],
  undefined
>

const defaultModuleSideEffects: ModuleSideEffectsOptions = [
  {
    test: /\.css$/u,
    sideEffects: true,
  },
  {
    test: /\.scss$/u,
    sideEffects: true,
  },
]

/**
 * A file or directory entry of the `copy` option
 *
 * `copy` 选项的文件或目录项
 */
export type CopyItem =
  | string
  | [from: string | string[], to?: string]
  | CopyEntry

/**
 * Tsdown options
 *
 * Tsdown 选项
 */
export interface TsdownOptions extends Omit<UserConfig, 'entry' | 'copy'> {
  /**
   * Whitelist of dependencies allowed to be bundled
   *
   * 允许被打包的依赖白名单
   *
   * @default false
   */
  onlyBundle?: (string | RegExp)[] | false

  /**
   * Packages to always bundle
   *
   * 永远打包的包
   */
  alwaysBundle?: (string | RegExp)[]

  /**
   * Assets to never bundle
   *
   * 永远不打包的资源
   *
   * Modules starting with `@temp/`, `@internal/` are never bundled.
   */
  neverBundle?: (string | RegExp)[]

  /**
   * Packages to never bundle into the generated declarations
   *
   * They are imported by the `.d.ts` files instead of being inlined, which is
   * required when the declarations reference the types of a dependency that
   * cannot be bundled, e.g. `vite`, whose declarations import the CommonJS
   * declarations of `postcss`.
   *
   * 永远不打包进生成的类型声明的包
   *
   * 它们会以导入的形式出现在 `.d.ts` 中，而不是被内联；当类型声明引用了无法被打包的依赖类型时必须这样做，例如 `vite` 的声明导入了
   * `postcss` 的 CommonJS 声明。
   *
   * @default `[]`
   */
  dtsNeverBundle?: (string | RegExp)[]

  /**
   * Treeshaking options
   *
   * 摇树选项
   */
  moduleSideEffects?: ModuleSideEffectsOptions

  /**
   * Whether to enable isolated declarations for faster `.d.ts` generation
   *
   * Only packages whose source already satisfies `isolatedDeclarations` should
   * enable this.
   *
   * 是否启用 isolated declarations 以加速 `.d.ts` 生成
   *
   * 仅当包的源码已经满足 `isolatedDeclarations` 约束时才应启用
   */
  isolatedDeclarations?: boolean

  /**
   * Additional files to copy to the output directory
   *
   * Each item is a source path relative to `src`, a `[from, to]` tuple or a
   * tsdown `CopyEntry` object. `from` is relative to `src`, and `to` is the
   * destination directory relative to the output directory. If `to` is omitted,
   * the file keeps its path relative to `src`.
   *
   * 要复制到输出目录的额外文件
   *
   * 每个项可以是相对于 `src` 的源路径、`[from, to]` 元组或 tsdown 的 `CopyEntry` 对象。`from` 相对于
   * `src`，`to` 是相对于输出目录的目标目录。省略 `to` 时，文件保留相对于 `src` 的路径。
   *
   * @example
   *   copy: [
   *     'client/components/*.vue', // Copy src/client/components/*.vue to dist/client/components/
   *     ['assets/'], // Copy src/assets/ to dist/assets/
   *     ['types/global.d.ts', 'types'], // Copy src/types/global.d.ts to dist/types/global.d.ts
   *   ]
   */
  copy?: CopyItem[]
}

const resolveEntry = (entryItem: string): string =>
  `./src/${entryItem.includes('.') ? entryItem : `${entryItem}.ts`}`

const SRC_DIR = './src'
const OUT_DIR = './dist'

const isAbsolutePath = (filePath: string): boolean =>
  path.isAbsolute(filePath) || /^[a-z]:[\\/]/iu.test(filePath)

const withPrefix = (prefix: string, filePath: string): string => {
  if (isAbsolutePath(filePath)) return filePath

  const normalized = filePath.replaceAll('\\', '/')

  if (normalized === prefix || normalized.startsWith(`${prefix}/`))
    return normalized

  return `${prefix}/${normalized.replace(/^\.\//u, '')}`
}

const resolveCopyFrom = (from: string): string =>
  from.startsWith('!')
    ? `!${withPrefix(SRC_DIR, from.slice(1))}`
    : withPrefix(SRC_DIR, from)

const resolveCopyTo = (to: string): string => withPrefix(OUT_DIR, to)

const resolveCopyPath = (from: string | string[]): string | string[] =>
  Array.isArray(from)
    ? from.map((fromItem) => resolveCopyFrom(fromItem))
    : resolveCopyFrom(from)

const resolveDts = (
  dts: TsdownOptions['dts'],
  isolatedDeclarations: boolean,
): TsdownOptions['dts'] => {
  if (dts === false) return false

  const options = typeof dts === 'object' && dts != null ? dts : {}
  const usesOxc =
    options.generator === 'oxc' ||
    (options.generator === undefined && isolatedDeclarations)

  return {
    tsconfig: path.resolve(import.meta.dirname, '../tsconfig.dts.json'),
    ...options,
    compilerOptions: {
      ...(isolatedDeclarations ? { isolatedDeclarations: true } : {}),
      ...options.compilerOptions,
    },
    ...(usesOxc
      ? {}
      : {
          tsgo: {
            runExternalCode: true,
            ...options.tsgo,
          },
        }),
  }
}

const resolveCopyItem = (item: CopyItem): CopyEntry => {
  if (typeof item === 'string')
    return { from: resolveCopyFrom(item), flatten: false }

  if (Array.isArray(item)) {
    const [from, to] = item

    return {
      from: resolveCopyPath(from),
      ...(to === undefined ? { flatten: false } : { to: resolveCopyTo(to) }),
    }
  }

  return {
    ...item,
    from: resolveCopyPath(item.from),
    ...(item.to === undefined ? {} : { to: resolveCopyTo(item.to) }),
  }
}

/**
 * Create tsdown configuration
 *
 * 创建 tsdown 配置
 *
 * @param entryOptions - Entry options / 入口选项
 * @param options - Tsdown options / Tsdown 选项
 * @returns Tsdown configuration / Tsdown 配置
 */
export const tsdownConfig = (
  entryOptions: TsdownInputOption,
  {
    platform = 'node',
    alwaysBundle = [],
    neverBundle = [],
    dtsNeverBundle = [],
    onlyBundle = false,
    treeshake,
    moduleSideEffects,
    copy = [],
    publint = isProduction,
    isolatedDeclarations = false,
    dts,
    ...rest
  }: TsdownOptions = {},
): UserConfig => {
  const entry =
    typeof entryOptions === 'string'
      ? { [entryOptions]: resolveEntry(entryOptions) }
      : Array.isArray(entryOptions)
        ? entryOptions.every((item) => typeof item === 'string')
          ? Object.fromEntries(
              entryOptions.map((item) => [item, resolveEntry(item)]),
            )
          : entryOptions.map((item) =>
              typeof item === 'string' ? { [item]: resolveEntry(item) } : item,
            )
        : entryOptions

  return defineConfig({
    entry,
    format: 'esm',
    outDir: OUT_DIR,
    sourcemap: true,
    minify: isProduction,
    platform,
    target: ['node22.18', 'chrome107', 'edge107', 'firefox104', 'safari16'],
    treeshake: treeshake ?? {
      moduleSideEffects: moduleSideEffects ?? defaultModuleSideEffects,
    },
    deps: {
      alwaysBundle,
      ...(dtsNeverBundle.length > 0
        ? { dts: { neverBundle: dtsNeverBundle } }
        : {}),
      neverBundle: [/^@internal\//u, /^@temp\//u, ...neverBundle],
      onlyBundle,
    },
    css: {
      inject: true,
      splitting: true,
      preprocessorOptions: {
        scss: {
          importers: [new NodePackageImporter()],
        },
      },
    },
    copy: copy.map((item) => resolveCopyItem(item)),
    inputOptions: {
      experimental: {
        lazyBarrel: true,
      },
    },
    fixedExtension: false,
    logLevel: 'warn',
    publint,
    dts: resolveDts(dts, isolatedDeclarations),
    ...rest,
  })
}
