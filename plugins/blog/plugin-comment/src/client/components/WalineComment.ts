import type { ExactLocaleConfig } from '@vuepress/helper/client'
import { LoadingIcon, useAsyncInit, useLocale } from '@vuepress/helper/client'
import { watchImmediate } from '@vueuse/core'
import type { WalineProps } from '@waline/client'
import { pageviewCount } from '@waline/client/pageview'
import type { VNode } from 'vue'
import {
  computed,
  defineAsyncComponent,
  defineComponent,
  h,
  nextTick,
  onMounted,
} from 'vue'
import { ClientOnly, useData } from 'vuepress/client'

import type {
  CommentPluginFrontmatter,
  WalineLocaleData,
} from '../../shared/index.js'
import { useWalineOptions } from '../helpers/index.js'

import '@waline/client/waline.css'
import '../styles/waline.scss'

declare const WALINE_META: boolean
declare const WALINE_LOCALES: ExactLocaleConfig<WalineLocaleData>

const walineLocales = WALINE_LOCALES

if (WALINE_META)
  void import(/* webpackChunkName: "waline" */ '@waline/client/waline-meta.css')

export default defineComponent({
  name: 'WalineComment',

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
    const { frontmatter, lang } = useData<CommentPluginFrontmatter>()
    const walineOptions = useWalineOptions()
    const walineLocale = useLocale(walineLocales)

    const enableWaline = computed(() => Boolean(walineOptions.value.serverURL))

    const enablePageViews = computed(
      () =>
        enableWaline.value &&
        (frontmatter.value.pageview ?? walineOptions.value.pageview ?? true),
    )

    const walineProps = computed(() => ({
      lang: lang.value,
      locale: walineLocale.value,
      dark: "[data-theme='dark']",
      ...walineOptions.value,
      path: props.identifier,
    }))

    const { run: initPageView, dispose: disposePageView } = useAsyncInit({
      delay: () => walineOptions.value.delay ?? 800,
      setup: async (_value, { isCurrent, onCleanup }) => {
        await nextTick()

        // The component may be unmounted or superseded after the tick
        if (!isCurrent()) return

        const abort = pageviewCount({
          serverURL: walineOptions.value.serverURL,
          path: props.identifier,
        })

        onCleanup(() => {
          abort()
        })
      },
      onError: (err) => {
        // oxlint-disable-next-line no-console
        console.error(
          '[@vuepress/plugin-comment] Failed to count Waline pageviews',
          err,
        )
      },
    })

    onMounted(() => {
      watchImmediate(
        () => [
          props.identifier,
          walineOptions.value.serverURL,
          walineOptions.value.delay,
          enablePageViews.value,
        ],
        () => {
          if (enablePageViews.value) void initPageView()
          else disposePageView()
        },
        { flush: 'post' },
      )
    })

    // The async component definition must be created once, otherwise every
    // re-render produces a new component identity and remounts the waline
    // instance, dropping whatever the user has typed.
    const AsyncWaline = defineAsyncComponent({
      loader: async () => {
        const { Waline } = await import(
          /* webpackChunkName: "waline" */ '@waline/client/component'
        )

        return (): VNode =>
          h(ClientOnly, () => h(Waline, walineProps.value as WalineProps))
      },
      loadingComponent: LoadingIcon,
    })

    return (): VNode | null =>
      enableWaline.value
        ? h(
            'div',
            { id: 'vp-comment-waline', class: 'waline-wrapper' },
            h(AsyncWaline),
          )
        : null
  },
})
