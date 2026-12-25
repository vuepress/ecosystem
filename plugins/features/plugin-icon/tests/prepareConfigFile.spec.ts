import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { describe, expect, it } from 'vitest'
import type { App } from 'vuepress/core'

import { prepareConfigFile } from '../src/node/prepareConfigFile.js'

// a backtick and a `${` must reach the generated code literally, so that the
// escaping of the plugin is actually exercised
const BACKTICK = '`'
const PLACEHOLDER = `\${name}`

/**
 * Check that a generated client config is valid JavaScript
 *
 * @param content - Generated client config / 生成的客户端配置
 * @returns Nothing / 无返回值
 */
const expectValidJS = (content: string): void => {
  const dir = mkdtempSync(path.join(tmpdir(), 'vuepress-icon-config-'))
  const file = path.join(dir, 'config.mjs')

  try {
    writeFileSync(file, content)

    // the generated file is loaded by the client bundler, so a syntax error
    // only shows up in a site build, where it is hard to trace back here
    expect(() =>
      execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' }),
    ).not.toThrow()
  } finally {
    rmSync(dir, { force: true, recursive: true })
  }
}

/**
 * A stub app that returns the generated content instead of writing it
 *
 * @returns The stub app / 桩 app
 */
const createApp = (): App =>
  ({
    writeTemp: (_filePath: string, content: string): Promise<string> =>
      Promise.resolve(content),
  }) as unknown as App

describe('icon client config file', () => {
  it('should check for an existing global component with the app', async () => {
    const content = await prepareConfigFile(createApp(), {}, 'iconify')

    // Without the app, `hasGlobalComponent` reads the current instance during
    // `enhance`, where there is none, so it always reports false and the plugin
    // overwrites a component that the user registered globally.
    expect(content).toContain('hasGlobalComponent("VPIcon", app)')
    expect(content).not.toContain('hasGlobalComponent("VPIcon")')
  })

  it('should pass the app for a custom component name', async () => {
    const content = await prepareConfigFile(
      createApp(),
      { component: 'SiteIcon' },
      'iconify',
    )

    expect(content).toContain('hasGlobalComponent("SiteIcon", app)')
  })

  it('should escape the options embedded into the generated code', async () => {
    const component = `VP"Icon${BACKTICK}${PLACEHOLDER}`
    const prefix = `mdi:"${BACKTICK}${PLACEHOLDER}`

    const content = await prepareConfigFile(
      createApp(),
      { component, prefix },
      'iconfont',
    )

    expect(content).toContain(
      `hasGlobalComponent(${JSON.stringify(component)}, app)`,
    )
    expect(content).toContain(`prefix: ${JSON.stringify(prefix)}`)
    expect(content).toContain('type: "iconfont"')

    expectValidJS(content)
  })

  it('should escape the links embedded into the generated code', async () => {
    const scriptLink = `https://example.com/a${BACKTICK}${PLACEHOLDER}.js`

    const content = await prepareConfigFile(
      createApp(),
      { assets: [scriptLink, 'https://example.com/b"c.css'] },
      'unknown',
    )

    // the links are kept as double-quoted string literals, so that a backtick
    // or a `${` can never break out of the generated code
    expect(content).toContain(`useScriptTag(${JSON.stringify(scriptLink)});`)
    expect(content).toContain('useStyleTag(')
    expect(content).not.toContain('useScriptTag(`')

    expectValidJS(content)
  })
})
