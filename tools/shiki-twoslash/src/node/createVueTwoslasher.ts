/* oxlint-disable max-lines-per-function, max-statements -- vendored twoslash-vue adapter kept close to upstream */
/* oxlint-disable typescript/consistent-type-imports, typescript/no-deprecated, typescript/no-unsafe-argument, typescript/no-unsafe-assignment, typescript/no-unsafe-call, typescript/no-unsafe-member-access -- upstream calls deprecated @vue/language-core APIs whose types are unresolved under TypeScript 7 */
/* oxlint-disable unicorn/no-array-callback-reference, unicorn/no-useless-undefined, unicorn/no-negated-condition, no-negated-condition, prefer-destructuring -- upstream style kept for easier rebasing */
import {
  CompilerOptionsResolver,
  createLanguage,
  createVueLanguagePlugin,
  defaultMapperFactory,
  FileMap,
} from '@vue/language-core'
import type { RawVueCompilerOptions } from '@vue/language-core'
import {
  createTwoslasher as createBaseTwoslasher,
  defaultCompilerOptions,
  defaultHandbookOptions,
  findFlagNotations,
  findQueryMarkers,
  getObjectHash,
} from 'twoslash'
import type {
  CreateTwoslashOptions,
  TwoslashExecuteOptions,
  TwoslashInstance,
  TwoslashReturn,
} from 'twoslash'
import {
  createPositionConverter,
  removeCodeRanges,
  resolveNodePositions,
} from 'twoslash-protocol'
import ts from 'typescript-native-bridge'

/**
 * Options specific to Vue SFC twoslash support
 *
 * Vue 单文件组件 twoslash 支持的特定选项
 */
export interface VueSpecificOptions {
  /**
   * Vue compiler options
   *
   * Vue 编译器选项
   */
  vueCompilerOptions?: Partial<RawVueCompilerOptions>
}

/**
 * Options for creating a Vue twoslasher
 *
 * 创建 Vue twoslasher 的选项
 */
export interface CreateTwoslashVueOptions
  extends CreateTwoslashOptions, VueSpecificOptions {
  /**
   * Render the generated code instead of the Vue file
   *
   * 在输出中展示生成的代码而不是 Vue 文件
   *
   * @default false
   */
  debugShowGeneratedCode?: boolean
}

/**
 * Execution options for Vue twoslash
 *
 * Vue twoslash 执行选项
 */
export type TwoslashVueExecuteOptions = TwoslashExecuteOptions &
  VueSpecificOptions

/**
 * A twoslasher instance with Vue SFC support
 *
 * 支持 Vue 单文件组件的 twoslasher 实例
 */
export interface VueTwoslashInstance {
  (
    code: string,
    extension?: string,
    options?: TwoslashVueExecuteOptions,
  ): TwoslashReturn
  getCacheMap: TwoslashInstance['getCacheMap']
}

const isNotNull = <T>(value: T | null | undefined): value is T => value != null

const get = <T>(iterator: Iterable<T>, index: number): T | undefined => {
  let remaining = index

  for (const item of iterator) {
    if (remaining === 0) return item
    remaining -= 1
  }

  return undefined
}

/**
 * Create a twoslasher instance with Vue SFC support.
 *
 * Adapted from `twoslash-vue` to use the TypeScript 6 API backed by the
 * TypeScript 7 checker through the native bridge, so Vue blocks keep working
 * with TypeScript 7.
 *
 * 创建支持 Vue 单文件组件的 twoslasher 实例。
 *
 * 改编自 `twoslash-vue`，使用由 TypeScript 7 检查器通过原生桥接支持的 TypeScript 6 API，使 Vue 代码块在
 * TypeScript 7 下继续工作。
 *
 * @param createOptions - Twoslash creation options / 创建选项
 * @returns Vue twoslasher instance / Vue twoslasher 实例
 */
