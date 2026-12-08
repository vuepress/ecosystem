/**
 * Escape the characters that are meaningful in HTML text content
 *
 * 转义 HTML 文本内容中有特殊含义的字符
 *
 * @example
 *   escapeHtmlText('<b> & </b>') // '&lt;b&gt; &amp; &lt;/b&gt;'
 *
 * @param value - The text to escape / 要转义的文本
 * @returns The escaped text / 转义后的文本
 */
export const escapeHtmlText = (value: string): string =>
  value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

/**
 * Escape a value for use inside a double-quoted HTML attribute
 *
 * 转义用于双引号 HTML 属性中的值
 *
 * @example
 *   escapeHtmlAttribute('a"b<c>') // 'a&quot;b&lt;c&gt;'
 *
 * @param value - The value to escape / 要转义的值
 * @returns The escaped value / 转义后的值
 */
export const escapeHtmlAttribute = (value: string): string =>
  value
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')

/**
 * Escape a serialized JSON string for being embedded in an inline `<script>`
 *
 * Escaping `<` keeps `</script>` and `<!--` from terminating or escaping the
 * script element. U+2028 and U+2029 are escaped as well, since they are valid
 * in JSON but were invalid in JavaScript string literals.
 *
 * 转义要嵌入内联 `<script>` 的 JSON 字符串
 *
 * 转义 `<` 可以避免 `</script>` 提前结束脚本元素，或让 `<!--` 进入转义状态。 U+2028 与 U+2029
 * 也会被转义，因为它们在 JSON 中合法，但在 JavaScript 字符串字面量中曾是非法字符。
 *
 * @example
 *   escapeJsonForScript('{"name":"</script>"}') // '{"name":"\u003c/script>"}'
 *
 * @param json - The serialized JSON string / 已序列化的 JSON 字符串
 * @returns The escaped JSON string / 转义后的 JSON 字符串
 */
export const escapeJsonForScript = (json: string): string =>
  json
    .replaceAll('<', String.raw`\u003c`)
    .replaceAll('\u2028', String.raw`\u2028`)
    .replaceAll('\u2029', String.raw`\u2029`)

/**
 * Serialize a value into a JavaScript string literal that is safe to embed in
 * an inline `<script>`
 *
 * The `<` character is escaped so that a `</script>` inside the value cannot
 * terminate the script element. U+2028 and U+2029 are escaped as well, since
 * they were invalid in JavaScript string literals.
 *
 * 将值序列化为可安全嵌入内联 `<script>` 的 JavaScript 字符串字面量
 *
 * `<` 会被转义，因此值中的 `</script>` 无法提前结束 script 元素。U+2028 与 U+2029 也会被转义，因为它们在
 * JavaScript 字符串字面量中曾是非法字符。
 *
 * @example
 *   serializeScriptString('</script>') // '"\u003c/script>"'
 *
 * @param value - The value to serialize / 要序列化的值
 * @returns The serialized string literal / 序列化后的字符串字面量
 */
export const serializeScriptString = (value: string): string =>
  escapeJsonForScript(JSON.stringify(value))
