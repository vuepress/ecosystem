import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
// @vitest-environment happy-dom
// oxlint-disable vitest/no-hooks -- the module registry, document theme and spies are reset between tests
import type { Ref, VNode } from 'vue'

const flush = async (): Promise<void> => {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 0)
  })
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 0)
  })
}

describe('useDarkMode', () => {
  beforeEach(() => {
    vi.resetModules()
    document.documentElement.dataset.theme = ''
  })

  afterEach(() => {
    document.documentElement.dataset.theme = ''
    vi.restoreAllMocks()
  })

  it('should not observe the document when the module is evaluated', async () => {
    const observe = vi.spyOn(MutationObserver.prototype, 'observe')

    await import('../../src/client/composables/useDarkMode.js')

    expect(observe).not.toHaveBeenCalled()
  })

  it('should track the theme only while it has consumers', async () => {
    const observe = vi.spyOn(MutationObserver.prototype, 'observe')
    const { createApp, h } = await import('vue')
    const { useDarkMode } =
      await import('../../src/client/composables/useDarkMode.js')

    expect(observe).not.toHaveBeenCalled()

    document.documentElement.dataset.theme = 'dark'

    let darkmode: Readonly<Ref<boolean>> | undefined
    const app = createApp({
      setup: () => {
        darkmode = useDarkMode()

        return (): VNode => h('div')
      },
    })
    const container = document.createElement('div')

    document.body.append(container)
    app.mount(container)

    expect(observe).toHaveBeenCalledTimes(1)
    expect(darkmode?.value).toBe(true)

    document.documentElement.dataset.theme = 'light'
    await flush()

    expect(darkmode?.value).toBe(false)

    app.unmount()
    container.remove()
    document.documentElement.dataset.theme = 'dark'
    await flush()

    expect(darkmode?.value).toBe(false)
  })

  it('should not leak subscribers during SSR', async () => {
    const { createSSRApp, h } = await import('vue')
    const { renderToString } = await import('vue/server-renderer')

    vi.stubGlobal('document', undefined)

    try {
      const { useDarkMode } =
        await import('../../src/client/composables/useDarkMode.js')
      const app = createSSRApp({
        setup: () => {
          useDarkMode()

          return (): VNode => h('div')
        },
      })

      await renderToString(app)
    } finally {
      vi.unstubAllGlobals()
    }

    const { createApp } = await import('vue')
    const { useDarkMode } =
      await import('../../src/client/composables/useDarkMode.js')

    let darkmode: Readonly<Ref<boolean>> | undefined
    const app = createApp({
      setup: () => {
        darkmode = useDarkMode()

        return (): VNode => h('div')
      },
    })
    const container = document.createElement('div')

    document.body.append(container)
    app.mount(container)
    app.unmount()
    container.remove()

    document.documentElement.dataset.theme = 'dark'
    await flush()

    expect(darkmode?.value).toBe(false)
  })
})
