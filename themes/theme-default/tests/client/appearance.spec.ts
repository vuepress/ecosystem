import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'

import type { AppearanceOptions } from '../../src/shared/index.js'
import { createClientConfigs } from './utils.js'

const renderWithAppearance = async (
  appearance?: AppearanceOptions,
): Promise<string> =>
  renderVuePress({
    clientConfigs: await createClientConfigs(),
    content: '<h1 id="hello">Hello</h1>',
    page: { path: '/guide/', title: 'Guide' },
    site: { title: 'My Site' },
    themeData: appearance === undefined ? {} : { appearance },
  })

// the locale config has no appearance option, so the value is not part of the
// public type, but a config written for the former behaviour can still pass it
const renderLocaleWithAppearance = async (
  appearance?: AppearanceOptions,
  localeAppearance?: AppearanceOptions | false,
): Promise<string> =>
  renderVuePress({
    clientConfigs: await createClientConfigs(),
    content: '<h1 id="guide">Guide</h1>',
    page: { path: '/zh/guide/', title: '指南' },
    site: { locales: { '/zh/': { lang: 'zh-CN', title: '中文' } } },
    themeData: {
      ...(appearance === undefined ? {} : { appearance }),
      locales: {
        '/zh/': {
          ...(localeAppearance === undefined
            ? {}
            : { appearance: localeAppearance }),
          label: '简体中文',
        },
      },
    },
  })

describe('theme appearance switch', () => {
  it('should render the appearance switch by default', async () => {
    await expect(renderWithAppearance()).resolves.toContain(
      'vp-switch-appearance',
    )
  })

  it('should render the appearance switch when the appearance is auto', async () => {
    await expect(renderWithAppearance(true)).resolves.toContain(
      'vp-switch-appearance',
    )
  })

  it('should hide the appearance switch when the appearance is fixed', async () => {
    const htmls = await Promise.all(
      ([false, 'force-dark', 'force-auto'] as const).map((appearance) =>
        renderWithAppearance(appearance),
      ),
    )

    expect(htmls.join('')).not.toContain('vp-switch-appearance')
  })

  it('should ignore the appearance of a locale config', async () => {
    await expect(
      renderLocaleWithAppearance(true, 'force-dark'),
    ).resolves.toContain('vp-switch-appearance')
  })

  it('should hide the appearance switch when the root appearance is fixed', async () => {
    await expect(
      renderLocaleWithAppearance('force-dark', true),
    ).resolves.not.toContain('vp-switch-appearance')
  })
})
