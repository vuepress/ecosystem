import { onMounted } from 'vue'

/**
 * Enable KaTeX's copy extension for the current component
 *
 * It must be called inside a component setup and loads the extension on mount
 * so rendered formulas can be copied as TeX source.
 *
 * 为当前组件启用 KaTeX 复制扩展
 *
 * 它必须在组件的 setup 中调用，并会在组件挂载时加载扩展，让渲染后的公式可以复制为 TeX 源码。
 */
export const useKatexCopy = (): void => {
  onMounted(async () => {
    if (__VUEPRESS_SSR__) return

    await import(
      // @ts-expect-error: katex copy-tex plugin is not typed
      /* webpackChunkName: "katex" */ 'katex/dist/contrib/copy-tex.min.js'
    )
  })
}
