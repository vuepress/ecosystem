import { isString } from '@vuepress/helper/client'
import { useEventListener } from '@vueuse/core'
import type { MaybeRef, Ref, ShallowRef } from 'vue'
import { computed, isRef, onMounted, ref, shallowRef, unref, watch } from 'vue'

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

const getRadio = (ratio: number | string | undefined): number => {
  if (isString(ratio)) {
    const [radioWidth, radioHeight] = ratio.split(':')
    const parsedRadio = Number(radioWidth) / Number(radioHeight)

    if (!Number.isNaN(parsedRadio)) return parsedRadio
  }

  return typeof ratio === 'number' ? ratio : 16 / 9
}

export const useSize = <El extends HTMLElement>(
  options: SizeOptions,
  extraHeight: MaybeRef<number> = 0,
): SizeInfo<El> => {
  const el = shallowRef<El>()
  const width = computed(() => getValue(unref(options.width) ?? '100%'))
  const height = ref('auto')

  const getHeight = (widthValue: number): string => {
    const heightValue = unref(options.height)
    const ratio = getRadio(unref(options.ratio))

    return heightValue
      ? getValue(heightValue)
      : `${widthValue / ratio + unref(extraHeight)}px`
  }

  const updateHeight = (): void => {
    if (el.value) height.value = getHeight(el.value.clientWidth)
  }

  onMounted(() => {
    updateHeight()
    if (isRef(extraHeight)) watch(extraHeight, updateHeight)
    useEventListener('orientationchange', updateHeight)
    useEventListener('resize', updateHeight)
  })

  return {
    el,
    width,
    height,
    resize: updateHeight,
  }
}
