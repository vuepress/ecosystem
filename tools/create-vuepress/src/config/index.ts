/**
 * Default theme package of the generated project
 *
 * 生成项目默认使用的主题包
 */
export const DEFAULT_THEME = '@vuepress/theme-default'

/**
 * Classic theme package
 *
 * 经典主题包
 */
export const CLASSIC_THEME = '@vuepress/theme-classic'

/**
 * Theme packages that the scaffold can generate for directly
 *
 * 脚手架可直接生成的主题包
 */
export type OfficialTheme = typeof DEFAULT_THEME | typeof CLASSIC_THEME

/**
 * Theme packages that ship their own scaffold command
 *
 * The key is the normalized theme package name, the value is the argument
 * passed to `<packageManager> create`.
 *
 * 自带脚手架命令的主题包
 *
 * 键为规范化后的主题包名，值为传给 `<packageManager> create` 的参数。
 */
export const KNOWN_THEME_COMMANDS: Record<string, string> = {
  'vuepress-theme-hope': 'vuepress-theme-hope',
}
