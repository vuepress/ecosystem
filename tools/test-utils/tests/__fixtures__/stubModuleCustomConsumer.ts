import serviceName from 'my-plugin/service'
import virtualDefault, { virtualValue } from 'virtual:my-data'

/**
 * Read the exports of the stubbed non-scoped and virtual modules
 *
 * It is imported dynamically by the tests, after `stubModule()` has been
 * called, because Vite resolves imports when the module is transformed.
 *
 * 读取已创建存根的非作用域模块与虚拟模块的导出值
 *
 * 它由测试在调用 `stubModule()` 之后动态导入，因为 Vite 会在模块被转换时解析导入。
 *
 * @returns The values of the two stub modules / 两个存根模块的值
 */
export const getCustomFixtureValues = (): [string, string, string] => [
  serviceName,
  virtualDefault,
  virtualValue(),
]
