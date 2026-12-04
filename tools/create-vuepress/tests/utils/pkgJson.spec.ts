import { readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { devDependencies, version } from '../../src/utils/pkgJson.js'

const CLI_ROOT = path.resolve(import.meta.dirname, '../..')

const PROTOCOL_REG = /^(?:catalog|workspace):/u
const SEMVER_RANGE_REG = /^(?:[~^])?\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/u

/**
 * The entries of `devDependencies` that the package template reuses
 *
 * `createPackageJson` copies the version of these dependencies from the
 * generated table, so the CLI can only generate a working project when they are
 * all declared there.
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

describe('pkgJson', () => {
  it('exports the version of the CLI', () => {
    expect(version).toMatch(/^\d+\.\d+\.\d+(?:-[\w.]+)?$/u)
  })

  it('declares the versions the template needs', () => {
    for (const name of templateDependencies) {
      expect(
        devDependencies[name],
        `\`${name}\` is written into the generated package.json, so it must be declared.`,
      ).toMatch(/\S/u)
    }
  })

  // The manifest of the CLI itself uses the pnpm-only `workspace:` and
  // `catalog:` protocols inside the monorepo. The generated table is committed
  // with the resolved versions, so the protocols must never reach the template.
  it('resolves pnpm protocols to installable versions', () => {
    for (const [name, specifier] of Object.entries(devDependencies)) {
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
