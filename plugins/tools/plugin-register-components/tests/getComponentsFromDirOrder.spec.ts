import { describe, expect, it, vi } from 'vitest'
import { path } from 'vuepress/utils'

import { getComponentsFromDir } from '../src/node/getComponentsFromDir.js'

vi.mock(import('vuepress/utils'), async (importOriginal) => {
  const actual = await importOriginal()

  return {
    ...actual,
    tinyglobby: {
      glob: vi
        .fn<() => Promise<string[]>>()
        .mockResolvedValue(['components/Foo.vue', 'components/Dir/Bar.vue']),
    } as unknown as typeof actual.tinyglobby,
  }
})

describe('plugin-register-components > node > getComponentsFromDir order', () => {
  it('should return components in a deterministic order', async () => {
    const result = await getComponentsFromDir({
      componentsDir: '/virtual/components',
      componentsPatterns: ['**/*.vue'],
      getComponentName: (filename) => path.trimExt(path.basename(filename)),
    })

    expect(Object.keys(result)).toStrictEqual(['Bar', 'Foo'])
  })
})
