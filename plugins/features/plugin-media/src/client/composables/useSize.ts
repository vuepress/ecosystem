import { isString } from '@vuepress/helper/client'
import { useEventListener } from '@vueuse/core'
import type { MaybeRef, Ref, ShallowRef } from 'vue'
import { computed, isRef, onMounted, ref, shallowRef, unref, watch } from 'vue'

const DEFAULT_RATIO = 16 / 9

/**
 * Whether a ratio is usable, i.e. a positive finite number
 *
 * 判断长宽比是否可用，即是否是正的有限数
 *
 * @param value - Ratio value / 长宽比值
 * @returns Whether the ratio is usable / 长宽比是否可用
 */
const isValidRatio = (value: number): boolean =>
  Number.isFinite(value) && value > 0

/**
 * Whether a value is a plain number, so that a unit has to be appended
 *
 * 判断值是否只是普通数字，从而需要补上单位
 *
 * CSS values such as `calc()`, `fit-content` or `2ch` are valid sizes and must
 * be passed through unchanged, while `640`, `"640"` and `1e3` are numbers that
 * CSS accepts as a `<number>`, so they are pixel values.
 *
 * `calc()`、`fit-content`、`2ch` 等 CSS 值本身就是合法尺寸，必须原样透传； `640`、`"640"` 与 `1e3` 则是
 * CSS 可接受的 `<number>`，属于像素值。
 *
 * @param value - Trimmed size value / 已去除首尾空白的尺寸值
 * @returns Whether a unit has to be appended / 是否需要补上单位
 */
const isPlainNumber = (value: string): boolean =>
  /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/iu.test(value)

const getValue = (value: number | string): string => {
  if (!isString(value)) return `${value}px`

  const trimmed = value.trim()

  return isPlainNumber(trimmed) ? `${trimmed}px` : value
}

/**
 * Get the CSS value of an optional size
 *
 * 获取可选尺寸的 CSS 值
 *
 * A number and a numeric string are pixel values, while a value with a unit or
 * a CSS function is passed through unchanged.
 *
 * 数字与数字字符串是像素值，带单位或 CSS 函数的值则原样透传。
 *
 * @example
 *   getSizeValue(640) // '640px'
 *   getSizeValue('640') // '640px'
 *   getSizeValue('50%') // '50%'
 *
 * @param value - Size value / 尺寸值
 * @returns CSS value, or `undefined` when no value is given / CSS 值，未提供值时返回
 *   `undefined`
 */
export const getSizeValue = (value?: number | string): string | undefined =>
  value === undefined ? undefined : getValue(value)

export interface SizeOptions {
  width: number | string | undefined
  height: number | string | undefined
  ratio: number | string | undefined
}

export interface SizeInfo<El extends HTMLElement> {
  el: ShallowRef<El | undefined>
  width: Ref<string>
  height: Ref<string>
  resize: () => void
}

/**
 * Get the width / height ratio of a component
 *
 * 获取组件的长宽比
 *
 * The ratio is either a number, a numeric string, or a `<width>:<height>` or
 * `<width>/<height>` string. An invalid or non-positive ratio falls back to the
 * default ratio.
 *
 * 长宽比可以是数字、数字字符串，或 `<width>:<height>`、`<width>/<height>` 字符串。无效或非正的长宽比会回退到默认值。
 *
 * @param ratio - Ratio value / 长宽比
 * @returns The parsed ratio / 解析后的长宽比
 */
const getRatio = (ratio: number | string | undefined): number => {
  if (typeof ratio === 'number')
    return isValidRatio(ratio) ? ratio : DEFAULT_RATIO

  if (isString(ratio)) {
    const value = ratio.trim()

    if (isPlainNumber(value)) {
      const parsed = Number(value)

      return isValidRatio(parsed) ? parsed : DEFAULT_RATIO
    }

    const parts = value.split(/[:/]/u)

    if (parts.length === 2) {
      const [width, height] = parts.map((part) => part.trim())

      if (isPlainNumber(width) && isPlainNumber(height)) {
        const parsed = Number(width) / Number(height)

        return isValidRatio(parsed) ? parsed : DEFAULT_RATIO
      }
    }
  }

  return DEFAULT_RATIO
}

export const useSize = <El extends HTMLElement>(
  options: SizeOptions,
  extraHeight: MaybeRef<number> = 0,
): SizeInfo<El> => {
  const el = shallowRef<El>()
  const width = computed(() => getValue(unref(options.width) ?? '100%'))

  /**
   * Get the height given by the options
   *
   * It is known during SSR, so it is also used as the initial value of the
   * height, which otherwise stays `auto` until the element is measured.
   *
   * 获取选项给定的高度
   *
   * 该值在 SSR 时已知，因此也作为高度的初始值；否则高度在元素测量前保持 `auto`。
   *
   * @returns The height, or `undefined` when the ratio is used / 给定高度，未提供时返回
   *   `undefined`
   */
  const getFixedHeight = (): string | undefined => {
    const height = unref(options.height)

    return height ? getValue(height) : undefined
  }

  const height = ref(getFixedHeight() ?? 'auto')

  const updateHeight = (): void => {
    if (el.value) {
      height.value =
        getFixedHeight() ??
        `${el.value.clientWidth / getRatio(unref(options.ratio)) + unref(extraHeight)}px`
    } else {
      height.value = getFixedHeight() ?? 'auto'
    }
  }

  // The width and the ratio only change the height when it is not given, but
  // the height itself is always applied
  watch(
    [
      (): SizeOptions['width'] => unref(options.width),
      (): SizeOptions['height'] => unref(options.height),
      (): SizeOptions['ratio'] => unref(options.ratio),
    ],
    updateHeight,
    // The element has to be measured after the new width is applied
    { flush: 'post' },
  )

  onMounted(() => {
    updateHeight()
    if (isRef(extraHeight)) watch(extraHeight, updateHeight)
    useEventListener('orientationchange', updateHeight, { passive: true })
    useEventListener('resize', updateHeight, { passive: true })
  })

  return {
    el,
    width,
    height,
    resize: updateHeight,
  }
}
