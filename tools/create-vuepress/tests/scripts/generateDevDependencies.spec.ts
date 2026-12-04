import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  parseCatalog,
  renderDevDependenciesFile,
  resolveDevDependencies,
  resolveVersionSpecifier,
} from '../../scripts/generateDevDependencies.js'

const GENERATED_FILE = path.resolve(
  import.meta.dirname,
  '../../src/utils/devDependencies.generated.ts',
)
const ROOT_MANIFEST = path.resolve(
  import.meta.dirname,
  '../../../../package.json',
)

const readVersionScript = (): string => {
  const rootManifest = JSON.parse(readFileSync(ROOT_MANIFEST, 'utf-8')) as {
    scripts?: Record<string, string>
  }

  return rootManifest.scripts?.version ?? ''
}

const PROTOCOL_REG = /^(?:catalog|workspace):/u
const SEMVER_RANGE_REG = /^(?:[~^])?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/u

const context = {
  catalog: { vue: '^3.5.46' },
  getPackageVersion: (name: string): string | undefined =>
    name === '@vuepress/theme-default' ? '2.0.0-rc.143' : undefined,
}

describe(parseCatalog, () => {
  it('should parse the entries of the catalog field', () => {
    expect(
      parseCatalog(`\
packages:
  - tools/*

catalog:
  '@vuepress/bundler-vite': 2.0.0-rc.33
  sass-embedded: ^1.108.2
  vue: ~3.5.46 # pinned for compatibility
catalogPrune: true
`),
    ).toStrictEqual({
      '@vuepress/bundler-vite': '2.0.0-rc.33',
      'sass-embedded': '^1.108.2',
      'vue': '~3.5.46',
    })
  })

  it('should support quoted values', () => {
    expect(
      parseCatalog(`\
catalog:
  vue: "^3.5.46"
  vuepress: '2.0.0-rc.33'
`),
    ).toStrictEqual({ vue: '^3.5.46', vuepress: '2.0.0-rc.33' })
  })

  it('should ignore the entries outside the catalog block', () => {
    expect(
      parseCatalog(`\
overrides:
  sass-embedded: ^1.0.0
catalog:
  vue: ^3.5.46
peerDependencyRules:
  allowedVersions:
    vue: ^3.0.0
`),
    ).toStrictEqual({ vue: '^3.5.46' })
  })

  it('should return an empty catalog when there is no catalog block', () => {
    expect(parseCatalog('packages:\n  - tools/*\n')).toStrictEqual({})
    expect(parseCatalog('')).toStrictEqual({})
  })
})

describe(resolveVersionSpecifier, () => {
  it('should keep a semver specifier unchanged', () => {
    expect(resolveVersionSpecifier('vue', '^3.5.46', context)).toBe('^3.5.46')
    expect(resolveVersionSpecifier('vuepress', '2.0.0-rc.33', context)).toBe(
      '2.0.0-rc.33',
    )
  })

  it('should resolve the workspace protocol to the installed version', () => {
    expect(
      resolveVersionSpecifier(
        '@vuepress/theme-default',
        'workspace:*',
        context,
      ),
    ).toBe('2.0.0-rc.143')
    expect(
      resolveVersionSpecifier(
        '@vuepress/theme-default',
        'workspace:^',
        context,
      ),
    ).toBe('^2.0.0-rc.143')
    expect(
      resolveVersionSpecifier(
        '@vuepress/theme-default',
        'workspace:~',
        context,
      ),
    ).toBe('~2.0.0-rc.143')
    expect(
      resolveVersionSpecifier(
        '@vuepress/theme-default',
        'workspace:^1.2.3',
        context,
      ),
    ).toBe('^1.2.3')
  })

  it('should keep an unresolvable workspace protocol unchanged', () => {
    expect(resolveVersionSpecifier('vuepress', 'workspace:*', context)).toBe(
      'workspace:*',
    )
  })

  it('should resolve the catalog protocol to its catalog entry', () => {
    expect(resolveVersionSpecifier('vue', 'catalog:', context)).toBe('^3.5.46')
  })

  it('should fall back to the installed version when the catalog entry is missing', () => {
    expect(
      resolveVersionSpecifier('@vuepress/theme-default', 'catalog:', context),
    ).toBe('^2.0.0-rc.143')
  })

  it('should keep an unresolvable catalog protocol unchanged', () => {
    expect(resolveVersionSpecifier('vuepress', 'catalog:', context)).toBe(
      'catalog:',
    )
  })
})

describe('generated devDependencies', () => {
  it('resolves every dependency to an installable version', () => {
    for (const [name, specifier] of Object.entries(resolveDevDependencies())) {
      expect(specifier, `\`${name}\` has no version.`).toMatch(/\S/u)
      expect(
        specifier,
        `\`${name}\` still uses a pnpm-only protocol: \`${specifier}\`.`,
      ).not.toMatch(PROTOCOL_REG)
      expect(
        specifier,
        `\`${name}\` is not a semver range: \`${specifier}\`.`,
      ).toMatch(SEMVER_RANGE_REG)
    }
  })

  it('keeps the committed file in sync with the workspace manifest', () => {
    // The generated file is committed so that a clean checkout can build and
    // test without running the generator first. `lerna version` refreshes it
    // before the release commit (see the root `version` script), so the table
    // matches the versions installed in the workspace. Regenerating it must be
    // a no-op, otherwise it has drifted from the versions that
    // `pnpm-workspace.yaml` and the installed dependencies define.
    expect(readFileSync(GENERATED_FILE, 'utf-8')).toBe(
      renderDevDependenciesFile(resolveDevDependencies()),
    )
  })

  it('renders the dependencies as a TypeScript constant', () => {
    const content = renderDevDependenciesFile({ vue: '^3.5.46' })

    expect(content).toContain(
      'export const devDependencies: Record<string, string> = {',
    )
    expect(content).toContain("  'vue': '^3.5.46',")
    expect(content).toContain('do not edit')
  })

  it('rejects a specifier that cannot be resolved', () => {
    expect(() => renderDevDependenciesFile({ vue: 'catalog:' })).toThrow(
      /Cannot resolve/u,
    )
  })
})

describe('release lifecycle', () => {
  it('refreshes the committed file before the release commit', () => {
    // `lerna version` bumps the workspace versions and then runs the root
    // `version` lifecycle before git adds the changed files and commits them.
    // Refreshing the generated file here keeps the committed table, the
    // rebuilt bundle and the drift test aligned with the released versions.
    const versionScript = readVersionScript()

    expect(versionScript).toContain(
      'tools/create-vuepress/scripts/generateDevDependencies.ts',
    )
    expect(versionScript).toContain(
      'tools/create-vuepress/src/utils/devDependencies.generated.ts',
    )
    expect(versionScript).toMatch(/\bgit add\b/u)
  })
})