export const createVueTwoslasher = (
  createOptions: CreateTwoslashVueOptions = {},
): VueTwoslashInstance => {
  const twoslasherBase = createBaseTwoslasher(createOptions)
  const cache = twoslasherBase.getCacheMap()
  const tsOptionDeclarations = (
    ts as unknown as {
      optionDeclarations: Parameters<typeof findFlagNotations>[2]
    }
  ).optionDeclarations
  const tsLanguageCore = ts as unknown as typeof import('typescript')

  const getVueLanguage = (
    compilerOptions: Record<string, unknown>,
    vueCompilerOptions: Partial<RawVueCompilerOptions>,
  ): ReturnType<typeof createLanguage> => {
    const getLanguage = (): ReturnType<typeof createLanguage> => {
      const resolver = new CompilerOptionsResolver(tsLanguageCore, (fileName) =>
        ts.sys.readFile(fileName),
      )
      resolver.addConfig(vueCompilerOptions, ts.sys.getCurrentDirectory())
      const vueOptions = resolver.build()
      const vueLanguagePlugin = createVueLanguagePlugin(
        tsLanguageCore,
        compilerOptions as never,
        vueOptions,
        (id: string) => id,
      )
      return createLanguage(
        [vueLanguagePlugin],
        new FileMap(ts.sys.useCaseSensitiveFileNames),
        () => undefined,
      )
    }
    if (!cache) return getLanguage()

    const key = `vue:${getObjectHash([compilerOptions, vueCompilerOptions])}`
    const cached = cache.get(key) as
      | ReturnType<typeof createLanguage>
      | undefined
    if (cached) return cached

    const language = getLanguage()
    cache.set(key, language as never)
    return language
  }

  const twoslasher: VueTwoslashInstance = (
    code,
    extension,
    options = {},
  ): TwoslashReturn => {
    if (extension !== 'vue') return twoslasherBase(code, extension, options)

    const vueCompilerOptions = {
      ...createOptions.vueCompilerOptions,
      ...options.vueCompilerOptions,
    }
    const compilerOptions: Record<string, unknown> = {
      ...defaultCompilerOptions,
      ...options.compilerOptions,
    }
    const handbookOptions: Record<string, unknown> = {
      ...defaultHandbookOptions,
      noErrorsCutted: true,
      ...options.handbookOptions,
    }
    const sourceMeta: Pick<
      TwoslashReturn['meta'],
      | 'positionCompletions'
      | 'positionHighlights'
      | 'positionQueries'
      | 'removals'
    > = {
      positionCompletions: [],
      positionHighlights: [],
      positionQueries: [],
      removals: [],
    }

    const { customTags = createOptions.customTags || [] } = options
    const positionConverter = createPositionConverter(code)
    findQueryMarkers(code, sourceMeta, positionConverter)
    const flagNotations = findFlagNotations(
      code,
      customTags,
      tsOptionDeclarations,
    )

    for (const flag of flagNotations) {
      switch (flag.type) {
        case 'unknown': {
          continue
        }
        case 'compilerOptions': {
          compilerOptions[flag.name] = flag.value
          break
        }
        case 'handbookOptions': {
          handbookOptions[flag.name] = flag.value
          break
        }
        default: {
          continue
        }
      }
      sourceMeta.removals.push([flag.start, flag.end])
    }

    let strippedCode = code
    for (const [start, end] of sourceMeta.removals) {
      strippedCode =
        strippedCode.slice(0, start) +
        strippedCode.slice(start, end).replaceAll(/\S/gu, ' ') +
        strippedCode.slice(end)
    }

    const language = getVueLanguage(compilerOptions, vueCompilerOptions)
    const sourceScript = language.scripts.set(
      `${ts.sys.getCurrentDirectory()}/index.vue`,
      ts.ScriptSnapshot.fromString(strippedCode),
    )
    if (!sourceScript?.generated)
      throw new Error('Failed to generate embedded code for the Vue SFC.')
    const fileCompiled = get(sourceScript.generated.embeddedCodes.values(), 2)
    if (!fileCompiled)
      throw new Error('Failed to compile the Vue SFC into embedded code.')
    const compiled = fileCompiled.snapshot.getText(
      0,
      fileCompiled.snapshot.getLength(),
    )
    const map = defaultMapperFactory(fileCompiled.mappings)

    const getLastGeneratedOffset = (position: number): number | undefined => {
      const offsets = [...map.toGeneratedLocation(position)]
      return offsets[offsets.length - 1]?.[0]
    }

    const result = twoslasherBase(compiled, 'tsx', {
      ...options,
      compilerOptions: {
        jsx: 1,
        jsxImportSource: 'vue',
        noImplicitAny: false,
        ...compilerOptions,
      },
      handbookOptions: {
        ...handbookOptions,
        keepNotations: true,
      },
      positionCompletions: sourceMeta.positionCompletions
        .map((position) => getLastGeneratedOffset(position))
        .filter(isNotNull),
      positionHighlights: sourceMeta.positionHighlights
        .map(
          ([start, end]) =>
            [
              get(map.toGeneratedLocation(start), 0)?.[0],
              get(map.toGeneratedLocation(end), 0)?.[0],
            ] as [number | undefined, number | undefined],
        )
        .filter(
          (position): position is [number, number] =>
            position[0] != null && position[1] != null,
        ),
      positionQueries: sourceMeta.positionQueries
        .map((position) => get(map.toGeneratedLocation(position), 0)?.[0])
        .filter(isNotNull),
      shouldGetHoverInfo: (id) => !id.startsWith('__VLS'),
    })

    if (createOptions.debugShowGeneratedCode) return result

    const mappedNodes = result.nodes
      .map((node) => {
        if ('text' in node && node.text === 'any') return undefined
        const startMap = get(map.toSourceLocation(node.start), 0)
        if (!startMap) return undefined
        const start = startMap[0]
        let end = get(map.toSourceLocation(node.start + node.length), 0)?.[0]
        if (end == null && startMap[1].sourceOffsets[0] === startMap[0])
          end = startMap[1].sourceOffsets[1]
        if (end == null || start < 0 || end < 0 || start > end) return undefined
        return Object.assign(node, {
          ...node,
          target: code.slice(start, end),
          start,
          length: end - start,
        })
      })
      .filter(isNotNull)

    const mappedRemovals = [
      ...sourceMeta.removals,
      ...result.meta.removals
        .map((removal) => {
          const start =
            get(map.toSourceLocation(removal[0]), 0)?.[0] ??
            /(?<=<script[\s\S]*>\s)/u.exec(code)?.index
          const end = get(map.toSourceLocation(removal[1]), 0)?.[0]
          if (
            start == null ||
            end == null ||
            start < 0 ||
            end < 0 ||
            start >= end
          )
            return undefined
          return [start, end] as [number, number]
        })
        .filter(isNotNull),
    ]

    if (!options.handbookOptions?.keepNotations) {
      const removed = removeCodeRanges(code, mappedRemovals, mappedNodes)
      result.code = removed.code
      result.meta.removals = removed.removals
      result.nodes = resolveNodePositions(removed.nodes, result.code)
    } else {
      result.code = code
      result.meta.removals = mappedRemovals
    }

    result.nodes = result.nodes.filter((node, index) => {
      const next = result.nodes[index + 1]
      if (!next) return true
      return !(next.type === node.type && next.start === node.start)
    })
    result.meta.extension = 'vue'
    return result
  }

  twoslasher.getCacheMap = twoslasherBase.getCacheMap
  return twoslasher
}
