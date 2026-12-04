const THEME_PREFIX = 'vuepress-theme-'

/** Official themes that users may refer to by their short name */
const OFFICIAL_THEME_ALIASES: Record<string, string> = {
  classic: '@vuepress/theme-classic',
  default: '@vuepress/theme-default',
}

/**
 * Normalize theme name
 *
 * `classic` is an alias of the official `@vuepress/theme-classic`
 *
 * 规范化主题名称
 *
 * `classic` 是官方 `@vuepress/theme-classic` 的别名
 *
 * @param name - Theme name / 主题名称
 * @returns Normalized theme name / 规范化后的主题名称
 */
export const normalizeThemeName = (name: string): string => {
  const officialThemeName = OFFICIAL_THEME_ALIASES[name]

  if (officialThemeName) return officialThemeName

  // scoped package pattern
  const scopedMatch = /^@(?<org>.*)\/(?<name>.*)$/u.exec(name)

  // handle non-scoped package
  if (scopedMatch == null)
    return name.startsWith(THEME_PREFIX) ? name : `${THEME_PREFIX}${name}`

  // handle scoped package
  const [, reqOrg, reqName] = scopedMatch

  // handle @vuepress/ themes
  if (reqOrg === 'vuepress')
    return reqName.startsWith('theme-') ? name : `@vuepress/theme-${reqName}`

  // handle other org
  return reqName.startsWith(THEME_PREFIX)
    ? name
    : `@${reqOrg}/${THEME_PREFIX}${reqName}`
}
