import { useLocale } from '@vuepress/helper/client'
import { useEventListener, useToggle } from '@vueuse/core'
import type { PropType, VNode } from 'vue'
import { computed, defineComponent, h, onMounted, ref } from 'vue'

import type { PwaPluginLocaleConfig } from '../types.js'
import { PwaInstallModal } from './PwaInstallModal.js'

import '../styles/modal.scss'

interface SafariNavigator extends Navigator {
  // Available on Apple’s iOS Safari only.
  standalone: boolean
}

const getInstallStatus = (): boolean =>
  // iOS reports the display mode on the navigator
  (navigator as SafariNavigator).standalone ||
  // other browsers report it as a media query
  matchMedia('(display-mode: standalone)').matches

const isIOSDevice = (userAgent: string): boolean =>
  // regular iPhone
  userAgent.includes('iPhone') ||
  // regular iPad
  userAgent.includes('iPad') ||
  // iPad pro
  Boolean(
    userAgent.includes('Macintosh') &&
    navigator.maxTouchPoints &&
    navigator.maxTouchPoints > 2,
  )

const isSafariBrowser = (userAgent: string): boolean =>
  userAgent.includes('Safari') && !userAgent.includes('Chrome')

/**
 * The install entry of the PWA
 *
 * PWA 的安装入口
 */
export const PwaInstall = defineComponent({
  name: 'PwaInstall',

  props: {
    /** Locale data / 国际化配置数据 */
    locales: {
      type: Object as PropType<PwaPluginLocaleConfig>,
      required: true,
    },
  },

  setup(props) {
    const locale = useLocale(props.locales)
    const [isOpen, toggleIsOpen] = useToggle()

    const canInstall = ref(false)
    const isInstalled = ref(false)
    const isIOS = ref(false)
    const isSafari = ref(false)
    const hinted = ref(false)

    const useHint = computed(
      () => isIOS.value && isSafari.value && !hinted.value,
    )

    // the install entry is only meaningful while the site is not installed
    const showInstall = computed(
      () => !isInstalled.value && (canInstall.value || useHint.value),
    )

    const hint = (): void => {
      toggleIsOpen(false)
      hinted.value = true
      // do not notify again
      localStorage.setItem('iOS-pwa-hint', 'hinted')
    }

    onMounted(() => {
      const { userAgent } = navigator

      isInstalled.value = getInstallStatus()
      isIOS.value = isIOSDevice(userAgent)
      isSafari.value = isSafariBrowser(userAgent)
      hinted.value = Boolean(localStorage.getItem('iOS-pwa-hint'))

      // hide the install entry as soon as the site gets installed
      useEventListener(
        matchMedia('(display-mode: standalone)'),
        'change',
        () => {
          isInstalled.value = getInstallStatus()
        },
      )

      useEventListener(window, 'appinstalled', () => {
        isInstalled.value = true
      })
    })

    return (): VNode =>
      h('div', { id: 'pwa-install' }, [
        showInstall.value
          ? h(
              'button',
              {
                type: 'button',
                class: 'vp-pwa-install-modal-button',
                onClick: () => {
                  toggleIsOpen(true)
                },
              },
              locale.value.install,
            )
          : null,
        h(PwaInstallModal, {
          style: {
            display: isOpen.value ? 'block' : 'none',
          },
          locales: props.locales,
          useHint: useHint.value,
          show: isOpen.value,
          onCanInstall: (value: boolean) => {
            canInstall.value = value
          },
          onHint: () => {
            hint()
          },
          onClose: () => toggleIsOpen(false),
        }),
      ])
  },
})
