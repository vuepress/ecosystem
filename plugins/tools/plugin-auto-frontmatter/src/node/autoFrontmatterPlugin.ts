import { watch } from 'chokidar'
import type { Plugin } from 'vuepress/core'
import { tinyglobby } from 'vuepress/utils'

import { createIgnored } from './createIgnored.js'
import {
  findRule,
  generateFileFrontmatter,
  generateFileListFrontmatter,
} from './generateFrontmatter.js'
import { getRelativePath } from './getRelativePath.js'
import { resolveRules } from './resolveRules.js'
import type { AutoFrontmatterPluginOptions } from './types.js'
import { PLUGIN_NAME } from './utils.js'

/**
 * Auto frontmatter plugin
 *
 * @example
 *   export default {
 *     plugins: [
 *       autoFrontmatterPlugin({
 *         filter: '**\/*.md',
 *         handle: (data, context) => {
 *           data.title ??= 'title'
 *           return data
 *         },
 *       }),
 *     ],
 *   }
 */
export const autoFrontmatterPlugin =
  (options: AutoFrontmatterPluginOptions = []): Plugin =>
  (app) => {
    const { pagePatterns } = app.options
    const sourceDir = app.dir.source()
    const rules = resolveRules(options)

    return {
      name: PLUGIN_NAME,

      /**
       * Use hooks to block the execution of other tasks and prioritize the
       * automatic generation of frontmatter.
       *
       * 利用钩子阻塞其他任务执行，先完成 frontmatter 的自动生成
       */
      async extendsMarkdownOptions() {
        const fileList = await tinyglobby.glob(pagePatterns, { cwd: sourceDir })
        await generateFileListFrontmatter(fileList, sourceDir, rules)
      },

      onWatched(_, watchers) {
        const watcher = watch('.', {
          cwd: sourceDir,
          ignored: createIgnored({
            sourceDir,
            tempDir: app.dir.temp(),
            cacheDir: app.dir.cache(),
            pagePatterns,
          }),
          ignoreInitial: true,
        })
        /**
         * Only need to focus on the newly added files
         *
         * 只需要关注新增的文件
         */
        watcher.on('add', (filepath) => {
          const relativePath = getRelativePath(sourceDir, filepath)
          if (!relativePath.endsWith('.md')) return

          const rule = findRule(rules, relativePath)
          if (rule)
            void generateFileFrontmatter(relativePath, sourceDir, rule.handle)
        })

        watchers.push(watcher)
      },
    }
  }
