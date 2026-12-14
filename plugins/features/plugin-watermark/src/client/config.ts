import { computed } from 'vue'
import type { ClientConfig } from 'vuepress/client'
import { defineClientConfig, useFrontmatter } from 'vuepress/client'

import type { WatermarkPluginFrontmatter } from '../shared/options.js'
import { setupWatermark } from './composables/index.js'
import type { WatermarkOptions } from './helpers/index.js'
import { injectWatermarkConfig, useWatermarkOptions } from './helpers/index.js'

declare const __WM_GLOBAL__: boolean
declare const __WM_OPTIONS__: WatermarkOptions

const clientConfig: ClientConfig = defineClientConfig({
  enhance({ app }) {
    injectWatermarkConfig(app)
  },

  setup() {
    const frontmatter = useFrontmatter<WatermarkPluginFrontmatter>()
    const watermarkOptions = useWatermarkOptions(__WM_OPTIONS__)

    const enabled = computed(() => {
      const { watermark } = frontmatter.value

      return Boolean(watermark ?? __WM_GLOBAL__)
    })

    setupWatermark(watermarkOptions, enabled)
  },
})

export default clientConfig
