import { describe, expect, it } from 'vitest'
import type { App } from 'vuepress/core'

import { prepareClientConfigFile } from '../../src/node/prepareClientConfigFile.js'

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

describe('media client config file', () => {
  it('should check for an existing global component with the app', async () => {
    const content = await prepareClientConfigFile(createApp(), ['ArtPlayer'])

    // Without the app, `hasGlobalComponent` reads the current instance during
    // `enhance`, where there is none, so it always reports false and the plugin
    // overwrites a component that the user registered globally.
    expect(content).toContain('hasGlobalComponent("ArtPlayer", app)')
    expect(content).not.toContain('hasGlobalComponent("ArtPlayer")')
  })

  it('should pass the app for every enabled component', async () => {
    const content = await prepareClientConfigFile(createApp(), [
      'ArtPlayer',
      'PDFViewer',
    ])

    expect(content).toContain('hasGlobalComponent("ArtPlayer", app)')
    expect(content).toContain('hasGlobalComponent("PDFViewer", app)')
  })
})
