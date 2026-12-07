// @vitest-environment happy-dom

import type { VueWrapper } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'

import type { GitPluginOptions } from '../../src/node/index.js'
import type { GitChangelogInfo } from '../../src/shared/index.js'
import type { GitClient } from './withGitClient.js'
import { withGitClient } from './withGitClient.js'

const REPO_URL = 'https://github.com/vuepress/ecosystem'

const CHANGELOG_OPTIONS: GitPluginOptions['changelog'] = {
  commitUrlPattern: ':repo/commit/:hash',
  issueUrlPattern: ':repo/issues/:issue',
  repoUrl: REPO_URL,
  tagUrlPattern: ':repo/releases/tag/:tag',
}

const changelog = [
  {
    author: 'Alice',
    email: 'alice@example.com',
    hash: 'abcdef1234567890',
    // `message` is the sanitized inline HTML of the commit message
    message:
      'feat: add a feature, see <a href="https://example.com/page#123">#123</a> and close #456',
    time: 1_600_000_000_000,
  },
  {
    author: 'Bob',
    email: 'bob@example.com',
    hash: '1234567890abcdef',
    message: 'chore: release',
    tag: 'v1.0.0',
    time: 1_500_000_000_000,
  },
]

const renderChangelog = async (
  client: GitClient,
  items: GitChangelogInfo[] = changelog,
): Promise<VueWrapper> =>
  client.mountVuePress({
    page: { data: { git: { changelog: items } }, path: '/', title: 'Home' },
    rootComponent: client.components.GitChangelog,
    site: { lang: 'en-US', title: 'Site' },
  })

describe('git changelog accessibility', () => {
  it('should render the header as a toggle button', async () => {
    await withGitClient(
      { changelog: CHANGELOG_OPTIONS, contributors: false },
      async (client) => {
        const wrapper = await renderChangelog(client)
        const header = wrapper.find('.vp-changelog-header')

        expect(header.element.tagName).toBe('BUTTON')
        expect(header.attributes('type')).toBe('button')
        expect(header.attributes('aria-expanded')).toBe('false')
        expect(wrapper.find('.vp-changelog-list').attributes('id')).toBe(
          header.attributes('aria-controls'),
        )
      },
    )
  })

  it('should toggle the list and update the expanded state', async () => {
    await withGitClient(
      { changelog: CHANGELOG_OPTIONS, contributors: false },
      async (client) => {
        const wrapper = await renderChangelog(client)
        const header = wrapper.find('.vp-changelog-header')
        const wrapperEl = wrapper.find('.vp-changelog-wrapper')

        expect(wrapperEl.classes()).not.toContain('active')

        await header.trigger('click')

        expect(wrapperEl.classes()).toContain('active')
        expect(header.attributes('aria-expanded')).toBe('true')

        await header.trigger('click')

        expect(wrapper.find('.vp-changelog-wrapper').classes()).not.toContain(
          'active',
        )
        expect(header.attributes('aria-expanded')).toBe('false')
      },
    )
  })
})

describe('git changelog issue links', () => {
  it('should link an issue reference without breaking an existing link', async () => {
    await withGitClient(
      { changelog: CHANGELOG_OPTIONS, contributors: false },
      async (client) => {
        const wrapper = await renderChangelog(client)
        const message = wrapper.find('.vp-changelog-message')

        expect(message.html()).toContain(
          'see <a href="https://example.com/page#123">#123</a>',
        )
        expect(message.html()).toContain(
          `close <a href="${REPO_URL}/issues/456" target="_blank" rel="noopener noreferrer">#456</a>`,
        )
      },
    )
  })

  it('should keep an issue reference inside inline code untouched', async () => {
    await withGitClient(
      { changelog: CHANGELOG_OPTIONS, contributors: false },
      async (client) => {
        const wrapper = await renderChangelog(client, [
          {
            author: 'Alice',
            email: 'alice@example.com',
            hash: 'abcdef1234567890',
            message: 'revert <code>#789</code>, see #456',
            time: 1_600_000_000_000,
          },
        ])
        const message = wrapper.find('.vp-changelog-message')

        expect(message.html()).toContain('revert <code>#789</code>')
        expect(message.html()).toContain(
          `see <a href="${REPO_URL}/issues/456" target="_blank" rel="noopener noreferrer">#456</a>`,
        )
      },
    )
  })
})
