import { createRequire } from 'node:module'
import path from 'node:path'
import process from 'node:process'

import type {
  TwoslashShikiFunction,
  TwoslashShikiReturn,
} from '@shikijs/twoslash'
import {
  createTransformerFactory,
  defaultTwoslashOptions,
} from '@shikijs/twoslash/core'
import type { ShikiTransformer } from 'shiki'
import type { TwoslashExecuteOptions, TwoslashInstance } from 'twoslash'
import { removeTwoslashNotations } from 'twoslash'
import tsBridge from 'typescript-native-bridge'
import { logger } from 'vuepress/utils'

import { createVueTwoslasher } from './createVueTwoslasher.js'
import type { ShikiTwoslashOptions } from './options.js'
import { rendererFloatingVue } from './rendererFloatingVue.js'
import { resolveTypeScriptPaths } from './resolveTypeScriptPaths.js'

const require = createRequire(import.meta.url)
const tsNativeBridgeLibDirectory = path.dirname(
  require.resolve('typescript-native-bridge'),
)

/**
 * Merge user compiler options with the paths resolved from `tsconfig.json`
 *
 * 合并用户编译器选项与从 `tsconfig.json` 解析的别名
 *
 * User-provided `paths` win over the ones from `tsconfig.json`, so that
 * `twoslashOptions.compilerOptions.paths` can always override the project
 * config.
 *
 * 用户提供的 `paths` 优先于 `tsconfig.json` 中的配置， 这样
 * `twoslashOptions.compilerOptions.paths` 总能覆盖项目配置。
 *
 * @example
 *   import { resolveTwoslashCompilerOptions } from '@vuepress/shiki-twoslash'
 *
 *   const compilerOptions = await resolveTwoslashCompilerOptions({
 *     strict: true,
 *   })
 *
 * @param compilerOptions - User compiler options / 用户编译器选项
 * @returns Merged compiler options / 合并后的编译器选项
 */
export const resolveTwoslashCompilerOptions = async (
  compilerOptions: NonNullable<TwoslashExecuteOptions['compilerOptions']> = {},
): Promise<NonNullable<TwoslashExecuteOptions['compilerOptions']>> => ({
  baseUrl: process.cwd(),
  ...compilerOptions,
  // oxlint-disable-next-line typescript/no-unsafe-assignment -- twoslash compilerOptions loses its types without the removed TypeScript 7 JS API
  paths: {
    ...(await resolveTypeScriptPaths()),
    // oxlint-disable-next-line typescript/no-unsafe-member-access -- twoslash compilerOptions loses its types without the removed TypeScript 7 JS API
    ...compilerOptions.paths,
  },
})

/**
 * Create a Shiki transformer for VuePress to enable twoslash integration
 *
 * 为 VuePress 创建启用 twoslash 集成的 Shiki 转换器
 *
 * @example
 *   const transformer = await createTwoslashTransformer({
 *     explicitTrigger: true,
 *     twoslashOptions: {
 *       compilerOptions: {
 *         lib: ['es2015'],
 *       },
 *     },
 *   })
 *
 * @param options - Twoslash transformer options / Twoslash 转换器选项
 * @returns Twoslash Shiki transformer / Twoslash Shiki 转换器
 */
