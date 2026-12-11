import type { ClientConfig } from 'vuepress/client'
import { defineClientConfig } from 'vuepress/client'

import { TocWithOptions } from './components/TocWithOptions.js'

declare const __TOC_COMPONENT_NAME__: string

const clientConfig: ClientConfig = defineClientConfig({
  enhance({ app }) {
    app.component(__TOC_COMPONENT_NAME__, TocWithOptions)
  },
})

export default clientConfig
