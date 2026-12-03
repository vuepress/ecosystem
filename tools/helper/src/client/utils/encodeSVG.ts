const SVG_XMLNS = 'xmlns="http://www.w3.org/2000/svg"'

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
