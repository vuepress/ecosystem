import { describe, expect, it } from 'vitest'
import type { App } from 'vuepress/core'

import { prepareConfigFile } from '../src/node/prepareConfigFile.js'

/**
 * A stub app that returns the generated content instead of writing it
 *
 * @returns The stub app / 桩 app
 */
const createApp = (): App =>
  ({
    writeTemp: (_filePath: string, content: string): Promise<string> =>
      Promise.resolve(content),
  }) as unknown as App

describe('icon client config file', () => {
  it('should check for an existing global component with the app', async () => {
    const content = await prepareConfigFile(createApp(), {}, 'iconify')

    // Without the app, `hasGlobalComponent` reads the current instance during
    // `enhance`, where there is none, so it always reports false and the plugin
    // overwrites a component that the user registered globally.
    expect(content).toContain('hasGlobalComponent("VPIcon", app)')
    expect(content).not.toContain('hasGlobalComponent("VPIcon")')
  })

  it('should pass the app for a custom component name', async () => {
    const content = await prepareConfigFile(
      createApp(),
      { component: 'SiteIcon' },
      'iconify',
    )

    expect(content).toContain('hasGlobalComponent("SiteIcon", app)')
  })
})
