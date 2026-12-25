import type { ComputedRef } from 'vue'
import { computed } from 'vue'
import { isLinkHttp } from 'vuepress/shared'

import { resolveRepoType } from '@theme/resolveRepoType'
import { useData } from '@theme/useData'

import type { NavbarItem } from '../typings.js'

/**
 * Repository link in navbar
 *
 * 导航栏中的仓库链接
 *
 * @example
 *   import { useNavbarRepo } from '@vuepress/theme-classic/client'
 *
 *   const repoNavbar = useNavbarRepo()
 *
 * @returns Resolved navbar items of the repository link / 解析后的仓库链接导航栏条目
 */
export const useNavbarRepo = (): ComputedRef<NavbarItem[]> => {
  const { themeLocale } = useData()

  const repo = computed(() => themeLocale.value.repo)
  const repoType = computed(() =>
    repo.value ? resolveRepoType(repo.value) : null,
  )

  const repoLink = computed(() => {
    if (repo.value && !isLinkHttp(repo.value))
      return `https://github.com/${repo.value}`

    return repo.value
  })

  const repoLabel = computed(() => {
    if (!repoLink.value) return null
    if (themeLocale.value.repoLabel) return themeLocale.value.repoLabel
    if (repoType.value == null) return 'Source'
    return repoType.value
  })

  return computed(() => {
    if (!repoLink.value || !repoLabel.value) return []

    return [
      {
        text: repoLabel.value,
        link: repoLink.value,
      },
    ]
  })
}
