/**
 * Resolve attribute value from code block info string
 *
 * The attribute name is matched literally: its regular expression characters
 * are escaped instead of acting as wildcards.
 *
 * 从代码块信息字符串中解析属性值
 *
 * 属性名按字面量匹配：其中的正则字符会被转义，而不会作为通配符生效。
 *
 * @example
 *   resolveAttr('js title="example.js"', 'title') // 'example.js'
 *   resolveAttr("js title='example.js'", 'title') // 'example.js'
 *   resolveAttr('js', 'title') // null
 *
 * @param info - Code block info string / 代码块信息字符串
 * @param attr - Attribute name to resolve / 要解析的属性名
 * @returns The attribute value or null if not found / 属性值，如果未找到则返回 null
 */
export const resolveAttr = (info: string, attr: string): string | null => {
  // `attr` is a plain attribute name, so its regular expression characters
  // must be escaped instead of acting as wildcards
  const escapedAttr = attr.replaceAll(/[.*+?^${}()|[\]\\]/gu, String.raw`\$&`)
  const pattern = `\\b${escapedAttr}\\s*=\\s*(?<quote>['"])(?<content>.+?)\\k<quote>(\\s|$)`
  const regex = new RegExp(pattern, 'iu')

  // return content if matched, null if not specified
  return info.match(regex)?.groups!.content ?? null
}
