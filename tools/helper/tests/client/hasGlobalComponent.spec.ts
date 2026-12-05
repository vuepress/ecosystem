import { describe, expect, it } from 'vitest'
import { createApp } from 'vue'

import { hasGlobalComponent } from '../../src/client/utils/hasGlobalComponent.js'

const Badge = { name: 'Badge', render: (): null => null }

describe(hasGlobalComponent, () => {
  it('should detect the components of an app that is not mounted', () => {
    const app = createApp({ render: () => null })

    app.component('Badge', Badge)

    expect(hasGlobalComponent('Badge', app)).toBe(true)
    expect(hasGlobalComponent('Missing', app)).toBe(false)
  })

  it('should match the capitalized camelized name', () => {
    const app = createApp({ render: () => null })

    app.component('ThemeBadge', Badge)

    expect(hasGlobalComponent('theme-badge', app)).toBe(true)
  })

  it('should return false without an app or an active instance', () => {
    expect(hasGlobalComponent('Badge')).toBe(false)
  })
})
