import { fixtureValue } from '@internal/test-utils-dom-fixture'
import fixtureDefault, { fixtureNamed } from '@temp/test-utils-dom/index.js'

/**
 * Read the exports of the generated modules stubbed in the DOM environment
 *
 * The ids are different from the ones of the node environment: every test file
 * runs in its own Vitest worker, and workers share the generated files on disk,
 * so two files restoring the same id can unlink the file that the other one is
 * importing.
 *
 * 读取在 DOM 环境中已创建存根的生成模块的导出值
 *
 * 这里使用的 id 与 node 环境不同：每个测试文件都在各自的 Vitest worker 中运行，而 worker
 * 之间通过磁盘共享生成文件，因此两个文件若还原同一个 id，就会删除另一个文件正在导入的文件。
 *
 * @returns The values of the two stub modules / 两个存根模块的值
 */
export const getDomFixtureValues = (): [string, string, string] => [
  fixtureValue,
  fixtureDefault,
  fixtureNamed(),
]
