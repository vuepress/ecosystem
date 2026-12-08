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
 * State that the inline script records before it applies the RTL state
 *
 * 内联脚本应用 RTL 状态前记录的状态
 */
export interface RtlOriginals {
  /**
   * Original attribute values, keyed by selector and attribute
   *
   * 原始属性值，以选择器与属性为键
   */
  attrs: Record<string, Record<string, string | null>>

  /**
   * Original class presence, keyed by selector and class name
   *
   * 原始类名是否存在，以选择器与类名为键
   */
  classes: Record<string, Record<string, boolean>>

  /**
   * Original inline direction of the html element
   *
   * Html 元素的原始内联方向
   */
  direction: string
}
