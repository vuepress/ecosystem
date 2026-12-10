import {
  onUnmounted,
  readonly,
  type TemplateRef,
  ref,
  shallowRef,
  watch,
} from 'vue'

import { inBrowser } from './inBrowser.js'

interface UseFlyoutOptions {
  el: TemplateRef<HTMLElement>
  onFocus?(): void
  onBlur?(): void
}

// a DOM element must not be made deeply reactive, only its identity matters
export const focusedElement = shallowRef<HTMLElement>()
let active = false
let listeners = 0

export const useFlyout = (options: UseFlyoutOptions) => {
  const focus = ref(false)

  if (inBrowser) {
    if (!active) activateFocusTracking()

    listeners++
    const unwatch = watch(focusedElement, (el) => {
      if (el && (el === options.el.value || options.el.value?.contains(el))) {
        focus.value = true
        options.onFocus?.()
      } else if (focus.value) {
        focus.value = false
        options.onBlur?.()
      }
    })

    onUnmounted(() => {
      unwatch()

      listeners--

      if (!listeners) {
        deactivateFocusTracking()
      }
    })
  }

  return readonly(focus)
}

const activateFocusTracking = () => {
  document.addEventListener('focusin', handleFocusIn)
  active = true
  focusedElement.value = document.activeElement as HTMLElement
}

const deactivateFocusTracking = () => {
  document.removeEventListener('focusin', handleFocusIn)
  active = false
}

const handleFocusIn = () => {
  focusedElement.value = document.activeElement as HTMLElement
}
