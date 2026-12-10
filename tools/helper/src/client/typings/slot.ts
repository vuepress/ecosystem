import type { VNode } from 'vue'

const NO_PROPS_MARKER = Symbol('NO_PROPS_MARKER')
type NoPropsMarker = typeof NO_PROPS_MARKER

/**
 * The content of a Vue slot
 *
 * Vue 插槽的内容
 */
export type SlotContent = VNode | VNode[] | string | null | undefined

/**
 * The content of a required Vue slot, null and undefined are not allowed
 *
 * 必填 Vue 插槽的内容，不允许 null 和 undefined
 */
export type RequiredSlotContent = NonNullable<SlotContent>

/**
 * The content of a Vue slot that renders a single node
 *
 * 渲染单个节点的 Vue 插槽内容
 */
export type SingleSlotContent = VNode | string | null | undefined

/**
 * A Vue slot that returns slot content
 *
 * 返回插槽内容的 Vue 插槽
 */
export type Slot<Props = NoPropsMarker> = Props extends NoPropsMarker
  ? () => SlotContent
  : (props: Props) => SlotContent

/**
 * A Vue slot that must return slot content
 *
 * 必须返回插槽内容的 Vue 插槽
 */
export type RequiredSlot<Props = NoPropsMarker> = Props extends NoPropsMarker
  ? () => RequiredSlotContent
  : (props: Props) => RequiredSlotContent

/**
 * A Vue slot that renders a single node
 *
 * 渲染单个节点的 Vue 插槽
 */
export type SingleSlot<Props = NoPropsMarker> = Props extends NoPropsMarker
  ? () => SingleSlotContent
  : (props: Props) => SingleSlotContent
