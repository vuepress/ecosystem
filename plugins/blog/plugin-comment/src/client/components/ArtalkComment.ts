import { LoadingIcon, isString, useAsyncInit } from '@vuepress/helper/client'
import { watchImmediate } from '@vueuse/core'
import type Artalk from 'artalk'
import type { VNode } from 'vue'
import {
  computed,
  defineComponent,
  h,
  nextTick,
  onMounted,
  shallowRef,
  watch,
} from 'vue'
import { useData } from 'vuepress/client'

import { useArtalkOptions } from '../helpers/index.js'

import 'artalk/dist/Artalk.css'

export default defineComponent({
  name: 'ArtalkComment',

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

    /**
     * Whether the component is in darkmode
     *
     * 组件是否处于夜间模式
     */
    darkmode: Boolean,
  },

  setup(props) {
    const { page, site } = useData()
    const artalkOptions = useArtalkOptions()

    const artalkContainer = shallowRef<HTMLDivElement>()

    let artalk: Artalk | null = null

    const enableArtalk = computed(() => isString(artalkOptions.value.server))

    const { loaded, run: initArtalk } = useAsyncInit({
      delay: () => artalkOptions.value.delay ?? 800,
      load: async () => {
        const { default: ArtalkSDK } = await import(
          /* webpackChunkName: "artalk" */ 'artalk/dist/Artalk.mjs'
        )

        return ArtalkSDK
      },
      setup: async (ArtalkSDK, { isCurrent, markLoaded, onCleanup }) => {
        markLoaded()

        await nextTick()

        // The component may be unmounted or superseded after the tick
        if (!isCurrent()) return

        const instance = ArtalkSDK.init({
          preferRemoteConf: false,
          site: site.value.title,
          pageTitle: page.value.title,
          ...artalkOptions.value,
          el: artalkContainer.value!,
          pageKey: props.identifier,
          darkMode: props.darkmode,
        })

        artalk = instance

        onCleanup(() => {
          artalk = null
          instance.destroy()
        })

        if (artalkOptions.value.preferRemoteConf) {
          instance.on('mounted', () => {
            if (!isCurrent()) return

            instance.setDarkMode(props.darkmode)
          })
        }
      },
      onError: (err) => {
        // oxlint-disable-next-line no-console
        console.error(
          '[@vuepress/plugin-comment] Failed to initialize Artalk',
          err,
        )
      },
    })

    onMounted(() => {
      watchImmediate(
        () => artalkOptions.value,
        () => {
          void initArtalk()
        },
        { flush: 'post' },
      )

      watch(
        () => props.identifier,
        () => {
          artalk?.update({
            site: site.value.title,
            pageTitle: page.value.title,
            pageKey: props.identifier,
          })
          artalk?.reload()
        },
        { flush: 'post' },
      )

      watch(
        () => props.darkmode,
        (value) => {
          artalk?.setDarkMode(value)
        },
        { flush: 'post' },
      )
    })

    return (): VNode | null =>
      enableArtalk.value
        ? h('div', { class: 'artalk-wrapper' }, [
            loaded.value ? null : h(LoadingIcon),
            h('div', { ref: artalkContainer }),
          ])
        : null
  },
})
