// The JSON is placed in a single-quoted HTML attribute and the HTML parser
// decodes entities before Vue compiles the expression, so both `&` and `'`
// must be escaped. `&` goes first, otherwise the `&` of `&#39;` would be
// escaped again and the browser would decode the entity twice.
export const stringifyProp = (data: unknown): string =>
  JSON.stringify(data).replaceAll('&', '&#38;').replaceAll("'", '&#39;')
