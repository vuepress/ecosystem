import type { ComputedRef, MaybeRefOrGetter } from 'vue'
import { computed, toValue } from 'vue'
import { useData } from 'vuepress/client'

import type {
  GitChangelogInfo,
  GitPluginFrontmatter,
  GitPluginPageData,
} from '../../shared/index.js'
import { gitOptions } from '../options.js'
import { linkIssues, resolveRepoLink } from '../utils/index.js'

declare const __GIT_CHANGELOG__: boolean

/**
 * Git changelog item
 *
 * Git 变更日志项目
 */
export interface GitChangelogItem extends GitChangelogInfo {
  /**
   * The formatted date text of the commit
   *
   * 提交的日期文本
   */
  date: string
}

/**
 * Changelog composable
 *
 * 变更日志组合式函数
 *
 * @example
 *   import { useChangelog } from '@vuepress/plugin-git/client'
 *
 *   const changelog = useChangelog()
 *
 * @param enabled - Whether to enable changelog / 是否启用变更日志
 * @returns Changelog items / 变更日志项目
 */
export const useChangelog: (
  enabled?: MaybeRefOrGetter<boolean>,
) => ComputedRef<GitChangelogItem[]> =
  typeof __GIT_CHANGELOG__ === 'boolean' && __GIT_CHANGELOG__
    ? (
        enabled: MaybeRefOrGetter<boolean> = true,
      ): ComputedRef<GitChangelogItem[]> => {
        const { frontmatter, lang, page } = useData<
          GitPluginFrontmatter,
          GitPluginPageData
        >()

        const { pattern = {}, provider } = gitOptions
        const { issue } = pattern
        const mainRepo = resolveRepoLink(gitOptions.repo, provider)

        return computed(() => {
          if (frontmatter.value.changelog === false || !toValue(enabled))
            return []

          const formatter = new Intl.DateTimeFormat(lang.value, {
            dateStyle: 'short',
          })

          return (page.value.git?.changelog ?? []).map((item) => {
            const res: GitChangelogItem = Object.assign(
              { date: formatter.format(item.time) },
              item,
            )

            const repo = item.submodule?.repoUrl ?? mainRepo

            if (issue && repo) {
              res.message = linkIssues(res.message, (id) =>
                issue.replace(':issue', id).replace(':repo', repo),
              )
            }

            if (pattern.commit && repo) {
              res.commitUrl = pattern.commit
                .replace(':hash', res.hash)
                .replace(':repo', repo)
            }

            if (pattern.tag && repo && res.tag) {
              res.tagUrl = pattern.tag
                .replace(':tag', res.tag)
                .replace(':repo', repo)
            }

            return res
          })
        })
      }
    : (): ComputedRef<GitChangelogItem[]> => computed(() => [])
