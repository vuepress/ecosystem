import { useLocale } from '@vuepress/helper/client'
import type { ExactLocaleConfig } from '@vuepress/helper/client'
import type { PropType, VNode } from 'vue'
import {
  computed,
  defineComponent,
  h,
  onMounted,
  onUnmounted,
  ref,
  watch,
} from 'vue'
import { useData } from 'vuepress/client'

import type {
  MeiliSearchLocaleData,
  MeiliSearchOptions,
} from '../../shared/index.js'
import { getSearchButtonTemplate } from '../utils/getSearchButtonTemplate.js'

export const MeiliSearch = defineComponent({
  name: 'MeiliSearch',

  props: {
    options: {
      type: Object as PropType<MeiliSearchOptions>,
      required: true,
    },

    locales: {
      type: Object as PropType<ExactLocaleConfig<MeiliSearchLocaleData>>,
      required: true,
    },
  },

  setup(props) {
    const { lang, routeLocale } = useData()
    const locale = useLocale(props.locales)

    const meilisearchOptions = computed(() => ({
      ...props.options,
      translations: locale.value,
    }))

    const hasInitialized = ref(false)
    let destroy: (() => void) | undefined
    let isUnmounted = false
    let latestInitializationId = 0

    const initialize = async (): Promise<void> => {
      if (__VUEPRESS_SSR__ || isUnmounted) return

      latestInitializationId += 1
      const initializationId = latestInitializationId

      const { docsearch } = await import('meilisearch-docsearch')

      // The component may have been unmounted, or a newer initialization may
      // have been requested, while the SDK was loading.
      if (isUnmounted || initializationId !== latestInitializationId) return

      // destroy the previous instance before creating a new one
      destroy?.()
      destroy = undefined

      const { searchParams } = meilisearchOptions.value
      let rawFilter: (string[] | string)[] = []

      if (searchParams?.filter) {
        if (typeof searchParams.filter === 'string')
          rawFilter.push(searchParams.filter)
        else if (Array.isArray(searchParams.filter))
          rawFilter = searchParams.filter
      }
      const filter = [`lang=${lang.value}`, ...rawFilter]

      destroy = docsearch({
        ...meilisearchOptions.value,
        searchParams: {
          ...meilisearchOptions.value.searchParams,
          filter,
        },
        container: '#docsearch',
      })

      hasInitialized.value = true
    }

    const reinitialize = async (): Promise<void> => {
      try {
        await initialize()
      } catch (err) {
        hasInitialized.value = false
        // oxlint-disable-next-line no-console
        console.error(
          '[@vuepress/plugin-meilisearch] Failed to initialize search',
          err,
        )
      }
    }

    onMounted(() => {
      void reinitialize()

      // reinitialize when locale changes
      watch(routeLocale, () => {
        void reinitialize()
      })
    })

    onUnmounted(() => {
      isUnmounted = true
      destroy?.()
      destroy = undefined
    })

    return (): (VNode | null)[] => [
      h('div', {
        id: 'docsearch',
        style: { display: hasInitialized.value ? 'block' : 'none' },
      }),
      hasInitialized.value
        ? null
        : h('div', {
            innerHTML: getSearchButtonTemplate(locale.value.button),
          }),
    ]
  },
})
