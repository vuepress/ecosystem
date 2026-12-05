// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'
import type { VNode } from 'vue'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'

import VPSwitch from '../../src/client/components/VPSwitch.vue'

const renderSwitch = (checked: boolean): VNode =>
  h(VPSwitch, { 'aria-checked': checked })

describe('theme appearance switch', () => {
  it('should hydrate the aria-checked state of the switch', async () => {
    // the server cannot know the color mode of the browser, it renders the
    // switch as unchecked
    const container = document.createElement('div')

    container.innerHTML = await renderToString(
      createSSRApp({ render: () => renderSwitch(false) }),
    )
    document.body.append(container)

    // the browser restores the dark color mode before the hydration, so the
    // client renders a checked switch over the markup of the server
    const app = createSSRApp({ render: () => renderSwitch(true) })

    app.mount(container)

    expect(
      container.querySelector('button')?.getAttribute('aria-checked'),
    ).toBe('true')
  })

  it('should hydrate the title of the switch', async () => {
    // the server resolves the title from the injected theme data
    const container = document.createElement('div')

    container.innerHTML = await renderToString(
      createSSRApp({ render: () => h(VPSwitch, { title: 'server title' }) }),
    )
    document.body.append(container)

    // the client re-renders the title from the active color mode, the declared
    // prop is patched during hydration
    const app = createSSRApp({
      render: () => h(VPSwitch, { title: 'client title' }),
    })

    app.mount(container)

    expect(container.querySelector('button')?.getAttribute('title')).toBe(
      'client title',
    )
  })
})
