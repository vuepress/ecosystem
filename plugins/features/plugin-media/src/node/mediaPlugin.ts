import { addViteSsrNoExternal } from '@vuepress/helper'
import type { PluginFunction } from 'vuepress/core'

import { registerAdvancedLinks } from './advancedLinks.js'
import { getDefine } from './getDefine.js'
import { logger, PLUGIN_NAME } from './logger.js'
import type { MediaPluginOptions } from './options.js'
import { prepareArtPlayerEntry } from './prepareArtPlayerEntry.js'
import { prepareClientConfigFile } from './prepareClientConfigFile.js'
import { prepareVideoJsEntry } from './prepareVideoJsEntry.js'
import { getEnabledComponents } from './utils.js'

export const mediaPlugin = (
  options: MediaPluginOptions = {},
): PluginFunction => {
  // The components are resolved once, so that the client config and the link
  // syntax always agree, and a missing package is only reported once
  const components = getEnabledComponents(options)

  return (app) => {
    if (app.env.isDebug) logger.info('Options:', options)

    return {
      name: PLUGIN_NAME,

      clientConfigFile: () => prepareClientConfigFile(app, components),

      define: getDefine(options),

      extendsBundlerOptions: (bundlerOptions: unknown) => {
        addViteSsrNoExternal(bundlerOptions, app, '@vuepress/helper')
      },

      extendsMarkdown: (md) => {
        registerAdvancedLinks(md, components)
      },

      onPrepared: async () => {
        await Promise.all([
          // A disabled or missing Artplayer must not be resolved, so the entry
          // is driven by the components that survived the availability check
          prepareArtPlayerEntry(app, components.includes('ArtPlayer')),
          prepareVideoJsEntry(app, options),
        ])
      },
    }
  }
}
