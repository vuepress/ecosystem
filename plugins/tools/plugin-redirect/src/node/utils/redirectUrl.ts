/**
 * Escape a value for use inside a double-quoted HTML attribute
 *
 * 转义用于双引号 HTML 属性中的值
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
 * Serialize a value into a JavaScript string literal that is safe to embed in
 * an inline `<script>`
 *
 * The `<` character is escaped so that a `</script>` inside the value cannot
 * terminate the script element.
 *
 * 将值序列化为可安全嵌入内联 `<script>` 的 JavaScript 字符串字面量
 *
 * `<` 会被转义，因此值中的 `</script>` 无法提前结束 script 元素。
 *
 * @param value - The value to serialize / 要序列化的值
 * @returns The serialized string literal / 序列化后的字符串字面量
 */
export const serializeScriptString = (value: string): string =>
  JSON.stringify(value)
    .replaceAll('<', String.raw`\u003c`)
    .replaceAll('\u2028', String.raw`\u2028`)
    .replaceAll('\u2029', String.raw`\u2029`)

/**
 * Get the script that redirects to a target while preserving the visitor hash
 *
 * The visitor hash is only appended when the target does not already contain
 * one, so a target like `/page.html#section` never becomes a double-hash URL.
 *
 * 获取重定向到目标并保留访问者 hash 的脚本
 *
 * 仅当目标本身不含 hash 时才追加访问者的 hash，因此 `/page.html#section` 不会变成双 hash URL。
 *
 * @param redirectUrl - The redirect target / 重定向目标
 * @returns The script content / 脚本内容
 */
export const getRedirectScript = (redirectUrl: string): string => `{
  const target = ${serializeScriptString(redirectUrl)};
  const anchor = window.location.hash.slice(1);
  window.location.replace(
    anchor && !target.includes("#") ? target + "#" + anchor : target,
  );
}`
