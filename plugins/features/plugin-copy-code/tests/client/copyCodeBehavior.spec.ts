// @vitest-environment happy-dom
import type { VueWrapper } from '@vue/test-utils'
import { flushPromises } from '@vue/test-utils'
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import { mountVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it, vi } from 'vitest'

import copyCodeClientConfig from '../../src/client/config.js'
import { copyCodePlugin } from '../../src/node/index.js'

// The clipboard itself is out of scope, only the copied text is asserted.
const { copiedTexts } = vi.hoisted(() => ({ copiedTexts: [] as string[] }))

vi.mock(import('@vueuse/core'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    useClipboard: (): { copy: (value: string) => Promise<void> } => ({
      copy: (value: string): Promise<void> => {
        copiedTexts.push(value)

        return Promise.resolve()
      },
    }),
  } as unknown as typeof actual
})

type CopyCodeOptions = Parameters<typeof copyCodePlugin>[0]

interface CopyCodeFixture {
  wrapper: VueWrapper
  cleanup: () => void
}

const mountCopyCode = async (
  options: CopyCodeOptions,
  content: string,
): Promise<CopyCodeFixture> => {
  const app = await createTestApp({ plugins: [copyCodePlugin(options)] })
  const restore = stubClientDefines(await collectClientDefines(app))

  const wrapper = await mountVuePress({
    attachTo: document.body,
    clientConfigs: [copyCodeClientConfig],
    content,
  })

  await flushPromises()

  return {
    wrapper,
    cleanup: (): void => {
      // unmount to dispose the window event listeners of the composable
      wrapper.unmount()
      // remove the copied hint so that the tests do not affect each other
      document.querySelector('#vp-message-container')?.remove()
      restore()
      app.cleanup()
    },
  }
}

