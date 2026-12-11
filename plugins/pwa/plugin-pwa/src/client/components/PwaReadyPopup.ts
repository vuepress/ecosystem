import type { Slot } from '@vuepress/helper/client'
import { useLocale } from '@vuepress/helper/client'
import type { PropType, SlotsType, VNode } from 'vue'
import {
  Transition,
  computed,
  defineComponent,
  h,
  onMounted,
  onUnmounted,
  shallowRef,
} from 'vue'

import { usePwaEvent } from '../composables/index.js'
import type { PwaPluginLocaleConfig } from '../types.js'
import { reloadWithNewSW } from '../utils/reloadWithNewSW.js'
import { UpdateIcon } from './icons.js'

import '@vuepress/helper/transition/fade-in-scale-up.css'
import '../styles/popup.scss'

/**
 * Popup shown when new content is ready
 *
 * 新内容就绪时显示的更新弹窗
 */
export const PwaReadyPopup = defineComponent({
  name: 'PwaReadyPopup',

  props: {
    /** Locale data / 国际化配置数据 */
    locales: {
      type: Object as PropType<PwaPluginLocaleConfig>,
      required: true,
    },
  },

  slots: Object as SlotsType<{
    default?: Slot<{ isReady: boolean; reload: () => void }>
  }>,

  setup(props, { slots }) {
    const locale = useLocale(props.locales)
    const registration = shallowRef<ServiceWorkerRegistration>()

    const isReady = computed(() => Boolean(registration.value))

    const reload = (): void => {
      if (registration.value) {
        reloadWithNewSW(registration.value)
        registration.value = undefined
      }
    }

    const handleUpdated = (reg: ServiceWorkerRegistration): void => {
      registration.value = reg
    }

    onMounted(() => {
      // the event emitter is only provided in the browser, so it is resolved
      // on mount to keep the component renderable on the server
      const event = usePwaEvent()

      event.on('updated', handleUpdated)

      onUnmounted(() => {
        event.off('updated', handleUpdated)
      })
    })

    return (): VNode =>
      h(
        Transition,
        { name: 'fade-in-scale-up' },
        () =>
          slots.default?.({
            isReady: isReady.value,
            reload,
          }) ??
          (isReady.value
            ? h(
                'button',
                {
                  type: 'button',
                  class: 'vp-pwa-update-popup',
                  tabindex: 0,
                  onClick: () => {
                    reload()
                  },
                },
                [
                  locale.value.update,
                  h('span', { class: 'vp-pwa-popup-icon' }, h(UpdateIcon)),
                ],
              )
            : null),
      )
  },
})
