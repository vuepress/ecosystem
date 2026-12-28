import { defineConfig } from 'tsdown'
import type { UserConfig } from 'tsdown'
import { transformVueSfc } from 'vue-sfc-transformer/core'

import { tsdownConfig } from '../../scripts/tsdown.ts'
import { vueSfcRuntimePlugin } from '../../scripts/vueSfc.ts'

const ROOT = import.meta.dirname

const client: UserConfig = {
  entry: ['src/client/**/*.ts', '!src/client/**/*.d.ts'],
  outDir: 'dist/client',
  dts: false,
  platform: 'neutral',
  unbundle: true,
  fixedExtension: false,
  minify: false,
  sourcemap: true,
  clean: false,
  deps: {
    neverBundle: [/^@theme\//u, /\.vue$/u, /\.s?css$/u],
  },
  plugins: [
    vueSfcRuntimePlugin({
      srcDir: 'src/client',
      cwd: ROOT,
      transformVueSfc,
    }),
  ],
}

// `shared/index` is emitted next to the node entry so that the declarations of
// `client/index` can import the shared types
const node: UserConfig = tsdownConfig(['node/index', 'shared/index'], {
  dts: false,
  clean: false,
  copy: ['client/styles/**/*.scss'],
  neverBundle: [/^@theme\//u, /\.vue$/u],
})

export default defineConfig([client, node])
