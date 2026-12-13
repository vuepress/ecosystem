// @vitest-environment happy-dom
import type { VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import type { TestApp, TestPageOptions } from '@vuepress/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'

import copyrightClientConfig from '../../src/client/config.js'
import { copyrightPlugin } from '../../src/node/index.js'
import type { CopyrightPluginOptions } from '../../src/node/index.js'

interface CopyrightContext {
  app: TestApp
  appElement: HTMLDivElement
  restore: () => void
  wrapper: VueWrapper
}

const mountCopyright = async (
  options: CopyrightPluginOptions,
  page: TestPageOptions = {},
  appElementId = 'app',
): Promise<CopyrightContext> => {
  const app = await createTestApp({ plugins: [copyrightPlugin(options)] })
  const restore = stubClientDefines(await collectClientDefines(app))

  const appElement = document.createElement('div')

  appElement.id = appElementId
  document.body.append(appElement)

  const wrapper = await mountVuePress({
    attachTo: appElement,
    clientConfigs: [copyrightClientConfig],
    content: '<p class="content">Hello world</p>',
    page: { path: '/', ...page },
  })

  await flushPromises()

  return { app, appElement, restore, wrapper }
}

const cleanupCopyright = ({
  app,
  appElement,
  restore,
  wrapper,
}: CopyrightContext): void => {
  wrapper.unmount()
  appElement.remove()
  restore()
  app.cleanup()
}

const selectContent = (element: Element): void => {
  const range = document.createRange()

  range.selectNodeContents(element)

  const selection = window.getSelection()!

  selection.removeAllRanges()
  selection.addRange(range)
}

const dispatchCopy = (
  target: Element,
): { event: Event; setData: ReturnType<typeof vi.fn> } => {
  const setData = vi.fn<(format: string, data: string) => void>()
  const event = new Event('copy', { bubbles: true, cancelable: true })

  Object.defineProperty(event, 'clipboardData', { value: { setData } })
  target.dispatchEvent(event)

  return { event, setData }
}

describe('copyright client config', () => {
  it('should append the copyright to the copied content', async () => {
    const context = await mountCopyright({
      author: 'Alice',
      global: true,
      license: 'MIT',
      triggerLength: 1,
    })

    try {
      selectContent(context.wrapper.find('.content').element)

      const { setData } = dispatchCopy(context.appElement)

      // the copyright is appended as an `<hr>` and a `.copyright` block, and
      // the line breaks of the copyright text become `<br>`
      expect(setData).toHaveBeenCalledWith(
        'text/html',
        expect.stringMatching(
          /<hr><div class="copyright">Copyright by Alice<br>License under MIT<br>/u,
        ),
      )
      expect(setData).toHaveBeenCalledWith(
        'text/plain',
        expect.stringContaining(
          'Hello world\n------\nCopyright by Alice\nLicense under MIT',
        ),
      )
    } finally {
      cleanupCopyright(context)
    }
  })

  it('should not throw when the copy event has no selection', async () => {
    const context = await mountCopyright({
      author: 'Alice',
      global: true,
      triggerLength: 1,
    })

    try {
      window.getSelection()!.removeAllRanges()

      const { setData } = dispatchCopy(context.appElement)

      expect(setData).not.toHaveBeenCalled()
    } finally {
      cleanupCopyright(context)
    }
  })

  it('should append the copyright when the selection reaches the trigger length', async () => {
    // "Hello world" is 11 characters long
    const context = await mountCopyright({
      author: 'Alice',
      global: true,
      triggerLength: 11,
    })

    try {
      selectContent(context.wrapper.find('.content').element)

      const { setData } = dispatchCopy(context.appElement)

      expect(setData).toHaveBeenCalledWith(
        'text/html',
        expect.stringContaining('Copyright by Alice'),
      )
    } finally {
      cleanupCopyright(context)
    }
  })

  it('should not append the copyright when the selection is too short', async () => {
    const context = await mountCopyright({
      author: 'Alice',
      global: true,
      triggerLength: 12,
    })

    try {
      selectContent(context.wrapper.find('.content').element)

      const { event, setData } = dispatchCopy(context.appElement)

      expect(setData).not.toHaveBeenCalled()
      expect(event.defaultPrevented).toBe(false)
    } finally {
      cleanupCopyright(context)
    }
  })

  it('should not append the copyright when the plugin is disabled', async () => {
    const context = await mountCopyright({ author: 'Alice', triggerLength: 1 })

    try {
      selectContent(context.wrapper.find('.content').element)

      const { setData } = dispatchCopy(context.appElement)

      expect(setData).not.toHaveBeenCalled()
    } finally {
      cleanupCopyright(context)
    }
  })

  it('should enable the plugin with the `copyright` frontmatter key', async () => {
    const context = await mountCopyright(
      { author: 'Alice', triggerLength: 1 },
      { frontmatter: { copyright: true } },
    )

    try {
      selectContent(context.wrapper.find('.content').element)

      const { setData } = dispatchCopy(context.appElement)

      expect(setData).toHaveBeenCalledWith(
        'text/html',
        expect.stringContaining('Copyright by Alice'),
      )
    } finally {
      cleanupCopyright(context)
    }
  })

  it('should read the copyright options from the `copyright` frontmatter key', async () => {
    const context = await mountCopyright(
      { author: 'Alice', global: true, triggerLength: 1 },
      { frontmatter: { copyright: { disableCopy: true } } },
    )

    try {
      selectContent(context.wrapper.find('.content').element)

      const { event, setData } = dispatchCopy(context.appElement)

      expect(event.defaultPrevented).toBe(true)
      expect(setData).not.toHaveBeenCalled()
    } finally {
      cleanupCopyright(context)
    }
  })

  it('should keep supporting the legacy `copy` frontmatter key', async () => {
    const context = await mountCopyright(
      { author: 'Alice', triggerLength: 1 },
      { frontmatter: { copy: true } },
    )

    try {
      selectContent(context.wrapper.find('.content').element)

      const { setData } = dispatchCopy(context.appElement)

      expect(setData).toHaveBeenCalledWith(
        'text/html',
        expect.stringContaining('Copyright by Alice'),
      )
    } finally {
      cleanupCopyright(context)
    }
  })

  it('should prefer the `copyright` frontmatter key over `copy`', async () => {
    const context = await mountCopyright(
      { author: 'Alice', global: true, triggerLength: 1 },
      { frontmatter: { copyright: false, copy: true } },
    )

    try {
      selectContent(context.wrapper.find('.content').element)

      const { setData } = dispatchCopy(context.appElement)

      expect(setData).not.toHaveBeenCalled()
    } finally {
      cleanupCopyright(context)
    }
  })

  it('should prevent the copy when copying is disabled', async () => {
    const context = await mountCopyright({
      author: 'Alice',
      disableCopy: true,
      global: true,
      triggerLength: 1,
    })

    try {
      selectContent(context.wrapper.find('.content').element)

      const { event, setData } = dispatchCopy(context.appElement)

      expect(event.defaultPrevented).toBe(true)
      expect(setData).not.toHaveBeenCalled()
    } finally {
      cleanupCopyright(context)
    }
  })

  it('should use the copyright data of the page', async () => {
    const context = await mountCopyright(
      { global: true, triggerLength: 1 },
      { data: { copyright: 'Custom copyright' } },
    )

    try {
      selectContent(context.wrapper.find('.content').element)

      const { setData } = dispatchCopy(context.appElement)

      expect(setData).toHaveBeenCalledWith(
        'text/html',
        expect.stringContaining('Custom copyright'),
      )
    } finally {
      cleanupCopyright(context)
    }
  })

  it('should use the canonical link in the copyright data of the page', async () => {
    const context = await mountCopyright(
      { canonical: 'https://example.com', global: true, triggerLength: 1 },
      { data: { copyright: 'Custom :link' } },
    )

    try {
      selectContent(context.wrapper.find('.content').element)

      const { setData } = dispatchCopy(context.appElement)

      expect(setData).toHaveBeenCalledWith(
        'text/html',
        expect.stringContaining('Custom https://example.com/'),
      )
    } finally {
      cleanupCopyright(context)
    }
  })

  it('should escape the copyright text in the copied HTML', async () => {
    const context = await mountCopyright(
      { global: true, triggerLength: 1 },
      { data: { copyright: 'Copyright <Alice & Bob>' } },
    )

    try {
      selectContent(context.wrapper.find('.content').element)

      const { setData } = dispatchCopy(context.appElement)

      expect(setData).toHaveBeenCalledWith(
        'text/html',
        expect.stringContaining('Copyright &lt;Alice &amp; Bob&gt;'),
      )
      expect(setData).toHaveBeenCalledWith(
        'text/plain',
        expect.stringContaining('Copyright <Alice & Bob>'),
      )
    } finally {
      cleanupCopyright(context)
    }
  })

  it('should disable the text selection of the app element', async () => {
    const context = await mountCopyright({
      disableSelection: true,
      global: true,
    })

    try {
      expect(context.appElement.style.userSelect).toBe('none')
    } finally {
      cleanupCopyright(context)
    }
  })

  it('should keep the text selection enabled by default', async () => {
    const context = await mountCopyright({})

    try {
      // the plugin must not override the selection styling of the site when it
      // is not disabling the selection
      expect(context.appElement.style.userSelect).toBe('')
    } finally {
      cleanupCopyright(context)
    }
  })

  it('should not throw when the app element is missing', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    try {
      const context = await mountCopyright(
        { author: 'Alice', global: true },
        {},
        'app-container',
      )

      try {
        expect(document.querySelector('#app')).toBeNull()
        expect(errorSpy).not.toHaveBeenCalled()
      } finally {
        cleanupCopyright(context)
      }
    } finally {
      errorSpy.mockRestore()
    }
  })

  it('should not treat `$` patterns of the copyright data as replacement patterns', async () => {
    const context = await mountCopyright(
      {
        author: 'A$&B',
        canonical: 'https://example.com/$&',
        global: true,
        license: 'M$$IT',
        triggerLength: 1,
      },
      { path: '/' },
    )

    try {
      selectContent(context.wrapper.find('.content').element)

      const { setData } = dispatchCopy(context.appElement)

      expect(setData).toHaveBeenCalledWith(
        'text/plain',
        expect.stringContaining(
          'Copyright by A$&B\nLicense under M$$IT\nhttps://example.com/$&/',
        ),
      )
    } finally {
      cleanupCopyright(context)
    }
  })
})
