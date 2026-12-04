import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

const packageDir = path.resolve(import.meta.dirname, '../..')

const {
  exports: packageExports,
  files,
  sideEffects,
} = JSON.parse(
  readFileSync(path.join(packageDir, 'package.json'), 'utf-8'),
) as {
  exports: Record<string, string | { default?: string; types?: string }>
  files: string[]
  sideEffects: string[]
}

// Directories of `src/client` that consumers import from a subpath
const clientDirs = ['components', 'layouts', 'styles'] as const

const distDir = path.join(packageDir, 'dist')
// The published tarball carries the built files, so the subpath targets only
// exist after a build. A `dist` without `client` still means a broken build, so
// only a missing `dist` skips the check.
const isBuilt = existsSync(distDir)

describe('package exports', () => {
  it('should publish the directory the subpaths point to', () => {
    expect(files).toContain('dist')
  })

  it.each(clientDirs)('should let users import the %s of the client', (dir) => {
    // consumers import `@vuepress/theme-default/<dir>/<file>` instead of
    // reaching into `dist`, so the subpath has to stay next to the entry
    expect(packageExports[`./${dir}/*`]).toBe(`./dist/client/${dir}/*`)
  })

  it.skipIf(!isBuilt)('should emit every exported client directory', () => {
    for (const dir of clientDirs) {
      const dirPath = path.join(distDir, 'client', dir)

      expect(existsSync(dirPath)).toBe(true)
      expect(readdirSync(dirPath).length).toBeGreaterThan(0)
    }
  })

  it('should keep the imported files out of tree-shaking', () => {
    // layouts register watchers and the stylesheets are imported for their
    // CSS, so both stay side effectful in a consumer
    expect(sideEffects).toContain('./dist/client/**/*.vue')
    expect(sideEffects).toContain('./dist/client/**/*.css')
  })
})
