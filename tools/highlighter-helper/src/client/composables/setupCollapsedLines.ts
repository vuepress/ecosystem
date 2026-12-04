import { useEventListener } from '@vueuse/core'
import { onContentUpdated } from 'vuepress/client'

const SELECTOR =
  'div[class*="language-"].has-collapsed-lines > .collapsed-lines'

/**
 * Expose a collapsed lines toggle to assistive technologies
 *
 * 让折叠行开关可被辅助技术访问
 *
 * @param toggle - The collapsed lines toggle / 折叠行开关
 */
const enhanceToggle = (toggle: HTMLElement): void => {
  const block = toggle.parentElement

  if (!block) return

  toggle.setAttribute('role', 'button')
  toggle.setAttribute('tabindex', '0')
  toggle.setAttribute(
    'aria-expanded',
    String(!block.classList.contains('collapsed')),
  )
}

/**
 * Toggle the collapsed state of the code block of a collapsed lines toggle
 *
 * 切换折叠行开关所在代码块的折叠状态
 *
 * @param toggle - The collapsed lines toggle / 折叠行开关
 */
const toggleCollapsed = (toggle: HTMLElement): void => {
  const block = toggle.parentElement

  if (!block) return

  const collapsed = block.classList.toggle('collapsed')

  toggle.setAttribute('aria-expanded', String(!collapsed))

  if (collapsed) block.scrollIntoView({ block: 'center', behavior: 'instant' })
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
  selector = SELECTOR,
}: { selector?: string } = {}): void => {
  onContentUpdated((reason) => {
    if (reason === 'beforeUnmount') return

    for (const toggle of document.querySelectorAll<HTMLElement>(selector))
      enhanceToggle(toggle)
  })

  useEventListener(
    'click',
    (event) => {
      const target = event.target as HTMLElement
      if (target.matches(selector)) toggleCollapsed(target)
    },
    { passive: true },
  )

  useEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return

    const target = event.target as HTMLElement
    if (!target.matches(selector)) return

    // prevent scrolling the page when Space is pressed
    event.preventDefault()
    toggleCollapsed(target)
  })
}
