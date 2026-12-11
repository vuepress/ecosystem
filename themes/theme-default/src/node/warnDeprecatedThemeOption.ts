/**
 * The options that have already been warned about
 *
 * 已经警告过的配置项
 */
const warnedOptions = new Set<string>()

/**
 * Warn about a classic theme option that is deprecated
 *
 * The function is the single place that emits the deprecation warnings, so it
 * can be removed in 2.0.0 stable, after the 2.0 rc series, without touching the
 * normalization logic.
 *
 * 对 classic 主题中已废弃的配置项给出警告
 *
 * 该函数是发出废弃警告的唯一位置，因此可以在 2.0.0 stable 中移除（2.0 rc 系列结束前暂时保留），而不必改动归一化逻辑。
 *
 * @param option - The deprecated option name / 已废弃的配置项名称
 * @param replacement - How to replace it / 如何替换该配置项
 */
export const warnDeprecatedThemeOption = (
  option: string,
  replacement: string,
): void => {
  if (warnedOptions.has(option)) return

  warnedOptions.add(option)
  // oxlint-disable-next-line no-console -- the deprecation notice is the purpose of this module
  console.warn(
    `[theme-default] The \`${option}\` option is deprecated and will be removed in 2.0.0 stable; it stays compatible during the 2.0 rc series. ${replacement}`,
  )
}

/**
 * The site-wide options that have already been warned about
 *
 * 已经警告过的站点级配置项
 */
const warnedSiteWideOptions = new Set<string>()

/**
 * Warn about a site-wide option set in a locale config
 *
 * The site-wide options are read from the root theme config only, a value in a
 * locale config has no effect.
 *
 * 对语言配置中出现的站点级配置项给出警告
 *
 * 站点级配置只从根主题配置中读取，语言配置中的值不会生效。
 *
 * @param option - The option path, such as `locales['/zh/'].appearance` /
 *   配置项路径，例如 `locales['/zh/'].appearance`
 */
export const warnSiteWideThemeOption = (option: string): void => {
  if (warnedSiteWideOptions.has(option)) return

  warnedSiteWideOptions.add(option)
  // oxlint-disable-next-line no-console -- the warning is the purpose of this module
  console.warn(
    `[theme-default] The \`${option}\` option is a site-wide option, it is ignored in a locale config. Set it in the root theme config instead.`,
  )
}
