import type { Component, PropType, VNode } from 'vue'
import { Transition, TransitionGroup, defineComponent, h } from 'vue'

/**
 * Force a synchronous reflow after a style change, so that the following
 * transition starts from the updated layout
 *
 * @param el - The element to reflow / 需要强制重排的元素
 */
const forceReflow = (el: HTMLElement): void => {
  // Reading the layout box flushes the pending style change.
  // A call expression is used instead of the `el.offsetWidth` statement,
  // which the type-aware lint reports as an unused expression.
  el.getBoundingClientRect()
}

/**
 * A transition that fades the element in and out, and expands or collapses its
 * size
 *
 * 淡入淡出元素并展开或收起其尺寸的过渡组件
 *
 * @example
 *   <FadeInExpandTransition>
 *   <ul v-show="open" class="vp-navbar-dropdown">
 *   <li v-for="child in config.children" :key="child.text">
 *   {{ child.text }}
 *   </li>
 *   </ul>
 *   </FadeInExpandTransition>
 */
export const FadeInExpandTransition = defineComponent({
  name: 'FadeInExpandTransition',

  props: {
    /* Whether to group transitions */
    group: Boolean,
    appear: Boolean,
    /* Whether to switch to the transition of `width` */
    width: Boolean,
    mode: String as PropType<'default' | 'in-out' | 'out-in'>,
    onLeave: Function,
    onAfterLeave: Function,
    onAfterEnter: Function,
  },

  setup(props, { slots }) {
    const handleBeforeLeave = (el: HTMLElement): void => {
      const size = props.width ? el.offsetWidth : el.offsetHeight

      el.style[props.width ? 'maxWidth' : 'maxHeight'] = `${size}px`
      forceReflow(el)
    }

    const handleLeave = (el: HTMLElement): void => {
      el.style[props.width ? 'maxWidth' : 'maxHeight'] = '0'
      forceReflow(el)
      props.onLeave?.()
    }

    const handleAfterLeave = (el: HTMLElement): void => {
      el.style[props.width ? 'maxWidth' : 'maxHeight'] = ''
      props.onAfterLeave?.()
    }

    const handleEnter = (el: HTMLElement): void => {
      el.style.transition = 'none'
      if (props.width) {
        const memorizedWidth = el.offsetWidth
        el.style.maxWidth = '0'
        forceReflow(el)
        el.style.transition = ''
        el.style.maxWidth = `${memorizedWidth}px`
      } else {
        const memorizedHeight = el.offsetHeight
        el.style.maxHeight = '0'
        forceReflow(el)
        el.style.transition = ''
        el.style.maxHeight = `${memorizedHeight}px`
      }
      forceReflow(el)
    }

    const handleAfterEnter = (el: HTMLElement): void => {
      el.style[props.width ? 'maxWidth' : 'maxHeight'] = ''
      props.onAfterEnter?.()
    }

    return (): VNode =>
      h(
        (props.group ? TransitionGroup : Transition) as Component,
        {
          name: props.width ? 'fade-in-width-expand' : 'fade-in-height-expand',
          appear: props.appear,
          onEnter: handleEnter,
          onAfterEnter: handleAfterEnter,
          onBeforeLeave: handleBeforeLeave,
          onLeave: handleLeave,
          onAfterLeave: handleAfterLeave,
          ...(props.group ? undefined : { mode: props.mode }),
        },
        slots,
      )
  },
})
