import { LoadingIcon, useAsyncInit } from '@vuepress/helper/client'
import { watchImmediate } from '@vueuse/core'
import type { VNode } from 'vue'
import { computed, defineComponent, h, nextTick, onMounted } from 'vue'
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

    const enableTwikoo = computed(() => Boolean(twikooOptions.value.envId))

    const { loaded, run: initTwikoo } = useAsyncInit({
      delay: () => twikooOptions.value.delay ?? 800,
      load: async () => import(/* webpackChunkName: "twikoo" */ 'twikoo'),
      setup: async ({ init }, { isCurrent, markLoaded }) => {
        markLoaded()

        await nextTick()

        // The component may be unmounted or superseded after the tick
        if (!isCurrent()) return

        await init({
          lang: resolveTwikooLang(lang.value),
          path: props.identifier,
          ...twikooOptions.value,
          el: '#twikoo-comment',
        })
      },
      onError: (err) => {
        // oxlint-disable-next-line no-console
        console.error(
          '[@vuepress/plugin-comment] Failed to initialize Twikoo',
          err,
        )
      },
    })

    onMounted(() => {
      watchImmediate(
        () => [props.identifier, twikooOptions.value],
        () => {
          void initTwikoo()
        },
        { flush: 'post' },
      )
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
