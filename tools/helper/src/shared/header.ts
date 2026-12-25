/**
 * The heading levels to collect
 *
 * 要收集的标题层级
 *
 * - `false`: no headings.
 * - `number`: only headings of that level.
 * - `[number, number]`: a heading level tuple from the first to the second.
 * - `deep`: same as `[2, 6]`.
 * - `false`：不收集标题。
 * - `number`：只收集该层级的标题。
 * - `[number, number]`：从第一个到第二个层级的标题元组。
 * - `deep`：等同于 `[2, 6]`。
 */
export type HeaderLevels = number | 'deep' | false | [number, number]

/**
 * Options for getting page headers
 *
 * 获取页面标题的选项
 */
export interface GetHeadersOptions {
  /**
   * The selector of the headers.
   *
   * It will be passed as an argument to `document.querySelectorAll(selector)`,
   * so you should pass a `CSS Selector` string.
   *
   * 标题的选择器。
   *
   * 它会作为参数传给 `document.querySelectorAll(selector)`，因此你应该传入 `CSS Selector` 字符串。
   *
   * @default '[vp-content] h1, [vp-content] h2, [vp-content] h3, [vp-content] h4, [vp-content] h5, [vp-content] h6'
   */
  selector?: string
  /**
   * Ignore specific elements within the header.
   *
   * The Array of `CSS Selector`
   *
   * 忽略标题中的特定元素。
   *
   * `CSS Selector` 数组
   *
   * @default [ ]
   */
  ignore?: string[]
  /**
   * The levels of the headers.
   *
   * `1` to `6` for `<h1>` to `<h6>`
   *
   * - `false`: No headers.
   * - `number`: only headings of that level will be displayed.
   * - `[number, number]`: headings level tuple, where the first number should be
   *   less than the second number, for example, `[2, 4]` which means all
   *   headings from `<h2>` to `<h4>` will be displayed.
   * - `deep`: same as `[2, 6]`, which means all headings from `<h2>` to `<h6>`
   *   will be displayed.
   *
   * 标题的层级。
   *
   * `<h1>` 到 `<h6>` 对应 `1` 到 `6`
   *
   * - `false`：不显示标题。
   * - `number`：只显示该层级的标题。
   * - `[number, number]`：标题层级元组，第一个数字应小于第二个数字，例如 `[2, 4]` 表示显示 `<h2>` 到 `<h4>`
   *   的所有标题。
   * - `deep`：等同于 `[2, 6]`，表示显示 `<h2>` 到 `<h6>` 的所有标题。
   *
   * @default 2
   */
  levels?: HeaderLevels
}
