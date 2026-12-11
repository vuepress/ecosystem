const SVG_XMLNS = 'xmlns="http://www.w3.org/2000/svg"'

/**
 * Encode an SVG string into a `data:image/svg+xml` URL
 *
 * 将 SVG 字符串编码为 `data:image/svg+xml` URL
 *
 * @example
 *   const url = encodeSVG('<svg></svg>')
 *
 * @param svg - The SVG string to encode / 要编码的 SVG 字符串
 * @returns The data URL of the SVG / SVG 的 data URL
 */
export const encodeSVG = (svg: string): string => {
  // Add the namespace before percent-encoding, otherwise `<svg` is already
  // replaced by `%3Csvg` and cannot be matched anymore.
  const source = svg.includes('xmlns')
    ? svg
    : svg.replace('<svg', `<svg ${SVG_XMLNS}`)

  const encoded = source
    .replaceAll('<br>', '<br />')
    .replaceAll('%', '%25')
    .replaceAll('"', '%22')
    .replaceAll("'", '%27')
    .replaceAll('&', '%26')
    .replaceAll('#', '%23')
    .replaceAll('{', '%7B')
    .replaceAll('}', '%7D')
    .replaceAll('<', '%3C')
    .replaceAll('>', '%3E')

  return `data:image/svg+xml;charset=utf8,${encoded}`
}
