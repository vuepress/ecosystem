// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'
import type { VNode } from 'vue'
import { createApp, defineComponent, h, nextTick, ref } from 'vue'

import { enhanceTwoslash } from '../../src/client/enhanceTwoslash.js'

const { recomputeAllPoppers } = vi.hoisted(() => ({
  recomputeAllPoppers: vi.fn<() => void>(),
}))

// FloatingVue needs a layout to position the poppers, so the call of
// `recomputeAllPoppers` is the only observable behavior here
vi.mock(import('floating-vue'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    default: { install: (): void => {} },
    recomputeAllPoppers,
  } as unknown as typeof actual
})

const TAB_COUNT = 2

// Enhance a new app, which registers the listeners on the first call
const enhanceApp = (): void => {
  enhanceTwoslash(createApp({ render: (): null => null }))
}

// Mount a component that switches code tabs like `VPCodeTabs` of
// `@vuepress/plugin-markdown-tab`. The stub mirrors the markup and the keyboard
// behavior of that component, so it has to be updated when they change.
const mountCodeTabs = (): {
  container: HTMLElement
  unmount: () => void
  activePanels: string[]
} => {
  recomputeAllPoppers.mockReset()

  const container = document.createElement('div')
  document.body.append(container)

  const CodeTabs = defineComponent({
    setup() {
      const activeIndex = ref(0)

      const activate = (index: number): void => {
        activeIndex.value = index
      }

      return (): VNode =>
        h('div', { class: 'vp-code-tabs' }, [
          h(
            'div',
            { class: 'vp-code-tabs-nav', role: 'tablist' },
            Array.from({ length: TAB_COUNT }, (_, index) =>
              h(
                'button',
                {
                  type: 'button',
                  class: [
                    'vp-code-tab-nav',
                    { active: activeIndex.value === index },
                  ],
                  role: 'tab',
                  onClick: () => activate(index),
                  onKeydown: (event: KeyboardEvent) => {
                    if (event.key === ' ' || event.key === 'Enter') {
                      event.preventDefault()
                      activate(index)
                    } else if (event.key === 'ArrowRight') {
                      event.preventDefault()
                      activate((index + 1) % TAB_COUNT)
                    } else if (event.key === 'ArrowLeft') {
                      event.preventDefault()
                      activate(index === 0 ? TAB_COUNT - 1 : index - 1)
                    }
                  },
                },
                `Tab ${index}`,
              ),
            ),
          ),
          Array.from({ length: TAB_COUNT }, (_, index) =>
            h(
              'div',
              {
                class: ['vp-code-tab', { active: activeIndex.value === index }],
              },
              `Panel ${index}`,
            ),
          ),
        ])
    },
  })

  const app = createApp(CodeTabs)
  app.mount(container)

  // Record the active panel at the moment the poppers are recomputed
  const activePanels: string[] = []

  recomputeAllPoppers.mockImplementation(() => {
    activePanels.push(
      [...container.querySelectorAll('.vp-code-tab.active')]
        .map((panel) => panel.textContent)
        .join(''),
    )
  })

  return {
    container,
    activePanels,
    unmount: (): void => {
      app.unmount()
      container.remove()
    },
  }
}

const clickTab = (container: HTMLElement, index: number): void => {
  container
    .querySelectorAll('.vp-code-tab-nav')
    .item(index)
    .dispatchEvent(new MouseEvent('click', { bubbles: true }))
}

const pressKey = (container: HTMLElement, index: number, key: string): void => {
  container
    .querySelectorAll('.vp-code-tab-nav')
    .item(index)
    .dispatchEvent(new KeyboardEvent('keydown', { bubbles: true, key }))
}

describe(enhanceTwoslash, () => {
  it('recomputes the poppers once the new tab is rendered', async () => {
    enhanceApp()

    const { container, activePanels, unmount } = mountCodeTabs()

    clickTab(container, 1)

    // The poppers have to be positioned against the updated DOM, so they are
    // not recomputed before Vue has patched it
    expect(recomputeAllPoppers).not.toHaveBeenCalled()

    await nextTick()

    expect(recomputeAllPoppers).toHaveBeenCalledTimes(1)
    expect(activePanels).toStrictEqual(['Panel 1'])

    unmount()
  })

  it('recomputes the poppers when a tab is switched with the keyboard', async () => {
    enhanceApp()

    const { container, activePanels, unmount } = mountCodeTabs()

    pressKey(container, 0, 'ArrowRight')

    await nextTick()

    expect(recomputeAllPoppers).toHaveBeenCalledTimes(1)
    expect(activePanels).toStrictEqual(['Panel 1'])

    unmount()
  })

  it.each([' ', 'Enter'])(
    'recomputes the poppers when a tab is activated with the %j key',
    async (key) => {
      enhanceApp()

      const { container, activePanels, unmount } = mountCodeTabs()

      pressKey(container, 1, key)

      await nextTick()

      expect(recomputeAllPoppers).toHaveBeenCalledTimes(1)
      expect(activePanels).toStrictEqual(['Panel 1'])

      unmount()
    },
  )

  it('ignores clicks inside a code tab panel', async () => {
    enhanceApp()
    recomputeAllPoppers.mockReset()

    // A panel is a sibling of the tab buttons, and clicking it does not switch
    // the tab, so the poppers keep their position
    const panel = document.createElement('div')

    panel.className = 'vp-code-tab active'
    document.body.append(panel)
    panel.dispatchEvent(new MouseEvent('click', { bubbles: true }))

    await nextTick()

    expect(recomputeAllPoppers).not.toHaveBeenCalled()

    panel.remove()
  })

  it('ignores key presses that are not on a code tab button', async () => {
    enhanceApp()
    recomputeAllPoppers.mockReset()

    // A tab button prevents the default action of the keys, so the input has to
    // be somewhere else to check that the listeners are scoped to the buttons
    const panel = document.createElement('div')
    const input = document.createElement('input')

    panel.className = 'vp-code-tab'
    panel.append(input)
    document.body.append(panel)
    input.dispatchEvent(
      new KeyboardEvent('keydown', { bubbles: true, key: 'Enter' }),
    )

    await nextTick()

    expect(recomputeAllPoppers).not.toHaveBeenCalled()

    panel.remove()
  })

  it('ignores clicks that are not related to a code tab', async () => {
    enhanceApp()
    recomputeAllPoppers.mockReset()

    const button = document.createElement('button')

    document.body.append(button)
    button.dispatchEvent(new MouseEvent('click', { bubbles: true }))

    await nextTick()

    expect(recomputeAllPoppers).not.toHaveBeenCalled()

    button.remove()
  })

  it('registers the listeners only once', async () => {
    enhanceApp()
    enhanceApp()

    const { container, unmount } = mountCodeTabs()

    clickTab(container, 1)

    await nextTick()

    expect(recomputeAllPoppers).toHaveBeenCalledTimes(1)

    unmount()
  })
})
