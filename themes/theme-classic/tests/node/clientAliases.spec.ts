import path from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  createClientModuleAliases,
  createComponentAliases,
  resolveClientFiles,
} from '../../src/node/clientAliases.js'

const utilsDir = path.join(import.meta.dirname, '../../src/client/utils')

describe('client aliases', () => {
  it('should read the files of an existing client directory', () => {
    expect(resolveClientFiles('components')).toContain('VPHome.vue')
  })

  it('should only alias components', () => {
    expect(
      createComponentAliases(['VPHome.vue', 'VPHome.js', 'index.ts']),
    ).toStrictEqual({
      '@theme/VPHome.vue': path.join(
        import.meta.dirname,
        '../../src/client/components/VPHome.vue',
      ),
    })
  })

  it('should alias TS sources and JS output, skipping declarations and the barrel', () => {
    for (const file of ['resolveAutoLink.ts', 'resolveAutoLink.js']) {
      expect(createClientModuleAliases('utils', [file])).toStrictEqual({
        '@theme/resolveAutoLink': path.join(utilsDir, file),
      })
    }

    expect(
      createClientModuleAliases('utils', [
        'index.ts',
        'index.js',
        'typings.d.ts',
        'README.md',
      ]),
    ).toStrictEqual({})
  })
})
