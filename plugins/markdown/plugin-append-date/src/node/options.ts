/**
 * Plugin options
 *
 * 插件选项
 */
export interface AppendDatePluginOptions {
  /**
   * Frontmatter key to use when appending date
   *
   * Defaults to `time` when `format` is `time`, otherwise `date`.
   *
   * 追加时间时使用的 frontmatter 键名
   *
   * 当 `format` 为 `time` 时默认为 `time`，否则为 `date`。
   *
   * @default 'date', or 'time' when `format` is `time`
   */
  key?: string

  /**
   * Format of the date value when appending date
   *
   * With the `time` format, the key defaults to `time`. If the key is
   * explicitly `date`, the full format is used instead to keep `page.date`
   * valid.
   *
   * 追加时间时使用的日期格式
   *
   * 使用 `time` 格式时，键名默认为 `time`。如果显式指定键名为 `date`， 则会改用完整日期格式，以保证 `page.date` 有效。
   *
   * @default 'date'
   */
  format?: 'date' | 'full' | 'time'
}
