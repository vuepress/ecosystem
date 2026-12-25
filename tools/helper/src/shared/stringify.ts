/**
 * Serialize a value into a JSON string that is safe inside a single-quoted HTML
 * attribute of a Vue component
 *
 * The HTML parser decodes entities before Vue compiles the expression, so both
 * `&` and `'` must be escaped. `&` is escaped first so that the `&` of `&#39;`
 * is not escaped again. Values without a JSON representation (such as
 * `undefined`, functions, and symbols) are serialized as `null`, so the result
 * is always valid JSON.
 *
 * 将值序列化为可安全放入 Vue 组件单引号 HTML 属性中的 JSON 字符串
 *
 * HTML 解析器会在 Vue 编译表达式前解码实体，因此必须同时转义 `&` 与 `'`。先转义 `&` 可避免 `&#39;` 中的 `&`
 * 被二次转义。没有 JSON 表示的值（如 `undefined`、函数和 Symbol）会序列化为 `null`，因此结果始终是合法 JSON。
 *
 * @example
 *   stringifyVueProp({ text: "'5 & '6" }) // '{"text":"&#39;5 &#38; &#39;6"}'
 *
 * @param data - The value to serialize / 要序列化的值
 * @returns The serialized JSON string / 序列化后的 JSON 字符串
 */
export const stringifyVueProp = (data: unknown): string =>
  (JSON.stringify(data) ?? 'null')
    .replaceAll('&', '&#38;')
    .replaceAll("'", '&#39;')
