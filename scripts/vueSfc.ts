import { readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import type { Rolldown } from 'tsdown'

export interface VueSfcRuntimePluginOptions {
  /**
   * Working directory used to resolve `srcDir`
   *
   * 用于解析 `srcDir` 的工作目录
   */
  cwd?: string
  /**
   * Directory containing Vue SFC files
   *
   * 包含 Vue SFC 文件的目录
   */
  srcDir: string
  /**
   * Transform function from `vue-sfc-transformer/core`
   *
   * 来自 `vue-sfc-transformer/core` 的转换函数
   */
  transformVueSfc: (code: string, id: string) => Promise<{ code: string }>
}

/**
 * Create a Rolldown plugin that emits transformed Vue SFC files as assets
 *
 * 创建将转换后的 Vue SFC 文件作为资源输出的 Rolldown 插件
 *
 * @param options - Plugin options / 插件选项
 * @returns Rolldown plugin / Rolldown 插件
 */
export const vueSfcRuntimePlugin = ({
  cwd = process.cwd(),
  srcDir,
  transformVueSfc,
}: VueSfcRuntimePluginOptions): Rolldown.Plugin => {
  const absoluteSrcDir = path.resolve(cwd, srcDir)

  return {
    name: 'vuepress:vue-sfc-runtime',
    resolveId(id): { id: string; external: boolean } | undefined {
      if (/\.vue(?:\?|$)/u.test(id)) return { id, external: true }

      return undefined
    },
    async buildStart(): Promise<void> {
      const files = readdirSync(absoluteSrcDir, {
        recursive: true,
        encoding: 'utf8',
      }).filter((entry) => entry.endsWith('.vue'))

      await Promise.all(
        files.map(async (entry) => {
          const file = path.join(absoluteSrcDir, entry)
          const raw = readFileSync(file, 'utf8')
          const { code } = await transformVueSfc(raw, file)

          this.addWatchFile(file)
          this.emitFile({
            type: 'asset',
            fileName: entry.replaceAll('\\', '/'),
            source: code,
          })
        }),
      )
    },
  }
}
