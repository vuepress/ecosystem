const getMetaContentByAttribute = (
  attribute: 'name' | 'property',
  name: string,
): string | null =>
  document
    .querySelector<HTMLMetaElement>(`meta[${attribute}="${name}"]`)
    ?.getAttribute('content') ?? null

/**
 * Get the content of a meta tag by its name
 *
 * The content is read from both the `name` and the `property` attribute, so
 * that Open Graph tags such as `og:description` are found. Open Graph tags
 * prefer `property`, other tags prefer `name`, and the other attribute is used
 * as a fallback.
 *
 * 通过名称获取 meta 标签的内容
 *
 * 同时从 `name` 与 `property` 属性读取内容，因此可以找到 `og:description` 等 OG 标签。 OG 标签优先使用
 * `property`，其它标签优先使用 `name`，并以另一属性作为回退。
 *
 * @example
 *   getMetaContent('description')
 *   getMetaContent('og:image')
 *
 * @param name - Name of the meta tag / meta 标签的名称
 * @returns Content of the meta tag, or `null` if it does not exist / meta
 *   标签的内容，不存在时返回 `null`
 */
export const getMetaContent = (name: string): string | null => {
  const attributes: ('name' | 'property')[] = name.startsWith('og:')
    ? ['property', 'name']
    : ['name', 'property']

  for (const attribute of attributes) {
    const content = getMetaContentByAttribute(attribute, name)

    if (content != null) return content
  }

  return null
}
