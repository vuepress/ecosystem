import { describe, expect, it } from 'vitest'

import { createProgram } from '../src/cli.js'

const parseOptions = (args: string[]): Record<string, unknown> => {
  const program = createProgram()

  // keep commander from exiting the test process
  program.configureOutput({ writeErr: () => {} })
  program.exitOverride()

  program.parse(['node', 'create-vuepress', ...args])

  return program.opts()
}

describe('cli options', () => {
  it('should parse theme, preset and bundler', () => {
    expect(
      parseOptions(['my-site', '-t', 'hope', '-p', 'docs', '-b', 'webpack']),
    ).toStrictEqual({ bundler: 'webpack', preset: 'docs', theme: 'hope' })
  })

  it('should parse the long form of every option', () => {
    expect(
      parseOptions([
        'my-site',
        '--theme',
        '@vuepress/theme-classic',
        '--preset',
        'blog',
        '--bundler',
        'vite',
      ]),
    ).toStrictEqual({
      bundler: 'vite',
      preset: 'blog',
      theme: '@vuepress/theme-classic',
    })
  })

  // `-t` used to be optional, so a bare `-t` was parsed as `true` and broke
  // `normalizeThemeName`.
  it.each(['-t', '--theme', '-p', '--preset', '-b', '--bundler'])(
    'should reject %s without a value',
    (flag) => {
      expect(() => parseOptions(['my-site', flag])).toThrow(/argument missing/u)
    },
  )
})
