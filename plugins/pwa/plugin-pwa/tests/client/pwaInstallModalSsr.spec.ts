import { renderVuePress } from '@vuepress/test-utils/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h } from 'vue'

import { PwaInstallModal } from '../../src/client/components/PwaInstallModal.js'
import type { PwaPluginLocaleData } from '../../src/shared/index.js'

// oxlint-disable vitest/no-hooks -- the storage and fetch stubs of each test are cleaned up after it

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

const Probe = defineComponent({
  name: 'PwaInstallModalSsrProbe',
  setup: () => (): VNode =>
    h(PwaInstallModal, { locales: { '/': locale }, show: true, useHint: true }),
})

describe('the install modal during SSR', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('renders without accessing the storage', async () => {
    const storage = {
      getItem: vi.fn<() => string | null>(() => null),
      removeItem: vi.fn<() => void>(),
      setItem: vi.fn<() => void>(),
    }
    const fetch = vi.fn<typeof globalThis.fetch>()

    vi.stubGlobal('localStorage', storage)
    vi.stubGlobal('fetch', fetch)

    await expect(renderVuePress({ rootComponent: Probe })).resolves.toContain(
      'install-modal',
    )

    // the modal reads the manifest only once it is mounted in a browser
    for (const method of Object.values(storage))
      expect(method).not.toHaveBeenCalled()

    expect(fetch).not.toHaveBeenCalled()
  })
})
