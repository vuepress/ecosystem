import { describe, expect, it } from 'vitest'

import { getInstallCommand } from '../../src/utils/getInstallCommand.js'

describe(getInstallCommand, () => {
  it('should not pass a registry option when the registry is empty', () => {
    expect(getInstallCommand('pnpm', '')).toStrictEqual({
      command: 'pnpm install',
      env: {},
    })
  })

  it('should pass the registry option to npm', () => {
    expect(
      getInstallCommand('npm', 'https://registry.npmjs.org'),
    ).toStrictEqual({
      command: 'npm install --registry https://registry.npmjs.org',
      env: {},
    })
  })

  it('should pass the registry option to Yarn Classic', () => {
    expect(
      getInstallCommand('yarn', 'https://registry.npmjs.org', true),
    ).toStrictEqual({
      command: 'yarn install --registry https://registry.npmjs.org',
      env: {},
    })
  })

  // Yarn Berry dropped the `--registry` option of `yarn install`.
  it('should pass the registry to Yarn Berry by environment variable', () => {
    expect(
      getInstallCommand('yarn', 'https://registry.npmmirror.com/', false),
    ).toStrictEqual({
      command: 'yarn install',
      env: { YARN_NPM_REGISTRY_SERVER: 'https://registry.npmmirror.com/' },
    })
  })
})
