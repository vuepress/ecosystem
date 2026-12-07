/**
 * Stringify props data for Vue components
 *
 * 为 Vue 组件字符化属性数据
 *
 * The JSON is placed in a single-quoted HTML attribute, and the HTML parser
 * decodes entities before Vue compiles the expression. Both `&` and `'` must be
 * escaped, and `&` must go first so that the `&` of `&#39;` is not escaped
 * again.
 *
 * JSON 会被放入单引号 HTML 属性，HTML 解析器会在 Vue 编译表达式前解码实体。 必须同时转义 `&` 与 `'`，且 `&`
 * 要先处理，避免 `&#39;` 中的 `&` 被二次转义。
 *
 * @param data - Data to stringify / 要字符化的数据
 * @returns Stringified data / 字符化后的数据
 */
export const stringifyProp = (data: unknown): string =>
  JSON.stringify(data).replaceAll('&', '&#38;').replaceAll("'", '&#39;')
