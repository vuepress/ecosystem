import { describe, expect, it } from 'vitest'
import { path } from 'vuepress/utils'

import { getComponentsFromDir } from '../src/node/index.js'

const __dirname = import.meta.dirname

describe('plugin-register-components > node > getComponentsFromDir', () => {
  it('should get empty object if `componentsDir` is `null`', async () => {
    const result = await getComponentsFromDir({
      componentsDir: null,
      componentsPatterns: ['**/*.vue'],
      getComponentName: (filename) =>
        path.trimExt(filename.replaceAll(/\/|\\/gu, '-')),
    })

    expect(result).toStrictEqual({})
  })

  it('should get vue components correctly', async () => {
    const result = await getComponentsFromDir({
      componentsDir: path.resolve(__dirname, './__fixtures__/components'),
      componentsPatterns: ['**/*.vue'],
      getComponentName: (filename) =>
        path.trimExt(filename.replaceAll(/\/|\\/gu, '-')),
    })

    expect(result).toStrictEqual({
      FooBar: path.resolve(__dirname, './__fixtures__/components/FooBar.vue'),
    })
  })

  it('should get vue and ts components correctly', async () => {
    const result = await getComponentsFromDir({
      componentsDir: path.resolve(__dirname, './__fixtures__/components'),
      componentsPatterns: ['**/*.{vue,ts}'],
      getComponentName: (filename) =>
        path.trimExt(filename.replaceAll(/\/|\\/gu, '-')),
    })

    expect(result).toStrictEqual({
      FooBar: path.resolve(__dirname, './__fixtures__/components/FooBar.vue'),
      FooBaz: path.resolve(__dirname, './__fixtures__/components/FooBaz.ts'),
    })
  })

  it('should throw an error if multiple files get the same component name', async () => {
    const componentsDir = path.resolve(
      __dirname,
      './__fixtures__/duplicate-components',
    )
    const promise = getComponentsFromDir({
      componentsDir,
      componentsPatterns: ['**/*.vue'],
      getComponentName: (filename) =>
        path.trimExt(filename.replaceAll(/\/|\\/gu, '-')),
    })

    await expect(promise).rejects.toThrow('Duplicate component name "foo-Bar"')
    await expect(promise).rejects.toThrow(
      path.resolve(componentsDir, 'foo/Bar.vue'),
    )
    await expect(promise).rejects.toThrow(
      path.resolve(componentsDir, 'foo-Bar.vue'),
    )
  })
})
