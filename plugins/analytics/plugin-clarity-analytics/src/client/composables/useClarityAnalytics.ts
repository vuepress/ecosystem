import type { ClarityOptions } from '../../shared/index.js'
// oxlint-disable-next-line import/no-unassigned-import
import './declare.js'

/**
 * Initialize Clarity Analytics tracking
 *
 * 初始化 Clarity Analytics 追踪
 *
 * Injects Clarity tracking script and configures tracking behavior. The global
 * `clarity()` function will be available for custom event tracking.
 *
 * 注入 Clarity 追踪脚本并配置追踪行为。 全局 `clarity` 函数可用于自定义事件追踪。
 *
 * @example
 *   useClarityAnalytics({ id: 'your-clarity-project-id' })
 *
 * @param options - Clarity Analytics options / Clarity Analytics 配置项
 * @see https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-api
 */
export const useClarityAnalytics = ({
  id,
  crossOrigin,
}: ClarityOptions): void => {
  if (__VUEPRESS_SSR__) return

  // avoid duplicated import
  if ('clarity' in window) return

  // init clarity
  // oxlint-disable-next-line func-names
  window.clarity = function (): void {
    // @ts-expect-error: Property 'q' does not exist on type
    // oxlint-disable-next-line typescript/no-unsafe-member-access, typescript/no-unsafe-call, prefer-rest-params, id-length
    ;(window.clarity.q ??= []).push(arguments)
  }

  const script = document.createElement('script')
  script.src = `https://www.clarity.ms/tag/${id}`
  script.async = true
  if (crossOrigin !== undefined) script.crossOrigin = crossOrigin

  document.head.append(script)
}