export const createTwoslashTransformer = async (
  options: ShikiTwoslashOptions = {},
): Promise<ShikiTransformer> => {
  const explicitTrigger = options.explicitTrigger ?? true
  const _twoslashOptions = options.twoslashOptions ?? {}

  // oxlint-disable-next-line typescript/no-unsafe-assignment -- twoslash compilerOptions loses its types without the removed TypeScript 7 JS API
  const { compilerOptions = {} } = _twoslashOptions

  const twoslashOptions: ShikiTwoslashOptions['twoslashOptions'] = {
    ...defaultTwoslashOptions(),
    ..._twoslashOptions,
    compilerOptions: await resolveTwoslashCompilerOptions(compilerOptions),
  }
  const shouldThrow = Boolean(
    // respect user option
    options.throws ??
    // in CI or production mode
    process.env.CI ??
    process.env.NODE_ENV === 'production',
  )

  const onError = (error: unknown, code: string): string => {
    logger.error(
      `\n\n--------\nTwoslash error in code:\n--------\n${code.split(/\n/gu).slice(0, 15).join('\n').trim()}\n--------\n`,
    )

    if (shouldThrow) throw error
    else logger.error(error)

    return removeTwoslashNotations(code)
  }

  const defaultTwoslashInstance = (options.twoslasher ??
    createVueTwoslasher({
      tsLibDirectory: tsNativeBridgeLibDirectory,
      ...twoslashOptions,
      // TypeScript 7 no longer ships the JavaScript compiler API required by
      // twoslash's synchronous runner. Use the TypeScript 6 API backed by the
      // TypeScript 7 checker through the native bridge.
      tsModule:
        twoslashOptions.tsModule ??
        (tsBridge as unknown as NonNullable<
          ShikiTwoslashOptions['twoslashOptions']
        >['tsModule']),
    })) as TwoslashShikiFunction & {
    getCacheMap: TwoslashInstance['getCacheMap']
  }
  const { typesCache } = options
  let twoslashInstance = defaultTwoslashInstance
  if (typesCache) {
    twoslashInstance =
      /**
       * @param code - The code to execute twoslash on
       * @param extension - The file extension of the code
       * @param opt - Additional twoslash execute options
       * @returns The result of the twoslash execution
       */
      ((
        code: string,
        extension?: string,
        opt?: TwoslashExecuteOptions,
      ): TwoslashShikiReturn => {
        const cached = typesCache.read(code, extension, opt) // Restore cache
        if (cached) return cached

        const twoslashResult = defaultTwoslashInstance(code, extension, opt)
        typesCache.write(code, twoslashResult, extension, opt)
        return twoslashResult
      }) as typeof defaultTwoslashInstance
    twoslashInstance.getCacheMap = defaultTwoslashInstance.getCacheMap

    typesCache.init?.()
  }

  const twoslashTransformer = createTransformerFactory(twoslashInstance)({
    langs: ['ts', 'tsx', 'js', 'jsx', 'json', 'vue'],
    renderer: rendererFloatingVue(options),
    onShikiError: (error, code) => {
      onError(error, code)
    },
    onTwoslashError: onError,
    ...options,
    explicitTrigger,
    twoslashOptions,
  })

  return {
    name: 'vuepress:twoslash',

    ...twoslashTransformer,

    preprocess(code, preprocessOptions): string | void {
      // Twoslash decides whether the block is handled based on the language,
      // the trigger and the transformer options, and sets `this.meta.twoslash`
      // only for blocks it actually processes. The check must happen after the
      // hook runs, otherwise plain or unsupported-language blocks would lose
      // `v-pre` and `cleanup` without being rendered by twoslash.
      const result = twoslashTransformer.preprocess!.call(
        this,
        code,
        preprocessOptions,
      )

      if (this.meta.twoslash && preprocessOptions.transformers) {
        const { transformers } = preprocessOptions

        // Only the blocks rendered by twoslash keep their `tabindex`, plain code
        // blocks must still be cleaned up.
        const cleanupIndex = transformers.findIndex(
          ({ name }) => name === 'vuepress:cleanup',
        )

        if (cleanupIndex !== -1) transformers.splice(cleanupIndex, 1)

        // Disable v-pre for twoslash, because we need render it with FloatingVue
        const vPreIndex = transformers.findIndex(
          ({ name }) => name === 'vuepress:v-pre',
        )

        if (vPreIndex !== -1) transformers.splice(vPreIndex, 1)
      }

      return result
    },

    postprocess(html): string {
      return this.meta.twoslash ? html.replaceAll('{', '&#123;') : html
    },
  }
}
