import { createCommand } from 'commander'
import type { Command } from 'commander'

import { version } from './utils/index.js'

/**
 * Create the CLI program with every option registered
 *
 * 创建已注册全部选项的 CLI 程序
 *
 * @returns The CLI program without action / 未绑定 action 的 CLI 程序
 */
export const createProgram = (): Command => {
  const program = createCommand('create-vuepress')

  program
    .argument('<dir>', 'Dir to create the template in')
    .option('-t, --theme <theme>', 'Theme to use')
    .option('-p, --preset <preset>', 'Preset to use, docs or blog only')
    .option('-b, --bundler <bundler>', 'Bundler to use, vite or webpack only')
    .description(
      `\
Generate a new vuepress template

· pnpm create vuepress <dir>
· npm init vuepress@latest <dir>
· yarn create vuepress <dir>
`,
    )
    .version(version)
    .showHelpAfterError('add --help for additional information')

  return program
}
