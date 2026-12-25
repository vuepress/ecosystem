import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
// @vitest-environment happy-dom
// oxlint-disable vitest/no-hooks -- the module registry, document theme and spies are reset between tests
import type { App, Ref, VNode } from 'vue'

const flush = async (): Promise<void> => {
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 0)
  })
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 0)
  })
}

const mountConsumer = async (): Promise<{
  app: App
  container: HTMLElement
  darkmode: Ref<boolean>
}> => {
  const { createApp, h } = await import('vue')
  const { useDarkMode } =
    await import('../../src/client/composables/useDarkMode.js')

  let darkmode: Ref<boolean> | undefined
  const app = createApp({
    setup: () => {
      darkmode = useDarkMode()

      return (): VNode => h('div')
    },
  })
  const container = document.createElement('div')

  document.body.append(container)
  app.mount(container)

  return { app, container, darkmode: darkmode! }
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
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect')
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

    expect(disconnect).toHaveBeenCalledTimes(1)

    document.documentElement.dataset.theme = 'dark'
    await flush()

    expect(darkmode?.value).toBe(false)
  })

  it('should not subscribe without an active effect scope', async () => {
    const observe = vi.spyOn(MutationObserver.prototype, 'observe')
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect')
    const { createApp, h } = await import('vue')
    const { useDarkMode } =
      await import('../../src/client/composables/useDarkMode.js')

    document.documentElement.dataset.theme = 'dark'

    // A functional component render has a Vue instance (so inject() resolves
    // the default ref) but no active effect scope, so it has no lifecycle to
    // unsubscribe from.
    let darkmode: Ref<boolean> | undefined
    const FunctionalConsumer = (): ReturnType<typeof h> => {
      darkmode = useDarkMode()

      return h('div')
    }
    const app = createApp({ render: () => h(FunctionalConsumer) })
    const container = document.createElement('div')

    document.body.append(container)
    app.mount(container)

    expect(observe).not.toHaveBeenCalled()
    expect(darkmode?.value).toBe(false)

    app.unmount()
    container.remove()

    document.documentElement.dataset.theme = 'light'
    await flush()

    expect(darkmode?.value).toBe(false)
    expect(disconnect).not.toHaveBeenCalled()
  })

  it('should keep observing while another consumer is alive', async () => {
    const disconnect = vi.spyOn(MutationObserver.prototype, 'disconnect')

    document.documentElement.dataset.theme = 'dark'

    const first = await mountConsumer()
    const second = await mountConsumer()

    expect(first.darkmode.value).toBe(true)
    expect(second.darkmode.value).toBe(true)

    second.app.unmount()
    second.container.remove()

    expect(disconnect).not.toHaveBeenCalled()

    document.documentElement.dataset.theme = 'light'
    await flush()

    expect(first.darkmode.value).toBe(false)

    first.app.unmount()
    first.container.remove()

    expect(disconnect).toHaveBeenCalledTimes(1)
  })

  it('should observe again after all consumers unmount', async () => {
    const observe = vi.spyOn(MutationObserver.prototype, 'observe')

    document.documentElement.dataset.theme = 'dark'

    const first = await mountConsumer()

    first.app.unmount()
    first.container.remove()

    expect(observe).toHaveBeenCalledTimes(1)

    document.documentElement.dataset.theme = 'light'

    const second = await mountConsumer()

    expect(observe).toHaveBeenCalledTimes(2)
    expect(second.darkmode.value).toBe(false)

    document.documentElement.dataset.theme = 'dark'
    await flush()

    expect(second.darkmode.value).toBe(true)

    second.app.unmount()
    second.container.remove()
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

    const { app, container, darkmode } = await mountConsumer()

    app.unmount()
    container.remove()
    document.documentElement.dataset.theme = 'dark'
    await flush()

    expect(darkmode.value).toBe(false)
  })
})
