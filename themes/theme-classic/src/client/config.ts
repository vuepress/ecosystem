import { hasGlobalComponent } from '@vuepress/helper/client'
import type { ClientConfig } from 'vuepress/client'
import { defineClientConfig } from 'vuepress/client'

import { setupDarkMode } from '@theme/useDarkMode'
import { setupHeaders } from '@theme/useHeaders'
import { setupSidebarItems } from '@theme/useSidebarItems'

import { Badge } from './components/global/index.js'
import Layout from './layouts/Layout.vue'
import NotFound from './layouts/NotFound.vue'

import '@vuepress/helper/colors.css'
import '@vuepress/helper/normalize.css'
import './styles/index.scss'

/**
 * Client config of the classic theme
 *
 * 经典主题的客户端配置
 */
export const clientConfig: ClientConfig = defineClientConfig({
  enhance({ app }) {
    if (!hasGlobalComponent('Badge', app)) app.component('Badge', Badge)
  },

  setup() {
    setupDarkMode()
    setupHeaders()
    setupSidebarItems()
  },

  layouts: {
    Layout,
    NotFound,
  },
})

export default clientConfig
