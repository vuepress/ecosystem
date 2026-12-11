import { isFunction } from '@vuepress/helper/client'
import { watchImmediate } from '@vueuse/core'
import type { App, MaybeRefOrGetter, Ref } from 'vue'
import { computed, inject, isRef, readonly, ref } from 'vue'

import type {
  ArtalkOptions,
  CommentOptions,
  GiscusOptions,
  TwikooOptions,
  WalineOptions,
} from '../../shared/index.js'

declare const __VUEPRESS_DEV__: boolean
declare const __COMMENT_OPTIONS__: CommentOptions

const commentOptions = __COMMENT_OPTIONS__

const comment = ref(commentOptions)

const commentSymbol = Symbol(__VUEPRESS_DEV__ ? 'comment' : '')

const defineCommentConfig = <T extends CommentOptions>(
  options: MaybeRefOrGetter<T>,
): void => {
  if (isRef(options)) {
    watchImmediate(options, (value) => {
      comment.value = { ...commentOptions, ...value }
    })
  } else if (isFunction(options)) {
    watchImmediate(computed(options), (value) => {
      comment.value = { ...commentOptions, ...value }
    })
  } else {
    comment.value = { ...commentOptions, ...options }
  }
}

export const useCommentOptions = <T extends CommentOptions>(): Ref<T> =>
  inject(commentSymbol)!

/**
 * Define the Artalk comment config
 *
 * 定义 Artalk 评论配置
 *
 * @example
 *   defineArtalkConfig({
 *     server: 'https://artalk.example.com',
 *   })
 *
 * @param options - Artalk config / Artalk 配置
 */
export const defineArtalkConfig = defineCommentConfig<ArtalkOptions>

/**
 * Use the Artalk comment config
 *
 * 使用 Artalk 评论配置
 *
 * @example
 *   const options = useArtalkOptions()
 *
 * @returns Readonly Artalk config / 只读的 Artalk 配置
 */
export const useArtalkOptions = useCommentOptions<ArtalkOptions>

/**
 * Define the Giscus comment config
 *
 * 定义 Giscus 评论配置
 *
 * @example
 *   defineGiscusConfig({
 *     repo: 'owner/repo',
 *     repoId: 'R_kgDOxxxx',
 *     category: 'Comments',
 *     categoryId: 'DIC_kwDOxxxx',
 *   })
 *
 * @param options - Giscus config / Giscus 配置
 */
export const defineGiscusConfig = defineCommentConfig<GiscusOptions>

/**
 * Use the Giscus comment config
 *
 * 使用 Giscus 评论配置
 *
 * @example
 *   const options = useGiscusOptions()
 *
 * @returns Readonly Giscus config / 只读的 Giscus 配置
 */
export const useGiscusOptions = useCommentOptions<GiscusOptions>

/**
 * Define the Twikoo comment config
 *
 * 定义 Twikoo 评论配置
 *
 * @example
 *   defineTwikooConfig({
 *     envId: 'https://twikoo.example.com',
 *   })
 *
 * @param options - Twikoo config / Twikoo 配置
 */
export const defineTwikooConfig = defineCommentConfig<TwikooOptions>

/**
 * Use the Twikoo comment config
 *
 * 使用 Twikoo 评论配置
 *
 * @example
 *   const options = useTwikooOptions()
 *
 * @returns Readonly Twikoo config / 只读的 Twikoo 配置
 */
export const useTwikooOptions = useCommentOptions<TwikooOptions>

/**
 * Define the Waline comment config
 *
 * 定义 Waline 评论配置
 *
 * @example
 *   defineWalineConfig({
 *     serverURL: 'https://waline.example.com',
 *   })
 *
 * @param options - Waline config / Waline 配置
 */
export const defineWalineConfig = defineCommentConfig<WalineOptions>

/**
 * Use the Waline comment config
 *
 * 使用 Waline 评论配置
 *
 * @example
 *   const options = useWalineOptions()
 *
 * @returns Readonly Waline config / 只读的 Waline 配置
 */
export const useWalineOptions = useCommentOptions<WalineOptions>

export const injectCommentConfig = (app: App): void => {
  app.provide(commentSymbol, readonly(comment))
}
