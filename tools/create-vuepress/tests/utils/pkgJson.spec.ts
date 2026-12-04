import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { devDependencies, version } from '../../src/utils/pkgJson.js'

const REPO_ROOT = path.resolve(import.meta.dirname, '../../../..')
const CLI_ROOT = path.resolve(REPO_ROOT, 'tools/create-vuepress')

const PROTOCOL_REG = /^(?:catalog|workspace):/u
const SEMVER_RANGE_REG = /^(?:[~^])?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/u

interface LernaConfig {
  command: { publish: { stripPackageKeys: string[] } }
}

/**
 * The entries of `devDependencies` that the package template reuses
 *
 * `generateTemplate` copies the version of these dependencies from the manifest
 * of the CLI itself, so the CLI can only work when the manifest it reads at
 * runtime still contains them.
 */
const templateDependencies = [
  '@vuepress/plugin-blog',
  '@vuepress/theme-classic',
  '@vuepress/theme-default',
  'sass-embedded',
  'sass-loader',
  'vue',
  'vuepress',
]

const lernaConfig = JSON.parse(
  readFileSync(path.join(REPO_ROOT, 'lerna.json'), 'utf-8'),
) as LernaConfig

describe('pkgJson', () => {
  it('exports the version of the CLI', () => {
    expect(version).toMatch(/^\d+\.\d+\.\d+(?:-[\w.]+)?$/u)
  })

  it('declares the versions the template needs', () => {
    for (const name of templateDependencies) {
      expect(
        devDependencies[name],
        `\`${name}\` is read from the manifest at runtime, so it must be one of its devDependencies.`,
      ).toMatch(/\S/u)
    }
  })

  it('keeps devDependencies in the published manifest', () => {
    // `lerna publish` strips the listed fields from `package.json` before it
    // packs the package. Stripping `devDependencies` empties the table read
    // above and makes the published CLI generate broken projects.
    expect(lernaConfig.command.publish.stripPackageKeys).not.toContain(
      'devDependencies',
    )
  })

  // The manifest of the CLI itself uses the pnpm-only `workspace:` and
  // `catalog:` protocols inside the monorepo. Those are resolved by pnpm and
  // lerna when the package is published, but a CLI running from the workspace
  // reads the manifest as-is, so the protocols have to be resolved here.
  it('resolves pnpm protocols to installable versions', () => {
    for (const name of templateDependencies) {
      const specifier = devDependencies[name]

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

  it('resolves the workspace protocol to the installed version', () => {
    for (const name of [
      '@vuepress/plugin-blog',
      '@vuepress/theme-classic',
      '@vuepress/theme-default',
    ]) {
      const installed = JSON.parse(
        readFileSync(
          path.join(CLI_ROOT, 'node_modules', name, 'package.json'),
          'utf-8',
        ),
      ) as { version: string }

      expect(devDependencies[name]).toBe(installed.version)
    }
  })
})
