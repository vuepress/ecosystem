import { describe, expect, it } from 'vitest'

import {
  getRawContributors,
  resolveContributors,
} from '../../src/node/index.js'
import type { ContributorsOptions } from '../../src/node/options.js'
import type { MergedRawCommit } from '../../src/node/typings.js'

const GRAVATAR_ALICE =
  'https://gravatar.com/avatar/ff8d9819fc0e12bf0d24892e45987e249a28dce836a85cad60e28eaaa8c6d976?d=retro'

const createCommit = (
  overrides: Partial<MergedRawCommit> = {},
): MergedRawCommit => ({
  author: 'Alice',
  body: '',
  coAuthors: [],
  email: 'alice@example.com',
  filepaths: ['README.md'],
  hash: 'abcdef',
  message: 'chore: update',
  refs: '',
  submodule: null,
  time: 0,
  ...overrides,
})

describe('raw contributors', () => {
  it('should not link an info username to github on a non-github provider', () => {
    const contributors = getRawContributors(
      [createCommit({ author: 'Alice', email: 'alice@example.com' })],
      {
        avatar: true,
        info: [{ email: 'alice@example.com', username: 'alice' }],
      },
      'gitlab',
    )

    expect(contributors).toHaveLength(1)
    expect(contributors[0]).toMatchObject({
      avatar: GRAVATAR_ALICE,
      email: 'alice@example.com',
      name: 'alice',
      username: 'alice',
    })
    expect(contributors[0].url).toBeUndefined()
    expect(contributors[0].avatar).not.toContain(
      'avatars.githubusercontent.com',
    )
  })

  it('should link an info username to github on github', () => {
    const contributors = getRawContributors(
      [createCommit({ author: 'Alice', email: 'alice@example.com' })],
      {
        avatar: true,
        info: [{ email: 'alice@example.com', username: 'alice' }],
      },
      'github',
    )

    expect(contributors[0]).toMatchObject({
      avatar: 'https://avatars.githubusercontent.com/alice?v=4',
      url: 'https://github.com/alice',
    })
  })

  it('should prefer a custom avatar pattern over gravatar on a non-github provider', () => {
    const contributors = getRawContributors(
      [createCommit({ author: 'Alice', email: 'alice@example.com' })],
      {
        avatar: true,
        avatarPattern: 'https://example.com/avatar/:username',
        info: [{ email: 'alice@example.com', username: 'alice' }],
      },
      'gitlab',
    )

    expect(contributors[0].avatar).toBe('https://example.com/avatar/alice')
  })

  it('should normalize the email used for gravatar', () => {
    const contributors = getRawContributors(
      [createCommit({ author: 'Alice', email: ' Alice@Example.com ' })],
      { avatar: true },
      'gitlab',
    )

    expect(contributors[0].avatar).toBe(GRAVATAR_ALICE)
  })

  it('should merge a noreply contributor into the later contributor with the same name', () => {
    // the commits are reversed, so the noreply commit is resolved first
    const noreplyCommit = createCommit({
      author: 'Bob',
      email: '123456+bob@users.noreply.github.com',
      hash: 'aaaaaa',
      time: 1,
    })
    const emailCommit = createCommit({
      author: 'Bob',
      email: 'bob@example.com',
      hash: 'bbbbbb',
      time: 2,
    })
    const options = {
      avatar: false,
      info: [{ name: 'Bob', username: 'bob' }],
    }

    const noreplyFirst = getRawContributors(
      [emailCommit, noreplyCommit],
      options,
      'gitlab',
    )

    expect(noreplyFirst).toHaveLength(1)
    expect(noreplyFirst[0]).toMatchObject({
      commits: 2,
      email: 'bob@example.com',
      name: 'Bob',
    })

    const emailFirst = getRawContributors(
      [noreplyCommit, emailCommit],
      options,
      'gitlab',
    )

    expect(emailFirst).toHaveLength(1)
    expect(emailFirst[0]).toMatchObject({
      commits: 2,
      email: 'bob@example.com',
      name: 'Bob',
    })
  })
})

describe('extra contributors', () => {
  it('should hash the email of an extra contributor for gravatar', () => {
    const contributors = resolveContributors(
      [],
      'gitlab',
      {
        avatar: true,
        info: [
          {
            email: '  Alice@Example.com  ',
            username: 'alice',
          },
        ],
      } satisfies ContributorsOptions,
      ['alice'],
    )

    expect(contributors).toHaveLength(1)
    expect(contributors[0]).toMatchObject({
      avatar: GRAVATAR_ALICE,
      commits: 0,
      email: '  Alice@Example.com  ',
      username: 'alice',
    })
    expect(contributors[0].url).toBeUndefined()
  })
})
