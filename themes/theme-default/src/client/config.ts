import { darkModeSymbol } from '@vuepress/helper/client'
import { useThemeData } from '@vuepress/plugin-theme-data/client'
import { watchImmediate } from '@vueuse/core'
import { defineClientConfig } from 'vuepress/client'

import type { ThemeConfig } from '../shared/index.js'
import {
  createDarkModeRef,
  setupRawContainerLinks,
  themeDarkModeSymbol,
} from './composables/index.js'

import './styles/fonts.css'
import theme from './theme.js'

export default defineClientConfig({
  enhance({ app }) {
    // the appearance is a site-wide option, it is read from the root theme data
    const themeData = useThemeData<ThemeConfig>()
    const isDark = createDarkModeRef(() => themeData.value.appearance ?? true)

    app.provide(themeDarkModeSymbol, isDark)
    // share the writable dark mode state with the ecosystem plugins
    app.provide(darkModeSymbol, isDark)

    watchImmediate(isDark, (value) => {
      if (typeof document === 'undefined') return
      document.documentElement.dataset.theme = value ? 'dark' : 'light'
    })
    // the links inside the `raw` container bypass the SPA router
    setupRawContainerLinks()

    theme.enhanceApp({ app })
  },

  layouts: {
    Layout: theme.Layout,
    NotFound: theme.Layout,
  },
})
