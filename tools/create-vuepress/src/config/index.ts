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
