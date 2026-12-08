import { LoadingIcon, wait } from '@vuepress/helper/client'
import { watchImmediate } from '@vueuse/core'
import type { VNode } from 'vue'
import {
  computed,
  defineComponent,
  h,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
} from 'vue'
import { useLang } from 'vuepress/client'

import { resolveCommentLanguage, useTwikooOptions } from '../helpers/index.js'

const TWIKOO_LANGUAGES = ['zh-CN', 'zh-HK', 'zh-TW', 'en'] as const

const resolveTwikooLang = (lang: string): string =>
  resolveCommentLanguage(lang, {
    fallbackLanguage: 'en',
    simplifiedChineseLanguage: 'zh-CN',
    supportedLanguages: TWIKOO_LANGUAGES,
    traditionalChineseLanguage: 'zh-TW',
  })

export default defineComponent({
  name: 'TwikooComment',

  props: {
    /**
     * The identifier of the comment
     *
     * 评论标识符
     */
    identifier: {
      type: String,
      required: true,
    },
  },

  setup(props) {
    const twikooOptions = useTwikooOptions()
    const lang = useLang()

    const loaded = ref(false)

    let initId = 0
    let isUnmounted = false

    const enableTwikoo = computed(() => Boolean(twikooOptions.value.envId))

    const initTwikoo = async (): Promise<void> => {
      if (__VUEPRESS_SSR__) return

      initId += 1

      const id = initId

      const [{ init }] = await Promise.all([
        import(/* webpackChunkName: "twikoo" */ 'twikoo'),
        wait(twikooOptions.value.delay ?? 800),
      ])

      if (isUnmounted || id !== initId) return

      loaded.value = true

      await nextTick()

      if (isUnmounted || id !== initId) return

      await init({
        lang: resolveTwikooLang(lang.value),
        path: props.identifier,
        ...twikooOptions.value,
        el: '#twikoo-comment',
      })
    }

    onMounted(() => {
      watchImmediate(
        () => [props.identifier, twikooOptions.value],
        () => initTwikoo(),
        { flush: 'post' },
      )
    })

    onUnmounted(() => {
      isUnmounted = true
      initId += 1
    })

    return (): VNode | null =>
      enableTwikoo.value
        ? h('div', { id: 'vp-comment-twikoo', class: 'twikoo-wrapper' }, [
            loaded.value ? null : h(LoadingIcon),
            h('div', { id: 'twikoo-comment' }),
          ])
        : null
  },
})
