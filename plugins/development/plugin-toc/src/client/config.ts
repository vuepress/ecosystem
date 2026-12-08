import { defineClientConfig } from 'vuepress/client'

import { TocWithOptions } from './components/TocWithOptions.js'

declare const __TOC_COMPONENT_NAME__: string

export default defineClientConfig({
  enhance({ app }) {
    app.component(__TOC_COMPONENT_NAME__, TocWithOptions)
  },
})
