import { createSearchDevClientConfig } from '@vuepress/search-helper/client'

// The registry is a static dependency of this self-accepting module. Its
// generated version changes whenever the index, store or locales are rewritten,
// so every bundler invalidates this module and the refreshed config terminates
// the old worker instead of leaving it on a stale module cache.
import { version as registryVersion } from '@temp/slimsearch/index.js'

import { searchConfig } from './define.js'

const clientConfig = createSearchDevClientConfig({
  ...searchConfig,
  createDevWorker: () =>
    new Worker(new URL('worker/dev.js', import.meta.url), {
      type: 'module',
      // Naming the worker after the registry version also keeps the generated
      // version in use, and makes each refreshed worker identifiable in devtools
      name: `search-${registryVersion}`,
    }),
})

// Self-accept in both bundlers: the refreshed config replaces the old one in
// place and terminates its worker, instead of reloading the page
import.meta.webpackHot?.accept()
import.meta.hot?.accept()

export default clientConfig
