import { useEventListener } from '@vueuse/core'

const EXPAND_LABEL = 'Expand code block'
const COLLAPSE_LABEL = 'Collapse code block'

/**
 * Toggle the collapsed state of the code block of a collapsed lines element
 *
 * 切换折叠行元素所属代码块的折叠状态
 *
 * @param toggle - The collapsed lines element / 折叠行元素
 */
const toggleCollapsed = (toggle: HTMLElement): void => {
  const parent = toggle.parentElement

  if (!parent) return

  const collapsed = parent.classList.toggle('collapsed')

  toggle.setAttribute('aria-expanded', String(!collapsed))
  toggle.setAttribute('aria-label', collapsed ? EXPAND_LABEL : COLLAPSE_LABEL)

  if (collapsed) parent.scrollIntoView({ block: 'center', behavior: 'instant' })
}

/**
 * Setup collapsed lines functionality for code blocks
 *
 * 为代码块设置折叠行功能
 *
 * @example
 *   import { setupCollapsedLines } from '@vuepress/highlighter-helper/client'
 *
 *   // Use default selector
 *   setupCollapsedLines()
 *
 *   // Use custom selector
 *   setupCollapsedLines({
 *     selector: '.my-collapsed-lines',
 *   })
 *
 * @param options - Setup options / 设置选项
 * @param options.selector - CSS selector for collapsed lines elements / 折叠行元素的
 *   CSS 选择器
 */
export const setupCollapsedLines = ({
  selector = 'div[class*="language-"].has-collapsed-lines > .vp-collapsed-lines',
}: { selector?: string } = {}): void => {
  useEventListener(
    'click',
    (event) => {
      if (!(event.target instanceof HTMLElement)) return

      if (event.target.matches(selector)) toggleCollapsed(event.target)
    },
    { passive: true },
  )

  useEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return
    if (!(event.target instanceof HTMLElement)) return
    if (!event.target.matches(selector)) return

    // prevent the page from scrolling when the Space key is pressed
    event.preventDefault()
    toggleCollapsed(event.target)
  })
}
