import { readdir } from 'node:fs/promises'
import path from 'node:path'

import { vueSfcPlugin } from 'vue-sfc-transformer/rolldown'

import { tsdownConfig } from '../../scripts/tsdown.ts'

const __dirname = import.meta.dirname

const [composableFiles, utilFiles] = await Promise.all([
  readdir(path.resolve(__dirname, './src/client/composables')),
  readdir(path.resolve(__dirname, './src/client/utils')),
])

export default tsdownConfig(
  [
    'node/index',
    'client/config',
    'client/index',
    ...composableFiles
      .filter((file) => file.endsWith('.ts'))
      .map((file) => `client/composables/${file.slice(0, -3)}`),
    ...utilFiles
      .filter((file) => file.endsWith('.ts'))
      .map((file) => `client/utils/${file.slice(0, -3)}`),
  ],
  {
    isolatedDeclarations: true,
    neverBundle: [/^@theme\//u, /\.vue$/u, /\.s?css$/u],
    copy: ['client/styles/**/*.scss'],
    plugins: [
      vueSfcPlugin({
        srcDir: 'src',
        cwd: __dirname,
        tsconfig: path.resolve(__dirname, '../../tsconfig.json'),
        // classic theme has legacy SFC type errors that are not declaration
        // related, so only the diagnostics that would lose a declaration fail
        // the build
        declarationDiagnostics: 'emit',
      }),
    ],
  },
)
