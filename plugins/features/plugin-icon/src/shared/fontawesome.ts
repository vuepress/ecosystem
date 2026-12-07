/**
 * FontAwesome icon style
 *
 * FontAwesome 图标样式
 */
export type FontAwesomeStyle = 'brands' | 'regular' | 'solid'

/**
 * Styles provided by the FontAwesome free packages
 *
 * FontAwesome 免费包提供的样式
 */
const FAMILY_STYLES: Record<string, FontAwesomeStyle | undefined> = {
  'fab': 'brands',
  'fa-brands': 'brands',
  'far': 'regular',
  'fa-regular': 'regular',
  'fas': 'solid',
  'fa-solid': 'solid',
}

/**
 * Ensure a FontAwesome class is prefixed with `fa-` or is a short alias
 *
 * 确保 FontAwesome 类带有 `fa-` 前缀，或者本身就是简写别名
 *
 * @param icon - Icon class / 图标类名
 * @returns Icon class with the prefix / 添加前缀后的图标类名
 */
export const appendFontawesomePrefix = (icon: string): string =>
  icon.includes('fa-') || /^fa.$/u.test(icon) ? icon : `fa-${icon}`

/**
 * Normalize a FontAwesome family written before the icon name
 *
 * 将写在图标名称之前的 FontAwesome 字体族规范化为类名
 *
 * A family may be a single letter alias, e.g. `s`, or a class, e.g. `solid`.
 *
 * 字体族可以是单字母别名，例如 `s`，也可以是类名，例如 `solid`。
 *
 * @param family - Family, e.g. `s`, `solid` or `fa-solid` / 字体族，例如 `s`、`solid`
 *   或 `fa-solid`
 * @returns Family class / 字体族类名
 */
export const normalizeFontAwesomeFamily = (family: string): string =>
  family.length === 1 ? `fa${family}` : appendFontawesomePrefix(family)

/**
 * Get the style of a FontAwesome family written before the icon name
 *
 * 获取写在图标名称之前的 FontAwesome 字体族的样式
 *
 * @param family - Family, e.g. `s`, `solid` or `fa-solid` / 字体族，例如 `s`、`solid`
 *   或 `fa-solid`
 * @returns Style, `undefined` when the family is not a free style /
 *   样式，当字体族不是免费样式时为 `undefined`
 */
export const getFontAwesomeFamilyStyle = (
  family: string,
): FontAwesomeStyle | undefined =>
  FAMILY_STYLES[normalizeFontAwesomeFamily(family)]

/**
 * Get the style of a FontAwesome class written among the icon classes
 *
 * 获取写在图标类名中的 FontAwesome 类的样式
 *
 * A single letter is an icon name instead, e.g. the `b` icon, so only the three
 * letter and the full aliases are treated as families.
 *
 * 单字母视为图标名称，例如 `b` 图标，因此只有三字母与完整别名会被视为字体族。
 *
 * @param iconClass - Class, e.g. `fas` or `fa-solid` / 类名，例如 `fas` 或 `fa-solid`
 * @returns Style, `undefined` when the class is not a free family /
 *   样式，当类名不是免费字体族时为 `undefined`
 */
export const getFontAwesomeClassStyle = (
  iconClass: string,
): FontAwesomeStyle | undefined =>
  FAMILY_STYLES[appendFontawesomePrefix(iconClass)]
