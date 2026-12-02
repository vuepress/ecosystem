#!/usr/bin/env node
import { createCommand } from 'commander'

import { VERSION } from './config/index.js'
import { updateProject } from './utils/index.js'

const program = createCommand('vp-update')

program
  .summary('Update VuePress project')
  .argument('[dir]', 'Dir of VuePress project', '')
  .usage(
    `
pnpm dlx vp-update [dir] / npx vp-update [dir] / bunx vp-update [dir]\
`,
  )
  .action(async (targetDir: string = ''): Promise<void> => {
    try {
      await updateProject(targetDir)
    } catch (err) {
      return program.error((err as Error).message)
    }
  })

program.version(VERSION)
program.showHelpAfterError('add --help for additional information')

await program.parseAsync()
