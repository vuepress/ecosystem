/**
 * Decode a URI, keeping the raw value when it contains a malformed escape
 *
 * Reserved characters like `%2F`, `%23` and `%3F` stay encoded, which is the
 * correct form for a whole route path. Use `tryDecodeURIComponent` to decode a
 * fragment or a query value instead.
 *
 * 解码 URI，遇到非法的转义时保留原始值
 *
 * `%2F`、`%23`、`%3F` 等保留字符会保持编码状态，这是整条路由路径的正确形式。解码 hash 片段或查询参数的值请改用
 * `tryDecodeURIComponent`。
 *
 * @example
 *   tryDecodeURI('/zh/%E6%8C%87%E5%8D%97/') // '/zh/指南/'
 *   tryDecodeURI('/a%2Fb') // '/a%2Fb'
 *   tryDecodeURI('/100%') // '/100%'
 *
 * @param value - The URI to decode / 要解码的 URI
 * @returns The decoded URI, or the value itself when the escape is malformed /
 *   解码后的 URI，转义非法时原样返回
 */
export const tryDecodeURI = (value: string): string => {
  try {
    return decodeURI(value)
  } catch {
    return value
  }
}

/**
 * Decode a URI component, keeping the raw value when it contains a malformed
 * escape
 *
 * Unlike `tryDecodeURI`, reserved characters like `%2F`, `%23` and `%3F` are
 * decoded as well, which is the correct form for a fragment or a query value.
 *
 * 解码 URI 组件，遇到非法的转义时保留原始值
 *
 * 与 `tryDecodeURI` 不同，`%2F`、`%23`、`%3F` 等保留字符也会被解码，这是 hash 片段或查询参数值的正确形式。
 *
 * @example
 *   tryDecodeURIComponent('%E6%8C%87%E5%8D%97') // '指南'
 *   tryDecodeURIComponent('a%2Fb') // 'a/b'
 *   tryDecodeURIComponent('%zz') // '%zz'
 *
 * @param value - The URI component to decode / 要解码的 URI 组件
 * @returns The decoded value, or the value itself when the escape is malformed
 *   / 解码后的值，转义非法时原样返回
 */
export const tryDecodeURIComponent = (value: string): string => {
  try {
    return decodeURIComponent(value)
  } catch {
    return value
  }
}
