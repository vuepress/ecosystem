import { readdirSync } from 'node:fs'
import path from 'node:path'

import { getDirname } from 'vuepress/utils'

const __dirname = import.meta.dirname || getDirname(import.meta.url)

/**
 * Read the files of a client directory
 *
 * The directory is read when the theme is created, so importing the theme does
 * not depend on the client files being present.
 *
 * 读取客户端目录中的文件
 *
 * 目录只在创建主题时读取，因此导入主题并不依赖客户端文件的存在。
 *
 * @param clientDir - Client directory name / 客户端目录名
 * @returns The file names, or an empty list when the directory is missing /
 *   文件名列表，目录不存在时为空列表
 */
export const resolveClientFiles = (
  clientDir: 'components' | 'composables' | 'utils',
): string[] => {
  try {
    return readdirSync(path.resolve(__dirname, '../client', clientDir))
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === 'ENOENT') return []

    throw err
  }
}

/**
 * Create the aliases of the client components
 *
 * @param files - The file names / 文件名列表
 * @returns The aliases / 别名
 */
export const createComponentAliases = (
  files: string[],
): Record<string, string> => {
  const dir = path.resolve(__dirname, '../client/components')

  return Object.fromEntries(
    files
      .filter((file) => file.endsWith('.vue'))
      .map((file) => [`@theme/${file}`, path.resolve(dir, file)]),
  )
}

/**
 * Create the aliases of the client composables or utils
 *
 * Both the bundled `.js` files and the `.ts` sources are registered, so the
 * aliases also work when the theme is run from its TypeScript sources. The
 * `.d.ts` declarations and the folder barrel are not aliases.
 *
 * 创建客户端 composable 或 util 的别名
 *
 * 打包后的 `.js` 文件与 `.ts` 源码都会注册，因此主题从 TypeScript 源码运行时别名同样有效。 `.d.ts`
 * 声明文件与目录入口文件不会注册别名。
 *
 * @param clientDir - Client directory name / 客户端目录名
 * @param files - The file names / 文件名列表
 * @returns The aliases / 别名
 */
export const createClientModuleAliases = (
  clientDir: 'composables' | 'utils',
  files: string[],
): Record<string, string> => {
  const dir = path.resolve(__dirname, '../client', clientDir)

  return Object.fromEntries(
    files
      .filter(
        (file) =>
          !file.endsWith('.d.ts') &&
          !file.startsWith('index.') &&
          (file.endsWith('.js') || file.endsWith('.ts')),
      )
      .map((file) => [`@theme/${file.slice(0, -3)}`, path.resolve(dir, file)]),
  )
}

/**
 * Create the aliases of the client components, composables and utils
 *
 * @returns The aliases / 别名
 */
export const createClientAliases = (): Record<string, string> => ({
  ...createComponentAliases(resolveClientFiles('components')),
  ...createClientModuleAliases(
    'composables',
    resolveClientFiles('composables'),
  ),
  ...createClientModuleAliases('utils', resolveClientFiles('utils')),
})
