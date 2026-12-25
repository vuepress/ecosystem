import type { FunctionalComponent, VNode } from 'vue'

/**
 * Render default slot content
 *
 * 渲染默认插槽内容
 *
 * @example
 *   ;<RenderDefault>
 *     <p>Content</p>
 *   </RenderDefault>
 *
 * @param _props - Unused component props / 未使用的组件属性
 * @param slots - Component slots / 组件插槽
 * @returns Default slot content / 默认插槽内容
 */
export const RenderDefault: FunctionalComponent<
  Record<string, never>,
  Record<string, never>,
  { default?: () => VNode | VNode[] | null }
> = (_props, { slots }) => slots.default?.() ?? null
