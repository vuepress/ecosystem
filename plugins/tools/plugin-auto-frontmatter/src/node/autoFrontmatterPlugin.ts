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
 * During development, all matched files are handled when the dev server starts,
 * and only newly added Markdown files are handled afterwards. All matched files
 * are handled when the site is built.
 *
 * 自动 frontmatter 插件
 *
 * 开发服务器启动时会处理所有匹配的文件，之后只处理新增的 Markdown 文件；构建站点时会处理所有匹配的文件。
 *
 * @example
 *   import { autoFrontmatterPlugin } from '@vuepress/plugin-auto-frontmatter'
 *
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
