import type { IncludeEnv } from '@mdit/plugin-include'
import { include } from '@mdit/plugin-include'
import { deepAssign } from '@vuepress/helper'
import type { Plugin } from 'vuepress/core'
import type { MarkdownEnv } from 'vuepress/markdown'
import { path } from 'vuepress/utils'

import type { MarkdownIncludePluginOptions } from './options.js'

declare module 'vuepress/markdown' {
  interface MarkdownOptions {
    include?: MarkdownIncludePluginOptions
  }
}

/**
 * Markdown include plugin
 *
 * Markdown 导入插件
 *
 * @example
 *   import { markdownIncludePlugin } from '@vuepress/plugin-markdown-include'
 *
 *   export default {
 *     plugins: [
 *       markdownIncludePlugin({
 *         deep: true,
 *         useComment: true,
 *       }),
 *     ],
 *   }
 */
export const markdownIncludePlugin =
  (options: MarkdownIncludePluginOptions = {}): Plugin =>
  (app) => {
    const source = app.dir.source()

    const opts = deepAssign({}, app.options.markdown.include, options)
    app.options.markdown.include = opts

    return {
      name: '@vuepress/plugin-markdown-include',

      extendsMarkdown: (md) => {
        md.use(include, {
          currentPath: (env: MarkdownEnv) => env.filePath ?? '',
          ...opts,
        })

        type CoreRule = Parameters<Parameters<typeof md.core.ruler.at>[1]>[0]

        const coreRules = md.core.ruler.__rules__ as {
          name: string
          enabled: boolean
          fn: (state: CoreRule) => void
          alt: string[]
        }[]

        const originalImportRule = coreRules.find(
          (rule) => rule.name === 'md_import',
        )!.fn
        const processedFiles = new WeakMap<object, number>()

        // replace the original import rule to add included files as page deps
        md.core.ruler.at('md_import', (state) => {
          if (state.inlineMode) return

          const env = state.env as IncludeEnv & MarkdownEnv
          const previousCount = processedFiles.get(env) ?? 0

          originalImportRule(state)

          const { includedFiles = [], filePathRelative } = env

          if (includedFiles.length <= previousCount) return

          processedFiles.set(env, includedFiles.length)

          const newIncludedFiles = includedFiles.slice(previousCount)

          // Virtual pages have no file, so they get a `null` relative path.
          // The git plugin ignores the `gitInclude` of such pages, so skip them.
          if (filePathRelative == null) return

          const dirname = path.resolve(source, filePathRelative, '..')
          env.frontmatter ??= {}
          const gitInclude =
            (env.frontmatter.gitInclude as string[] | undefined) ?? []

          env.frontmatter.gitInclude = gitInclude
          const existing = new Set(gitInclude)

          for (const file of newIncludedFiles) {
            const relativePath = path.relative(
              dirname,
              path.resolve(source, file),
            )

            if (!existing.has(relativePath)) {
              gitInclude.push(relativePath)
              existing.add(relativePath)
            }
          }
        })
      },
      extendsPage: ({ deps, markdownEnv }) => {
        const { includedFiles = [] } = markdownEnv as IncludeEnv

        if (!includedFiles.length) return

        const existing = new Set(deps)

        // mark included files as page deps
        for (const file of includedFiles) {
          if (!existing.has(file)) {
            deps.push(file)
            existing.add(file)
          }
        }
      },
    }
  }
