import { readdirSync, readFileSync, rmSync } from 'node:fs'
import path from 'node:path'

import { defineConfig } from 'tsdown'
import type { Rolldown, UserConfig } from 'tsdown'
import { transformVueSfc } from 'vue-sfc-transformer/core'

import { tsdownConfig } from '../../scripts/tsdown.ts'
import { vueSfcRuntimePlugin } from '../../scripts/vueSfc.ts'

const ROOT = import.meta.dirname

// Both builds emit files that the bundler does not track (`clean: false`), so
// remove the whole output directory before building to avoid stale artifacts
// (for example files of removed modules) leaking into the published package
rmSync(path.join(ROOT, 'dist'), {
  recursive: true,
  force: true,
})

const toPosixPath = (filePath: string): string => filePath.replaceAll('\\', '/')

/**
 * Emit CSS and font assets as raw files, keeping the CSS imports relative so
 * that the assets can be processed by the site bundler
 *
 * 将 CSS 与字体资源作为原始文件输出，并保留相对路径的 CSS 导入， 以便站点打包器处理这些资源
 *
 * @returns The rolldown plugin / rolldown 插件
 */
const clientAssets = (): Rolldown.Plugin => {
  const clientDir = path.join(ROOT, 'src/client')

  return {
    name: 'vuepress:theme-default-client-assets',
    resolveId(id): { id: string; external: 'relative' } | null {
      if (id.endsWith('.css') && id[0] === '.')
        return { id, external: 'relative' }

      return null
    },
    buildStart(): void {
      for (const entry of readdirSync(clientDir, {
        recursive: true,
        encoding: 'utf8',
      })) {
        if (!/(?:\.(?:css|woff2)$|LICENSE\.txt$)/u.test(entry)) continue

        const file = path.join(clientDir, entry)

        this.addWatchFile(file)
        this.emitFile({
          type: 'asset',
          fileName: toPosixPath(entry),
          source: readFileSync(file),
        })
      }
    },
  }
}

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
  plugins: [
    clientAssets(),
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
})

export default defineConfig([client, node])
