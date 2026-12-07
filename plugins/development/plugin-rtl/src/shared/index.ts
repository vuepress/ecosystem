/**
 * Name of the global that stores the html state before the RTL script runs
 *
 * RTL 脚本运行前保存 html 状态的全局变量名
 */
export const RTL_ORIGINALS_KEY = '__VP_RTL_ORIGINALS__'

/**
 * Value of the rtl direction
 *
 * RTL 方向的值
 */
export const RTL_DIRECTION = 'rtl'

/**
 * Value of the ltr direction
 *
 * LTR 方向的值
 */
export const LTR_DIRECTION = 'ltr'

/**
 * State of one element before the RTL script runs
 *
 * RTL 脚本运行前单个元素的状态
 */
export interface RtlOriginalsEntry {
  /**
   * Original attribute values, `null` when an attribute was absent
   *
   * 原始属性值，属性不存在时为 `null`
   */
  attrs: Record<string, string | null>

  /**
   * Original class presence
   *
   * 原始类名是否存在
   */
  classes: Record<string, boolean>
}

/**
 * State of the elements before the RTL script runs
 *
 * RTL 脚本运行前各元素的状态
 */
export interface RtlOriginals {
  /**
   * Original state of each selector, keyed by the CSS selector
   *
   * 每个选择器的原始状态，以 CSS 选择器为键
   */
  selectors: Record<string, RtlOriginalsEntry>

  /**
   * Original inline direction of the html element
   *
   * Html 元素的原始内联方向
   */
  direction: string
}
