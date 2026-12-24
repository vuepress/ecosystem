import { createSearchDevClientConfig } from '@vuepress/search-helper/client'

// Importing the locale registry keeps it and the locale chunks it imports in
// the client module graph, so rewriting any of them invalidates this module.
// The worker still imports the registry itself.
// oxlint-disable-next-line import/no-unassigned-import
import '@temp/slimsearch/index.js'

import { searchConfig } from './define.js'

const clientConfig = createSearchDevClientConfig({
  ...searchConfig,
  createDevWorker: () =>
    new Worker(new URL('worker/dev.js', import.meta.url), { type: 'module' }),
})

// Self-accept in both bundlers: the refreshed config replaces the old one in
// place and terminates its worker, instead of reloading the page
import.meta.webpackHot?.accept()
import.meta.hot?.accept()

export default clientConfig
