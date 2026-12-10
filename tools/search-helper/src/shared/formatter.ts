/**
 * Formatter of a custom search field
 *
 * Either a record from field value to label, or a single label for all values.
 *
 * 自定义搜索字段的格式化器
 *
 * 可以是字段值到标签的记录，也可以是为所有值使用的单个标签。
 */
export type SearchCustomFieldFormatter = Record<string, string> | string
