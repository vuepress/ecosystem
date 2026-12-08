// @vitest-environment happy-dom
import { flushPromises } from '@vue/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import mitt from 'mitt'
import { describe, expect, it } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h, nextTick, provide } from 'vue'

import { PwaReadyPopup } from '../../src/client/components/PwaReadyPopup.js'
import { pwaEventSymbol } from '../../src/client/composables/usePwaEvent.js'
import type { PwaEvent } from '../../src/client/composables/usePwaEvent.js'
import type { PwaPluginLocaleData } from '../../src/shared/index.js'

const locale: PwaPluginLocaleData = {
  cancel: 'Cancel',
  close: 'Close',
  desc: 'Description',
  explain: 'Explanation',
  feature: 'Features',
  gotIt: 'Got it!',
  hint: 'New content found',
  install: 'Install',
  iOSInstall: 'Install on iOS',
  nextImage: 'Next image',
  prevImage: 'Previous image',
  update: 'New content is ready',
}

const locales = { '/': locale }

const createPopupProbe = (
  event: PwaEvent,
): ReturnType<typeof defineComponent> =>
  defineComponent({
    name: 'PwaReadyPopupProbe',
    setup() {
      provide(pwaEventSymbol, event)

      return (): VNode => h(PwaReadyPopup, { locales })
    },
  })

describe('the ready update popup', () => {
  it('shows the update hint with a namespaced class when the update is ready', async () => {
    const event: PwaEvent = mitt()

    const wrapper = await mountVuePress({
      rootComponent: createPopupProbe(event),
    })

    expect(wrapper.find('button.vp-pwa-update-popup').exists()).toBe(false)

    event.emit('updated', {
      active: {},
      installing: null,
      waiting: null,
    } as unknown as ServiceWorkerRegistration)
    await flushPromises()
    await nextTick()

    const button = wrapper.find('button.vp-pwa-update-popup')

    expect(button.exists()).toBe(true)
    expect(button.text()).toContain(locale.update)
    expect(button.find('.vp-pwa-popup-icon').exists()).toBe(true)
  })
})
