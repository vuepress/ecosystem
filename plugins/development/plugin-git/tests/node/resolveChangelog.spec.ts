import { createTestApp } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'
import type { App } from 'vuepress'

import { linkIssues } from '../../src/client/utils/index.js'
import { resolveChangelog } from '../../src/node/resolveChangelog.js'
import type { MergedRawCommit } from '../../src/node/typings.js'

/**
 * The changelog resolution only renders the commit message inline, so a
 * pass-through markdown renderer is enough for these tests.
 */
const app = {
  markdown: { renderInline: (message: string): string => message },
} as unknown as App

const createCommit = (refs: string): MergedRawCommit => ({
  author: 'Alice',
  body: '',
  coAuthors: [],
  email: 'alice@example.com',
  filepaths: ['README.md'],
  hash: 'abcdef1234567890',
  message: 'feat: add a feature',
  refs,
  submodule: null,
  time: 1_600_000_000_000,
})

describe('resolve changelog', () => {
  it('should not expose a tag when the commit has no refs', () => {
    const [item] = resolveChangelog(app, [createCommit('')], {}, [])

    expect(item.tag).toBeUndefined()
  })

  it('should expose the tag when it is the only ref', () => {
    const [item] = resolveChangelog(
      app,
      [createCommit('(tag: v1.0.0)')],
      {},
      [],
    )

    expect(item.tag).toBe('v1.0.0')
  })

  it('should expose the tag when it is not the first ref', () => {
    // the real `%d` of a tagged HEAD is `(HEAD -> main, tag: v1.0.0)`
    const [item] = resolveChangelog(
      app,
      [createCommit('(HEAD -> main, tag: v1.0.0, origin/main)')],
      {},
      [],
    )

    expect(item.tag).toBe('v1.0.0')
  })

  it('should not expose a tag when the refs only hold branches', () => {
    const [item] = resolveChangelog(
      app,
      [createCommit('(HEAD -> main, origin/main)')],
      {},
      [],
    )

    expect(item.tag).toBeUndefined()
  })
})

describe('resolve changelog message', () => {
  it('should render the message before its issue references are linked', async () => {
    const testApp = await createTestApp()

    try {
      const [item] = resolveChangelog(
        testApp,
        [
          {
            ...createCommit(''),
            message: 'revert `#123` for Tom&#39;s report & notes, see #456',
          },
        ],
        {},
        [],
      )

      // the inline code and the text are rendered, and the character reference
      // of the source is resolved instead of being kept in the message
      expect(item.message).toContain('<code>#123</code>')
      expect(item.message).toContain("for Tom's report")
      expect(item.message).toContain('see #456')

      const linked = linkIssues(
        item.message,
        (issue) => `https://example.com/issues/${issue}`,
      )

      // the code span is kept verbatim and only the plain text is linked
      expect(linked).toContain('<code>#123</code>')
      expect(linked).toContain('https://example.com/issues/456')
      expect(linked).not.toContain('https://example.com/issues/123')
    } finally {
      testApp.cleanup()
    }
  })
})
