import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

const ROOT = path.resolve(import.meta.dirname, '../..')

/** The workspace directories that hold published packages */
const PACKAGE_DIRS = ['plugins', 'themes', 'tools']

/** Directories that never hold a workspace package */
const IGNORED_DIRS = new Set(['dist', 'node_modules'])

/**
 * Packages that users invoke directly instead of installing them into a
 * project, so they may support a wider Node.js range than the packages that run
 * inside a VuePress site.
 */
const DIRECT_RUN_CLIS = new Set(['create-vuepress', 'vp-update'])

interface Manifest {
  /** The package name, falling back to the manifest path when it has none */
  name: string
  /** The package manifest path relative to the repository root */
  file: string
  /** Whether the package is kept out of the registry */
  isPrivate: boolean
  /** The declared Node.js range */
  node?: string
}

const readJson = (file: string): Record<string, unknown> =>
  JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>

/**
 * Collect the directories holding a `package.json`
 *
 * Packages are laid out flat (`themes/<package>`, `tools/<package>`) or grouped
 * into categories (`plugins/<category>/<package>`), and both layouts are
 * supported.
 *
 * @returns The package directories, relative to the repository root
 */
const listPackageDirs = (): string[] => {
  const dirs: string[] = []

  for (const root of PACKAGE_DIRS) {
    for (const entry of readdirSync(path.join(ROOT, root), {
      withFileTypes: true,
    })) {
      if (!entry.isDirectory() || IGNORED_DIRS.has(entry.name)) continue

      const dir = path.posix.join(root, entry.name)

      if (existsSync(path.join(ROOT, dir, 'package.json'))) {
        dirs.push(dir)
        continue
      }

      for (const child of readdirSync(path.join(ROOT, dir), {
        withFileTypes: true,
      })) {
        if (!child.isDirectory() || IGNORED_DIRS.has(child.name)) continue

        const childDir = path.posix.join(dir, child.name)

        if (existsSync(path.join(ROOT, childDir, 'package.json')))
          dirs.push(childDir)
      }
    }
  }

  return dirs
}

const manifests: Manifest[] = listPackageDirs().map((dir) => {
  const file = path.posix.join(dir, 'package.json')
  const {
    name,
    private: isPrivate,
    engines,
  } = readJson(path.join(ROOT, file)) as {
    name?: string
    private?: boolean
    engines?: { node?: string }
  }

  return {
    name: name ?? file,
    file,
    isPrivate: isPrivate ?? false,
    node: engines?.node,
  }
})

const published = manifests.filter(({ isPrivate }) => !isPrivate)

/** The Node.js range the repository itself runs on */
const requiredNodeRange = (
  readJson(path.join(ROOT, 'package.json')) as {
    devEngines?: { runtime?: { version?: string } }
  }
).devEngines?.runtime?.version

describe('package engines', () => {
  it('reads the Node.js range from the root manifest', () => {
    expect(requiredNodeRange).toBeTruthy()
  })

  it('collects every workspace package', () => {
    expect(manifests.length).toBeGreaterThan(60)
    expect(published.length).toBeGreaterThan(60)
    expect(manifests.map(({ name }) => name)).toContain('@vuepress/plugin-llms')
  })

  it('never picks up a test fixture manifest', () => {
    const fixtures = manifests
      .filter(({ file }) => file.includes('/__fixtures__/'))
      .map(({ file }) => file)

    expect(fixtures).toStrictEqual([])
  })

  it('declares engines.node for every published package', () => {
    const missing = published
      .filter(({ node }) => !node)
      .map(({ file }) => file)

    expect(missing).toStrictEqual([])
  })

  it('declares the Node.js range of the root manifest', () => {
    const mismatched = published
      .filter(({ name }) => !DIRECT_RUN_CLIS.has(name))
      .filter(({ node }) => node !== requiredNodeRange)
      .map(({ file, node }) => `${file}: ${node}`)

    expect(mismatched).toStrictEqual([])
  })

  it('names the directly invoked CLIs that keep their own range', () => {
    const clis = published.filter(({ name }) => DIRECT_RUN_CLIS.has(name))

    expect(clis.map(({ name }) => name).sort()).toStrictEqual(
      [...DIRECT_RUN_CLIS].sort(),
    )
  })
})
