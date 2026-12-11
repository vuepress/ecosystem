import type { Slot } from '@vuepress/helper/client'
import { useLocale } from '@vuepress/helper/client'
import type { PropType, SlotsType, VNode } from 'vue'
import {
  Transition,
  defineComponent,
  h,
  onMounted,
  onUnmounted,
  ref,
  shallowRef,
} from 'vue'

import { usePwaEvent } from '../composables/index.js'
import type { PwaPluginLocaleConfig } from '../types.js'
import { reloadWithNewSW } from '../utils/reloadWithNewSW.js'
import { UpdateIcon } from './icons.js'

import '@vuepress/helper/transition/fade-in-scale-up.css'
import '../styles/popup.scss'

/**
 * Popup shown when new content is found
 *
 * 发现新内容时显示的提示弹窗
 */
export const PwaFoundPopup = defineComponent({
  name: 'PwaFoundPopup',

  props: {
    /** Locale data / 国际化配置数据 */
    locales: {
      type: Object as PropType<PwaPluginLocaleConfig>,
      required: true,
    },
  },

  slots: Object as SlotsType<{
    default?: Slot<{ found: boolean; refresh: () => void }>
  }>,

  setup(props, { slots }) {
    const locale = useLocale(props.locales)
    const found = ref(false)
    const registration = shallowRef<ServiceWorkerRegistration>()

    const refresh = (): void => {
      if (!found.value) return

      found.value = false
      reloadWithNewSW(registration.value)
      registration.value = undefined
    }

    const handleUpdateFound = (): void => {
      void navigator.serviceWorker.getRegistration().then((reg) => {
        // Check whether a valid service worker is active
        if (reg?.active) {
          registration.value = reg
          found.value = true
        }
      })
    }

    const handleUpdated = (): void => {
      found.value = false
    }

    onMounted(() => {
      // the event emitter is only provided in the browser, so it is resolved
      // on mount to keep the component renderable on the server
      const event = usePwaEvent()

      event.on('updatefound', handleUpdateFound)
      event.on('updated', handleUpdated)

      onUnmounted(() => {
        event.off('updatefound', handleUpdateFound)
        event.off('updated', handleUpdated)
      })
    })

    return (): VNode =>
      h(
        Transition,
        { name: 'fade-in-scale-up' },
        () =>
          slots.default?.({
            found: found.value,
            refresh,
          }) ??
          (found.value
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'vp-pwa-hint-popup',
                  tabindex: 0,
                  onClick: () => {
                    refresh()
                  },
                },
                [
                  locale.value.hint,
                  h('span', { class: 'vp-pwa-popup-icon' }, h(UpdateIcon)),
                ],
              )
            : null),
      )
  },
})
