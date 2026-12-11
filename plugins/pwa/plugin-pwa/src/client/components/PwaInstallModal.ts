/* oxlint-disable no-console */
import { useLocale } from '@vuepress/helper/client'
import { useEventListener } from '@vueuse/core'
import type { PropType, VNode } from 'vue'
import { defineComponent, h, onMounted, shallowRef, watch } from 'vue'
import { withBase } from 'vuepress/client'

import type { AppManifest } from '../../shared/index.js'
import type { PwaPluginLocaleConfig } from '../types.js'
import { ArrowLeftIcon, ArrowRightIcon, CloseIcon } from './icons.js'

interface InstallPromptEvent extends Event {
  readonly platforms: string
  prompt: () => void
  readonly userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

interface ManifestCacheEntry {
  version: number
  timestamp: number
  manifest: AppManifest
}

const MANIFEST_STORAGE_KEY = 'manifest'
const MANIFEST_CACHE_VERSION = 1
const MANIFEST_CACHE_LIFETIME = 24 * 60 * 60 * 1000

const clearManifestCache = (): void => {
  try {
    localStorage.removeItem(MANIFEST_STORAGE_KEY)
  } catch {
    // An unavailable storage has nothing to clear
  }
}

const readManifestCache = (): AppManifest | undefined => {
  let content: string | null

  try {
    content = localStorage.getItem(MANIFEST_STORAGE_KEY)
  } catch {
    // An unavailable storage is treated as a cache miss
    return undefined
  }

  if (!content) return undefined

  try {
    const cache = JSON.parse(content) as Partial<ManifestCacheEntry> | null

    // The cache is dropped when it was written by an older version of the
    // plugin, has expired, or is malformed
    if (
      typeof cache?.version !== 'number' ||
      cache.version !== MANIFEST_CACHE_VERSION ||
      typeof cache.timestamp !== 'number' ||
      Date.now() - cache.timestamp > MANIFEST_CACHE_LIFETIME ||
      typeof cache.manifest !== 'object' ||
      cache.manifest == null ||
      Array.isArray(cache.manifest)
    ) {
      clearManifestCache()

      return undefined
    }

    return cache.manifest
  } catch {
    clearManifestCache()

    return undefined
  }
}

const writeManifestCache = (manifest: AppManifest): void => {
  try {
    localStorage.setItem(
      MANIFEST_STORAGE_KEY,
      JSON.stringify({
        version: MANIFEST_CACHE_VERSION,
        timestamp: Date.now(),
        manifest,
      } satisfies ManifestCacheEntry),
    )
  } catch {
    // A full or unavailable storage must not break the install modal
  }
}

const scrollToLeft = (): void => {
  const screenshotsDiv = document.querySelector('.vp-pwa-install-screenshot')

  if (screenshotsDiv) {
    screenshotsDiv.scrollBy({
      left: -screenshotsDiv.clientWidth,
      top: 0,
      behavior: 'smooth',
    })
  }
}

const scrollToRight = (): void => {
  const screenshotsDiv = document.querySelector('.vp-pwa-install-screenshot')

  if (screenshotsDiv) {
    screenshotsDiv.scrollBy({
      left: screenshotsDiv.clientWidth,
      top: 0,
      behavior: 'smooth',
    })
  }
}

/**
 * Modal that explains how to install the PWA
 *
 * 介绍如何安装 PWA 的弹窗
 */
export const PwaInstallModal = defineComponent({
  name: 'PwaInstallModal',

  props: {
    /** Locale data / 国际化配置数据 */
    locales: {
      type: Object as PropType<PwaPluginLocaleConfig>,
      required: true,
    },

    /**
     * Whether use hint message instead of showing a button
     *
     * 是否使用提示
     */
    useHint: Boolean,

    /**
     * Whether the modal is opened
     *
     * 弹窗是否已打开
     */
    show: Boolean,
  },

  emits: ['canInstall', 'hint', 'close'],

  setup(props, { emit }) {
    const locale = useLocale(props.locales)

    const manifest = shallowRef<AppManifest>({})
    const deferredPrompt = shallowRef<InstallPromptEvent>()

    const getManifest = async (): Promise<void> => {
      const cachedManifest = readManifestCache()

      if (cachedManifest) {
        manifest.value = cachedManifest

        return
      }

      try {
        const response = await fetch(withBase('manifest.webmanifest'))
        const data = (await response.json()) as AppManifest

        manifest.value = data
        writeManifestCache(data)
      } catch {
        console.error(
          '[PWA]: Error getting manifest, check that you have a valid web manifest or network connection',
        )
      }
    }

    const install = async (): Promise<void> => {
      if (deferredPrompt.value) {
        deferredPrompt.value.prompt()

        document.dispatchEvent(new CustomEvent('show'))

        const choiceResult = await deferredPrompt.value.userChoice

        console.info(
          choiceResult.outcome === 'accepted'
            ? 'PWA has been installed'
            : 'You choose to not install PWA',
        )

        emit('close', false)
        emit('canInstall', false)
      }
    }

    const hint = (): void => {
      console.info('You accepted the install hint')
      emit('hint')
    }

    onMounted(() => {
      // Browsers do not expose `BeforeInstallPromptEvent` as a global
      // constructor, so the event itself is the only reliable support check.
      useEventListener(window, 'beforeinstallprompt', (event) => {
        event.preventDefault()

        deferredPrompt.value = event as InstallPromptEvent
        emit('canInstall', true)
      })

      useEventListener(
        'keyup',
        (event): void => {
          if (event.key === 'Escape') emit('close', false)
        },
        { passive: true },
      )

      // The manifest is only needed by an opened modal, fetching it on mount
      // would request it on every page of every site that keeps the
      // installation entry enabled
      watch(
        () => props.show,
        (show) => {
          if (show) void getManifest()
        },
        { immediate: true },
      )
    })

    return (): VNode =>
      h('div', { id: 'install-modal-wrapper' }, [
        h('div', {
          class: 'vp-pwa-install-background',
          onClick: () => {
            emit('close', false)
          },
        }),

        h('div', { class: 'vp-pwa-install-modal' }, [
          h('div', { class: 'vp-pwa-install-header' }, [
            // close button
            h(
              'button',
              {
                'type': 'button',
                'class': 'vp-pwa-install-close-button',
                'aria-label': locale.value.close,
                'onClick': () => {
                  emit('close', false)
                },
              },
              h(CloseIcon),
            ),

            h('div', { class: 'vp-pwa-install-logo' }, [
              manifest.value.icons
                ? h('img', {
                    src: manifest.value.icons[0]?.src,
                    alt: 'App Logo',
                  })
                : null,
              h('div', { class: 'vp-pwa-install-title' }, [
                h('h1', manifest.value.short_name || manifest.value.name),
                h('p', { class: 'vp-pwa-install-desc' }, locale.value.explain),
              ]),
            ]),
          ]),

          h('div', { class: 'vp-pwa-install-content' }, [
            h('div', { class: 'vp-pwa-install-highlight' }, [
              manifest.value.features
                ? h('div', { class: 'vp-pwa-install-feature-wrapper' }, [
                    h('h3', locale.value.feature),
                    h(
                      'ul',
                      manifest.value.features.map((feature) =>
                        h('li', feature),
                      ),
                    ),
                  ])
                : null,

              manifest.value.screenshots
                ? h('div', { class: 'vp-pwa-install-screenshot-wrapper' }, [
                    h(
                      'button',
                      {
                        'type': 'button',
                        'aria-label': locale.value.prevImage,
                        'onClick': scrollToLeft,
                      },
                      h(ArrowLeftIcon),
                    ),
                    h('section', { class: 'vp-pwa-install-screenshot' }, [
                      manifest.value.screenshots.map((screenshot) =>
                        h(
                          'div',
                          h('img', {
                            src: screenshot.src,
                            alt: 'App Screenshot',
                          }),
                        ),
                      ),
                    ]),
                    h(
                      'button',
                      {
                        'type': 'button',
                        'aria-label': locale.value.nextImage,
                        'onClick': scrollToRight,
                      },
                      h(ArrowRightIcon),
                    ),
                  ])
                : null,
            ]),

            h('div', { class: 'vp-pwa-install-description' }, [
              h('h3', locale.value.desc),
              h('p', manifest.value.description),
            ]),
          ]),

          props.useHint
            ? h('div', { class: 'vp-pwa-install-ios-text', onClick: hint }, [
                h('p', locale.value.iOSInstall),
                h(
                  'button',
                  { type: 'button', class: 'vp-pwa-install-success' },
                  locale.value.gotIt,
                ),
              ])
            : h('div', { class: 'vp-pwa-install-button-wrapper' }, [
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'vp-pwa-install-button',
                    onClick: install,
                  },
                  [locale.value.install, h('span', manifest.value.short_name)],
                ),
                h(
                  'button',
                  {
                    type: 'button',
                    class: 'vp-pwa-install-cancel-button',
                    onClick: () => {
                      emit('close', false)
                    },
                  },
                  locale.value.cancel,
                ),
              ]),
        ]),
      ])
  },
})
