import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import { devDependencies as generatedDevDependencies } from './devDependencies.generated.js'

interface PackageJson extends Record<string, unknown> {
  version: string
}

const packageJSONPath = fileURLToPath(
  import.meta.resolve('create-vuepress/package.json'),
)

const packageJSON = JSON.parse(
  readFileSync(packageJSONPath, 'utf-8'),
) as PackageJson

/**
 * Versions of the dependencies that the template needs
 *
 * The manifest of the CLI uses the pnpm-only `workspace:` and `catalog:`
 * protocols inside the monorepo, and those protocols cannot be installed by npm
 * or yarn. They are resolved at development time by
 * `scripts/generateDevDependencies.ts` and committed as a generated table, so
 * the template always writes installable versions, no matter whether the CLI
 * runs from a workspace checkout or from a published package.
 *
 * 模板所需依赖的版本
 *
 * CLI 的清单在 monorepo 中使用 pnpm 专有的 `workspace:` 和 `catalog:` 协议， 而 npm 或 yarn
 * 无法安装这些协议。它们在开发期由 `scripts/generateDevDependencies.ts` 解析， 并以生成的表的形式提交到仓库，因此无论
 * CLI 从工作区检出运行还是从已发布的包运行， 模板写入的都是可安装的版本。
 */
export const devDependencies: Record<string, string> = generatedDevDependencies

export const { version } = packageJSON
