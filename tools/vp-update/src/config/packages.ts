export const VUE_RELATED_PACKAGES = [
  '@vue/compiler-core',
  '@vue/compiler-dom',
  '@vue/compiler-sfc',
  '@vue/compiler-ssr',
  '@vue/devtools-api',
  '@vue/reactivity',
  '@vue/reactivity-transform',
  '@vue/runtime-core',
  '@vue/runtime-dom',
  '@vue/server-renderer',
  '@vue/shared',
  'vue',
  'vue-router',
]

/**
 * Official packages that are updated from the `next` tag and pinned to the
 * exact version. The core `vuepress` package, the bundlers, and the tooling
 * packages (including `vp-update` itself) that do not match the plugin/theme
 * prefix below are listed explicitly. The prefix covers every plugin and theme;
 * it also matches the tooling package `@vuepress/theme-helper`, so that package
 * is not listed here.
 *
 * 从 `next` tag 更新并固定为精确版本的官方包。核心 `vuepress` 包、打包器，以及不匹配下面插件/主题前缀的工具包（包含
 * `vp-update` 自身）在此单独列出；该前缀覆盖所有插件与主题，同时也会匹配工具包
 * `@vuepress/theme-helper`，因此后者不需要列在这里。
 */
export const OFFICIAL_PACKAGES = [
  '@vuepress/bundler-rspack',
  '@vuepress/bundler-vite',
  '@vuepress/bundler-webpack',
  '@vuepress/helper',
  '@vuepress/highlighter-helper',
  '@vuepress/search-helper',
  '@vuepress/shiki-twoslash',
  '@vuepress/test-utils',
  'vp-update',
  'vuepress',
]

export const OFFICIAL_PLUGINS_AND_THEMES_REGEXP =
  /^@vuepress\/(?:plugin|theme)-/u

export const REMOVED_PACKAGES = ['vuepress-webpack', 'vuepress-vite']

export const DEPRECATED_PACKAGES = [
  '@vuepress/cli',
  '@vuepress/client',
  '@vuepress/core',
  '@vuepress/markdown',
  '@vuepress/shared',
  '@vuepress/utils',
]

export const THIRD_PARTY_PLUGINS = /^(?:@.*\/)?vuepress-plugin-/u

export const THIRD_PARTY_THEMES = /^(?:@.*\/)?vuepress-theme-/u

export const COMMON_PEERS = [
  'less',
  'less-loader',
  'sass',
  'sass-embedded',
  'sass-loader',
]
