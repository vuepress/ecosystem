const ATTR_REGEXP_CACHE = new Map<string, RegExp>()

const getAttrRegExp = (attr: string): RegExp => {
  let regex = ATTR_REGEXP_CACHE.get(attr)

  if (!regex) {
    // `attr` is a plain attribute name, so its regular expression characters
    // must be escaped instead of acting as wildcards
    const escapedAttr = attr.replaceAll(/[.*+?^${}()|[\]\\]/gu, String.raw`\$&`)
    // The content must not cross the opening quote, otherwise an empty
    // attribute followed by another one would consume the rest of the info
    // string.
    const pattern = `\\b${escapedAttr}\\s*=\\s*(?<quote>['"])(?<content>(?:(?!\\k<quote>).)*)\\k<quote>(?:\\s|$)`

    regex = new RegExp(pattern, 'iu')
    ATTR_REGEXP_CACHE.set(attr, regex)
  }

  return regex
}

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
 * @returns The attribute value, or null if the attribute is absent or empty /
 *   属性值；属性不存在或值为空时返回 null
 */
export const resolveAttr = (info: string, attr: string): string | null =>
  // An empty value is treated as not specified, which keeps the behavior of
  // the previous implementation.
  info.match(getAttrRegExp(attr))?.groups!.content || null
