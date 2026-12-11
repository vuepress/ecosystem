import type { FunctionalComponent } from 'vue'
import { h } from 'vue'

/**
 * Header props
 *
 * 标题属性
 */
export interface VPHeaderProps {
  /**
   * Header text
   *
   * 标题文本
   */
  text: string
  /**
   * Header anchor
   *
   * 标题锚点
   */
  anchor: string
  /**
   * Header level
   *
   * 标题级别
   *
   * @default 2
   */
  level?: number
}

/**
 * Header component
 *
 * 标题组件
 *
 * @returns The rendered header vnode / 渲染后的标题虚拟节点
 */
export const VPHeader: FunctionalComponent<VPHeaderProps> = ({
  level = 2,
  text,
  anchor,
}) =>
  h(
    `h${level || 2}`,
    { id: anchor, tabindex: '-1' },
    h('a', { href: `#${anchor}`, class: 'header-anchor' }, h('span', text)),
  )
