import type { VueWrapper } from '@vue/test-utils'
import {
  collectClientDefines,
  createTestApp,
  stubClientDefines,
} from '@vuepress/test-utils'
import type {
  MountVuePressOptions,
  TestClientOptions,
} from '@vuepress/test-utils/client'
import { vi } from 'vitest'
import type { ComputedRef } from 'vue'

import type {
  GitChangelog,
  GitContributors,
  VPHeader,
} from '../../src/client/components/index.js'
import type { useContributors } from '../../src/client/composables/useContributors.js'
import type { LastUpdated } from '../../src/client/composables/useLastUpdated.js'
import type { GitPluginOptions } from '../../src/node/index.js'
import { gitPlugin } from '../../src/node/index.js'

export interface GitClient {
  components: {
    GitChangelog: typeof GitChangelog
    GitContributors: typeof GitContributors
    VPHeader: typeof VPHeader
  }
  composables: {
    useContributors: typeof useContributors
    useLastUpdated: () => ComputedRef<LastUpdated | null>
  }
  mountVuePress: (options?: MountVuePressOptions) => Promise<VueWrapper>
  renderVuePress: (options: TestClientOptions) => Promise<string>
}

/**
 * Run a callback with the git client modules loaded against the defines of a
 * real plugin
 *
 * The composables read `__GIT_CONTRIBUTORS__` / `__GIT_CHANGELOG__` at module
 * scope, so the modules are imported after the defines are stubbed, and the
 * test client is imported in the same module generation to keep the injection
 * symbols identical.
 *
 * @param options - The git plugin options / git 插件配置
 * @param callback - The callback to run / 要执行的回调
 * @returns The result of the callback / 回调的返回值
 */
export const withGitClient = async <T>(
  options: GitPluginOptions,
  // oxlint-disable-next-line promise/prefer-await-to-callbacks
  callback: (client: GitClient) => Promise<T>,
): Promise<T> => {
  const app = await createTestApp({ plugins: [gitPlugin(options)] })

  try {
    const restore = stubClientDefines(await collectClientDefines(app))

    try {
      vi.resetModules()

      const [{ mountVuePress, renderVuePress }, components, composables] =
        await Promise.all([
          import('@vuepress/test-utils/client'),
          import('../../src/client/components/index.js'),
          import('../../src/client/composables/index.js'),
        ])

      // oxlint-disable-next-line promise/prefer-await-to-callbacks
      return await callback({
        components,
        composables,
        mountVuePress,
        renderVuePress,
      })
    } finally {
      restore()
    }
  } finally {
    app.cleanup()
  }
}
