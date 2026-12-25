import { describe, expect, it } from 'vitest'

import { getCreateCommand } from '../../src/utils/getCreateCommand.js'

describe(getCreateCommand, () => {
  it('should initialize the npm scaffold with the latest tag', () => {
    expect(getCreateCommand('npm', 'my-docs')).toBe(
      'npm init vuepress@latest my-docs',
    )
  })

  it.each(['pnpm', 'yarn'] as const)(
    'should create the project with %s',
    (packageManager) => {
      expect(getCreateCommand(packageManager, 'my-docs')).toBe(
        `${packageManager} create vuepress my-docs`,
      )
    },
  )
})
