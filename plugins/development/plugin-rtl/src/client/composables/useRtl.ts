import { entries } from '@vuepress/helper/client'
import { watchImmediate } from '@vueuse/core'
import { onMounted } from 'vue'
import { useRouteLocale } from 'vuepress/client'

import type { RtlOriginals } from '../../shared/index.js'
import {
  LTR_DIRECTION,
  RTL_DIRECTION,
  RTL_ORIGINALS_KEY,
} from '../../shared/index.js'
import { getElement } from '../utils/index.js'

/**
 * Create the store of the state that existed before the plugin changed it
 *
 * 创建插件修改前状态的存储
 *
 * @returns The getters of the original state / 原始状态的获取函数
 */
const createRtlState = (): {
  getOriginalAttr: (
    element: Element,
    selector: string,
    attr: string,
  ) => string | null
  getOriginalClass: (
    element: Element,
    selector: string,
    className: string,
  ) => boolean
  getOriginalDirection: () => string
} => {
  const originalAttrs = new WeakMap<Element, Map<string, string | null>>()
  const originalClasses = new WeakMap<Element, Map<string, boolean>>()

  let originalDirection: string | undefined
  let isOriginalDirectionRead = false

  let rtlOriginals: RtlOriginals | undefined
  let isRtlOriginalsRead = false

  // The inline script records the state before it applies the RTL state, so
  // that the original values survive the hydration of the server rendering.
  const getRtlOriginals = (): RtlOriginals | undefined => {
    if (!isRtlOriginalsRead) {
      isRtlOriginalsRead = true
      rtlOriginals = (
        window as unknown as Record<string, RtlOriginals | undefined>
      )[RTL_ORIGINALS_KEY]
    }

    return rtlOriginals
  }

  const getOriginalAttr = (
    element: Element,
    selector: string,
    attr: string,
  ): string | null => {
    let attrs = originalAttrs.get(element)

    if (!attrs) {
      attrs = new Map()
      originalAttrs.set(element, attrs)
    }

    if (!attrs.has(attr)) {
      const recorded = getRtlOriginals()?.selectors[selector]?.attrs[attr]

      attrs.set(
        attr,
        recorded === undefined ? element.getAttribute(attr) : recorded,
      )
    }

    return attrs.get(attr)!
  }

  const getOriginalClass = (
    element: Element,
    selector: string,
    className: string,
  ): boolean => {
    let classes = originalClasses.get(element)

    if (!classes) {
      classes = new Map()
      originalClasses.set(element, classes)
    }

    if (!classes.has(className)) {
      const recorded =
        getRtlOriginals()?.selectors[selector]?.classes[className]

      classes.set(
        className,
        recorded === undefined
          ? element.classList.contains(className)
          : recorded,
      )
    }

    return classes.get(className)!
  }

  const getOriginalDirection = (): string => {
    if (!isOriginalDirectionRead) {
      isOriginalDirectionRead = true
      originalDirection =
        getRtlOriginals()?.direction ??
        document.documentElement.style.getPropertyValue('direction')
    }

    return originalDirection!
  }

  return { getOriginalAttr, getOriginalClass, getOriginalDirection }
}

/**
 * Composable to use RTL functionality
 *
 * 使用 RTL 功能的组合式函数
 *
 * @example
 *   import { useRtl } from '@vuepress/plugin-rtl'
 *
 *   // Use in client side
 *   useRtl(['/ar/', '/he/'], {
 *     html: { dir: 'rtl' },
 *     body: { class: 'rtl-layout' },
 *   })
 *
 * @default selectorOptions { html: { dir: 'rtl' } }
 * @param rtlLocalePaths - RTL locale paths
 * @param selectorOptions - RTL selector options
 */
export const useRtl = (
  rtlLocalePaths: string[],
  // oxlint-disable-next-line unicorn/no-object-as-default-parameter
  selectorOptions: Record<string, Record<string, string>> = {
    html: { dir: 'rtl' },
  },
): void => {
  const routeLocale = useRouteLocale()
  const { getOriginalAttr, getOriginalClass, getOriginalDirection } =
    createRtlState()

  const toggleAttr = (
    element: Element,
    selector: string,
    attr: string,
    value: string,
    isRTL: boolean,
  ): void => {
    const original = getOriginalAttr(element, selector, attr)

    if (isRTL) {
      element.setAttribute(attr, value)

      return
    }

    if (original != null) {
      element.setAttribute(attr, original)

      return
    }

    // A non-RTL locale is left-to-right, so the direction of the html element
    // falls back to `ltr` instead of being removed.
    if (
      element === document.documentElement &&
      attr.toLowerCase() === 'dir' &&
      value.toLowerCase() === RTL_DIRECTION
    )
      element.setAttribute('dir', LTR_DIRECTION)
    else element.removeAttribute(attr)
  }

  const toggleClass = (
    element: Element,
    selector: string,
    className: string,
    isRTL: boolean,
  ): void => {
    const original = getOriginalClass(element, selector, className)

    element.classList.toggle(className, isRTL || original)
  }

  const toggleDirection = (isRTL: boolean): void => {
    const original = getOriginalDirection()
    const { style } = document.documentElement

    if (isRTL) {
      style.setProperty('direction', RTL_DIRECTION)

      return
    }

    if (original) style.setProperty('direction', original)
    else style.removeProperty('direction')
  }

  const toggleRTL = (localePath: string): void => {
    const isRTL = rtlLocalePaths.includes(localePath)

    entries(selectorOptions).forEach(([selector, attrs]) => {
      const element = getElement(selector)

      if (element) {
        entries(attrs).forEach(([attr, value]) => {
          if (attr === 'class') toggleClass(element, selector, value, isRTL)
          else toggleAttr(element, selector, attr, value, isRTL)
        })
      }
    })

    toggleDirection(isRTL)
  }

  onMounted(() => {
    watchImmediate(routeLocale, toggleRTL)
  })
}
