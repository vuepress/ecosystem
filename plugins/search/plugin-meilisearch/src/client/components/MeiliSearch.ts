import { useAsyncInit, useLocale } from '@vuepress/helper/client'
import type { ExactLocaleConfig } from '@vuepress/helper/client'
import type { PropType, VNode } from 'vue'
import { computed, defineComponent, h, onMounted, watch } from 'vue'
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

    const { loaded, run: initialize } = useAsyncInit({
      load: async () => {
        const { docsearch } = await import('meilisearch-docsearch')

        return docsearch
      },
      setup: (docsearch) => {
        const { searchParams } = meilisearchOptions.value
        let rawFilter: (string[] | string)[] = []

        if (searchParams?.filter) {
          if (typeof searchParams.filter === 'string')
            rawFilter.push(searchParams.filter)
          else if (Array.isArray(searchParams.filter))
            rawFilter = searchParams.filter
        }
        const filter = [`lang=${lang.value}`, ...rawFilter]

        return docsearch({
          ...meilisearchOptions.value,
          searchParams: {
            ...meilisearchOptions.value.searchParams,
            filter,
          },
          container: '#docsearch',
        })
      },
      onError: (err) => {
        // oxlint-disable-next-line no-console
        console.error(
          '[@vuepress/plugin-meilisearch] Failed to initialize search',
          err,
        )
      },
    })

    onMounted(() => {
      void initialize()

      // reinitialize when locale changes
      watch(routeLocale, () => {
        void initialize()
      })
    })

    return (): (VNode | null)[] => [
      h('div', {
        id: 'docsearch',
        style: { display: loaded.value ? 'block' : 'none' },
      }),
      loaded.value
        ? null
        : h('div', { innerHTML: getSearchButtonTemplate(locale.value.button) }),
    ]
  },
})
