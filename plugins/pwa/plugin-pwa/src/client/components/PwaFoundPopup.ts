import type { Slot } from '@vuepress/helper/client'
import { useLocale } from '@vuepress/helper/client'
import type { PropType, SlotsType, VNode } from 'vue'
import { Transition, defineComponent, h, onMounted, ref, shallowRef } from 'vue'

import { usePwaEvent } from '../composables/index.js'
import type { PwaPluginLocaleConfig } from '../types.js'
import { reloadWithNewSW } from '../utils/reloadWithNewSW.js'
import { UpdateIcon } from './icons.js'

import '@vuepress/helper/transition/fade-in-scale-up.css'
import '../styles/popup.scss'

export const PwaFoundPopup = defineComponent({
  name: 'PwaFoundPopup',

  props: {
    /** Locale data */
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

    onMounted(() => {
      const event = usePwaEvent()

      event.on('updatefound', () => {
        void navigator.serviceWorker.getRegistration().then((reg) => {
          // Check whether a valid service worker is active
          if (reg?.active) {
            registration.value = reg
            found.value = true
          }
        })
      })

      event.on('updated', () => {
        found.value = false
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