describe('copy code behavior', () => {
  it('copies the code block matched by a custom selector', async () => {
    copiedTexts.length = 0

    const { wrapper, cleanup } = await mountCopyCode(
      { selector: '.custom-code' },
      `
        <div class="custom-wrapper">
          <div class="language-ts custom-code"><pre><code>const custom = 1</code></pre></div>
        </div>
        <div class="language-ts"><pre><code>const normal = 2</code></pre></div>
      `,
    )

    try {
      // only the matched code block gets a button
      expect(wrapper.findAll('button.vp-copy-code-button')).toHaveLength(1)

      await wrapper.find('button.vp-copy-code-button').trigger('click')
      await flushPromises()

      expect(copiedTexts).toStrictEqual(['const custom = 1'])
    } finally {
      cleanup()
    }
  })

  it('removes the ignored elements from the copied text', async () => {
    copiedTexts.length = 0

    const { wrapper, cleanup } = await mountCopyCode(
      {
        ignoreSelector: '.token.comment',
        selector: 'div[class*="language-"] pre',
      },
      `
        <div class="language-ts">
          <pre><code>const a = 1<span class="token comment">// comment</span></code></pre>
        </div>
      `,
    )

    try {
      await wrapper.find('button.vp-copy-code-button').trigger('click')
      await flushPromises()

      expect(copiedTexts).toStrictEqual(['const a = 1'])
    } finally {
      cleanup()
    }
  })

  it('shows the copied hint by default', async () => {
    copiedTexts.length = 0

    const { wrapper, cleanup } = await mountCopyCode(
      { selector: 'div[class*="language-"] pre' },
      '<div class="language-ts"><pre><code>const a = 1</code></pre></div>',
    )

    try {
      const button = wrapper.find('button.vp-copy-code-button')

      await button.trigger('click')
      await flushPromises()

      expect(button.classes()).toContain('copied')
    } finally {
      cleanup()
    }
  })

  it('copies inline code without a hint when the duration is 0', async () => {
    copiedTexts.length = 0

    const { wrapper, cleanup } = await mountCopyCode(
      { duration: 0, inline: 'code.inline-code' },
      '<p>Use <code class="inline-code">pnpm install</code> to install.</p>',
    )

    try {
      await wrapper.find('code.inline-code').trigger('dblclick')
      await flushPromises()

      expect(copiedTexts).toStrictEqual(['pnpm install'])
      // the hint is disabled, so no message container is created at all
      expect(document.querySelector('#vp-message-container')).toBeNull()
    } finally {
      cleanup()
    }
  })

  it('shows the copied hint for inline code by default', async () => {
    copiedTexts.length = 0

    const { wrapper, cleanup } = await mountCopyCode(
      { inline: 'code.inline-code' },
      '<p>Use <code class="inline-code">pnpm install</code> to install.</p>',
    )

    try {
      await wrapper.find('code.inline-code').trigger('dblclick')
      await flushPromises()

      expect(copiedTexts).toStrictEqual(['pnpm install'])
      expect(document.querySelector('#vp-message-container')).not.toBeNull()
    } finally {
      cleanup()
    }
  })

  it('disables the copied hint when the duration is 0', async () => {
    copiedTexts.length = 0

    const { wrapper, cleanup } = await mountCopyCode(
      { duration: 0, selector: 'div[class*="language-"] pre' },
      '<div class="language-ts"><pre><code>const a = 1</code></pre></div>',
    )

    try {
      const button = wrapper.find('button.vp-copy-code-button')

      await button.trigger('click')
      await flushPromises()

      expect(copiedTexts).toStrictEqual(['const a = 1'])
      expect(button.classes()).not.toContain('copied')
    } finally {
      cleanup()
    }
  })

  it('copies the whole inline code when the double click lands on a nested element', async () => {
    copiedTexts.length = 0

    const { wrapper, cleanup } = await mountCopyCode(
      { inline: 'code.inline-code' },
      '<p>Use <code class="inline-code"><span class="token">pnpm</span> install</code> to install.</p>',
    )

    try {
      await wrapper.find('.token').trigger('dblclick')
      await flushPromises()

      expect(copiedTexts).toStrictEqual(['pnpm install'])
    } finally {
      cleanup()
    }
  })

  it('copies inline code matched by the default selector', async () => {
    copiedTexts.length = 0

    const { wrapper, cleanup } = await mountCopyCode(
      { inline: true },
      '<div vp-content><p>Use <code><span class="token">pnpm</span> install</code></p></div>',
    )

    try {
      await wrapper.find('.token').trigger('dblclick')
      await flushPromises()

      expect(copiedTexts).toStrictEqual(['pnpm install'])
    } finally {
      cleanup()
    }
  })

  it('ignores click events whose target is not an element', async () => {
    copiedTexts.length = 0

    const { cleanup } = await mountCopyCode(
      { inline: 'code.inline-code' },
      '<div class="language-ts"><pre><code>const a = 1</code></pre></div>',
    )

    try {
      // `window` is not an element, so an unguarded handler throws a TypeError
      expect(() => window.dispatchEvent(new Event('click'))).not.toThrow()
      expect(() => window.dispatchEvent(new Event('dblclick'))).not.toThrow()

      // the text node of a code element is not an element either
      const textNode = document.querySelector('code')?.firstChild

      expect(() =>
        textNode?.dispatchEvent(new Event('dblclick', { bubbles: true })),
      ).not.toThrow()
      expect(copiedTexts).toStrictEqual([])
    } finally {
      cleanup()
    }
  })

  it('escapes the locale text of the copied hint', async () => {
    copiedTexts.length = 0

    const { wrapper, cleanup } = await mountCopyCode(
      {
        inline: 'code.inline-code',
        locales: {
          '/': { copied: '<b>&</b>', copy: 'Copy code' },
        },
      },
      '<p>Use <code class="inline-code">pnpm install</code> to install.</p>',
    )

    try {
      await wrapper.find('code.inline-code').trigger('dblclick')
      await flushPromises()

      const container = document.querySelector('#vp-message-container')

      // the locale text is shown literally instead of being parsed as HTML
      expect(container?.innerHTML).not.toContain('<b>')
      expect(container?.textContent).toContain('<b>&</b>')
    } finally {
      cleanup()
    }
  })
})
