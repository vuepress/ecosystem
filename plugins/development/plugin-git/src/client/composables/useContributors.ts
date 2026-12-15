import type { ComputedRef, MaybeRefOrGetter } from 'vue'
import { computed, toValue } from 'vue'
import { useData } from 'vuepress/client'

import type {
  GitContributorInfo,
  GitPluginFrontmatter,
  GitPluginPageData,
} from '../../shared/index.js'

declare const __GIT_CONTRIBUTORS__: boolean

/**
 * Contributors composable
 *
 * 贡献者组合式函数
 *
 * @example
 *   import { useContributors } from '@vuepress/plugin-git/client'
 *
 *   const contributors = useContributors()
 *
 * @param enabled - Whether to enable contributors / 是否启用贡献者
 * @returns The contributors information / 贡献者信息
 */
export const useContributors: (
  enabled?: MaybeRefOrGetter<boolean>,
) => ComputedRef<GitContributorInfo[]> =
  typeof __GIT_CONTRIBUTORS__ === 'boolean' && __GIT_CONTRIBUTORS__
    ? (
        enabled: MaybeRefOrGetter<boolean> = true,
      ): ComputedRef<GitContributorInfo[]> => {
        const { frontmatter, page } = useData<
          GitPluginFrontmatter,
          GitPluginPageData
        >()

        return computed(() => {
          if (frontmatter.value.contributors === false || !toValue(enabled))
            return []

          return page.value.git?.contributors ?? []
        })
      }
    : (): ComputedRef<GitContributorInfo[]> => computed(() => [])
