import type { DocSearchInstance, DocSearchProps } from '@docsearch/js'
import type { PropType, VNode } from 'vue'
import {
  computed,
  defineComponent,
  h,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'
import { useLang, useRouteLocale } from 'vuepress/client'

import type { DocSearchOptions } from '../../shared/index.js'
import {
  useDocSearchHotkeyListener,
  useDocSearchShim,
} from '../composables/index.js'
import { useDocSearchOptions } from '../helpers/index.js'
import {
  getIndices,
  getSearchButtonTemplate,
  pollToOpenDocSearch,
  preconnectToAlgolia,
} from '../utils/index.js'

export const DocSearch = defineComponent({
  name: 'DocSearch',

  props: {
    containerId: {
      type: String,
      default: 'docsearch-container',
    },
    options: {
      type: Object as PropType<DocSearchOptions>,
      default: () => ({}),
    },
  },

  setup(props) {
    const docSearchOptions = useDocSearchOptions()
    const docsearchShim = useDocSearchShim()
    const lang = useLang()
    const routeLocale = useRouteLocale()

    const hasInitialized = ref(false)
    const hasTriggered = ref(false)
    let stopPolling: (() => void) | undefined
    let isUnmounted = false

    // resolve docsearch options for current locale
    const options = computed<DocSearchProps>(() => {
      const { locales = {}, ...rest } = props.options

      return {
        ...docSearchOptions.value,
        ...rest,
        ...locales[routeLocale.value],
      }
    })

    /**
     * Import docsearch js and initialize
     *
     * @returns The DocSearch instance / DocSearch 实例
     */
    const initialize = async (): Promise<DocSearchInstance | undefined> => {
      if (__VUEPRESS_SSR__) return undefined

      const { default: docsearch } = await import('@docsearch/js')
      const { indices, ...rest } = options.value
      const instance = docsearch({
        ...docsearchShim,
        ...rest,
        container: `#${props.containerId}`,
        indices: getIndices(indices, lang.value),
      })
      // mark as initialized
      hasInitialized.value = true

      return instance
    }

    /** Initialize DocSearch and open it */
    const openDocSearch = async (): Promise<void> => {
      try {
        const instance = await initialize()

        if (isUnmounted || __VUEPRESS_SSR__) return

        // Prefer the instance API, so the modal opens even when hotkeys are
        // disabled. Fall back to synthetic keydown for older versions.
        if (instance && typeof instance.open === 'function') instance.open()
        else stopPolling = pollToOpenDocSearch()

        // re-initialize when route locale changes
        watch(routeLocale, initialize)
      } catch (err) {
        // allow the user to retry after an initialization failure
        hasTriggered.value = false
        // oxlint-disable-next-line no-console
        console.error('[@vuepress/plugin-docsearch] Failed to initialize', err)
      }
    }

    /** Trigger docsearch initialization and open it */
    const startDocsearch = (): void => {
      if (hasTriggered.value || hasInitialized.value) return
      // mark as triggered
      hasTriggered.value = true
      void openDocSearch()
    }

    // trigger when hotkey is pressed
    useDocSearchHotkeyListener(options, startDocsearch)

    // preconnect to algolia
    onMounted(() => {
      preconnectToAlgolia(options.value.appId)
    })

    onBeforeUnmount(() => {
      isUnmounted = true
      stopPolling?.()
      stopPolling = undefined
    })

    return (): (VNode | null)[] => [
      h('div', {
        id: props.containerId,
        style: { display: hasInitialized.value ? 'block' : 'none' },
      }),
      hasInitialized.value
        ? null
        : h('div', {
            class: 'docsearch-placeholder',
            onClick: startDocsearch,
            innerHTML: getSearchButtonTemplate(
              options.value.translations?.button,
            ),
          }),
    ]
  },
})
