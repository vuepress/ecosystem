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

type OriginalValue = string | null | boolean

// The inline script records the state before it applies the RTL state, so the
// original values survive the hydration of the server rendering.
const getRecorded = (): RtlOriginals | undefined => {
  if (typeof document === 'undefined') return undefined

  const recorded = document.documentElement.dataset[RTL_ORIGINALS_KEY]

  return recorded ? (JSON.parse(recorded) as RtlOriginals) : undefined
}

/**
 * Create the store of the original values of the elements
 *
 * 创建元素原始值的存储
 *
 * @returns The getters of the original values / 原始值的获取函数
 */
const createOriginalState = (): {
  attr: (element: Element, selector: string, attribute: string) => string | null
  className: (element: Element, selector: string, className: string) => boolean
  direction: () => string
} => {
  const values = new WeakMap<Element, Map<string, OriginalValue>>()

  const read = <T extends OriginalValue>(
    element: Element,
    key: string,
    get: () => T,
    getOriginal?: () => T | undefined,
  ): T => {
    let originals = values.get(element)

    if (!originals) {
      originals = new Map()
      values.set(element, originals)
    }

    if (!originals.has(key)) {
      const original = getOriginal?.()

      originals.set(key, original === undefined ? get() : original)
    }

    return originals.get(key) as T
  }

  return {
    attr: (element, selector, attribute) =>
      read(
        element,
        `attr:${attribute}`,
        () => element.getAttribute(attribute),
        () => getRecorded()?.attrs[selector]?.[attribute],
      ),
    className: (element, selector, className) =>
      read(
        element,
        `class:${className}`,
        () => element.classList.contains(className),
        () => getRecorded()?.classes[selector]?.[className],
      ),
    direction: () =>
      read(
        document.documentElement,
        'direction',
        () => document.documentElement.style.getPropertyValue('direction'),
        () => getRecorded()?.direction,
      ),
  }
}

/**
 * Composable to use RTL functionality
 *
 * 使用 RTL 功能的组合式函数
 *
 * @example
 *   import { useRtl } from '@vuepress/plugin-rtl/client'
 *
 *   // Use in client side
 *   useRtl(['/ar/', '/he/'], {
 *     html: { dir: 'rtl' },
 *     body: { class: 'rtl-layout' },
 *   })
 *
 * @default { html: { dir: 'rtl' } }
 * @param rtlLocalePaths - RTL locale paths / RTL 语言路径
 * @param selectorOptions - RTL selector options / RTL 选择器选项
 */
export const useRtl = (
  rtlLocalePaths: string[],
  // oxlint-disable-next-line unicorn/no-object-as-default-parameter
  selectorOptions: Record<string, Record<string, string>> = {
    html: { dir: 'rtl' },
  },
): void => {
  const routeLocale = useRouteLocale()
  const originals = createOriginalState()

  const toggleAttribute = (
    element: Element,
    selector: string,
    attribute: string,
    value: string,
    isRTL: boolean,
  ): void => {
    const original = originals.attr(element, selector, attribute)

    if (isRTL) {
      element.setAttribute(attribute, value)

      return
    }

    if (original != null) {
      element.setAttribute(attribute, original)

      return
    }

    // A non-RTL locale is left-to-right, so the direction of the html element
    // falls back to `ltr` instead of being removed.
    if (
      element === document.documentElement &&
      attribute.toLowerCase() === 'dir' &&
      value.toLowerCase() === RTL_DIRECTION
    )
      element.setAttribute('dir', LTR_DIRECTION)
    else element.removeAttribute(attribute)
  }

  const toggleClass = (
    element: Element,
    selector: string,
    className: string,
    isRTL: boolean,
  ): void => {
    for (const name of className.split(/[\t\n\f\r ]+/u)) {
      if (!name) continue

      const original = originals.className(element, selector, name)

      element.classList.toggle(name, isRTL || original)
    }
  }

  const toggleDirection = (isRTL: boolean): void => {
    const original = originals.direction()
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
        entries(attrs).forEach(([attribute, value]) => {
          if (attribute === 'class')
            toggleClass(element, selector, value, isRTL)
          else toggleAttribute(element, selector, attribute, value, isRTL)
        })
      }
    })

    toggleDirection(isRTL)

    if (!isRTL)
      // oxlint-disable-next-line typescript/no-dynamic-delete
      delete document.documentElement.dataset[RTL_ORIGINALS_KEY]
  }

  onMounted(() => {
    watchImmediate(routeLocale, toggleRTL)
  })
}
