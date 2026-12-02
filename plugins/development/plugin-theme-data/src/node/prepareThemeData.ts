import type { App } from 'vuepress/core'

import type { ThemeData } from '../shared/index.js'
import {
  DESERIALIZE_FUNCTIONS,
  serializeFunctions,
} from './utils/fnSerialize.js'

const HMR_CODE = `
if (import.meta.webpackHot) {
  import.meta.webpackHot.accept()
  if (__VUE_HMR_RUNTIME__.updateThemeData) {
    __VUE_HMR_RUNTIME__.updateThemeData(themeData)
  }
}

if (import.meta.hot) {
  import.meta.hot.accept(({ themeData }) => {
    __VUE_HMR_RUNTIME__.updateThemeData(themeData)
  })
}
`

/**
 * Prepare theme data
 *
 * 准备主题数据
 *
 * @param app - VuePress app instance / VuePress 应用实例
 * @param themeData - Theme data object / 主题数据对象
 */
export const prepareThemeData = async (
  app: App,
  themeData: ThemeData,
): Promise<void> => {
  // the functions of the theme data are collected here, and emitted as plain
  // code next to the data, so that the client restores them without `eval`
  const fns: string[] = []
  const dataStr = JSON.stringify(
    JSON.stringify(serializeFunctions(themeData, fns)),
  )

  // theme data file content — the deserializer is only emitted when it is
  // needed, so that the common case stays a plain JSON module
  const themeDataExport = fns.length
    ? `deserializeFunctions(JSON.parse(${dataStr}), [${fns.join(', ')}])`
    : `JSON.parse(${dataStr})`
  let content = `\
${fns.length ? `${DESERIALIZE_FUNCTIONS};\n` : ''}export const themeData = ${themeDataExport}
`

  // inject HMR code
  if (app.env.isDev) content += HMR_CODE

  await app.writeTemp('internal/themeData.js', content)
}
