import { darkModeSymbol } from '@vuepress/helper/client'
import {
  useThemeData,
  useThemeLocaleData,
} from '@vuepress/plugin-theme-data/client'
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
    // the raw theme data is a module-level ref, so it is available before the
    // app is set up, unlike the merged theme locale data
    const themeData = useThemeData<ThemeConfig>()
    // the merged locale data is a computed ref, so the locale level option is
    // read lazily and follows the route
    const themeLocaleData = app.runWithContext(() =>
      useThemeLocaleData<ThemeConfig>(),
    )
    const isDark = createDarkModeRef(
      () =>
        themeLocaleData.value.appearance ?? themeData.value.appearance ?? true,
    )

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
