import { describe, expect, it } from 'vitest'
import { createApp } from 'vue'
import type { App } from 'vue'

import { Badge } from '../../src/client/components/global/index.js'
import { clientConfig } from '../../src/client/config.js'

const CustomBadge = { name: 'CustomBadge', render: (): null => null }

const enhance = async (app: App): Promise<void> => {
  await clientConfig.enhance?.({
    app,
    router: {} as never,
    siteData: {} as never,
  })
}

describe('client config', () => {
  it('should not override a Badge that is already registered globally', async () => {
    const app = createApp({ render: () => null })

    app.component('Badge', CustomBadge)

    await enhance(app)

    expect(app.component('Badge')).toBe(CustomBadge)
  })

  it('should register the theme Badge when there is none', async () => {
    const app = createApp({ render: () => null })

    await enhance(app)

    expect(app.component('Badge')).toBe(Badge)
  })
})
