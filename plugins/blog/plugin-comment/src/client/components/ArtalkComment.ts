import { LoadingIcon, isString, wait } from '@vuepress/helper/client'
import { watchImmediate } from '@vueuse/core'
import type Artalk from 'artalk'
import type { VNode } from 'vue'
import {
  computed,
  defineComponent,
  h,
  nextTick,
  onMounted,
  onUnmounted,
  ref,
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

    const loaded = ref(false)
    const artalkContainer = shallowRef<HTMLDivElement>()

    let artalk: Artalk | null = null
    let initId = 0
    let isUnmounted = false

    const enableArtalk = computed(() => isString(artalkOptions.value.server))

    const initArtalk = async (): Promise<void> => {
      if (__VUEPRESS_SSR__) return

      initId += 1

      const id = initId

      artalk?.destroy()
      artalk = null

      const [{ default: Artalk }] = await Promise.all([
        import(/* webpackChunkName: "artalk" */ 'artalk/dist/Artalk.mjs'),
        wait(artalkOptions.value.delay ?? 800),
      ])

      if (isUnmounted || id !== initId) return

      loaded.value = true
      await nextTick()

      if (isUnmounted || id !== initId) return

      const instance = Artalk.init({
        preferRemoteConf: false,
        site: site.value.title,
        pageTitle: page.value.title,
        ...artalkOptions.value,
        el: artalkContainer.value!,
        pageKey: props.identifier,
        darkMode: props.darkmode,
      })

      artalk = instance

      if (artalkOptions.value.preferRemoteConf) {
        instance.on('mounted', () => {
          if (isUnmounted) return

          instance.setDarkMode(props.darkmode)
        })
      }
    }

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

    onUnmounted(() => {
      isUnmounted = true
      initId += 1
      artalk?.destroy()
      artalk = null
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
