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

const NOREPLY_EMAILS = [
  'alice@users.noreply.github.com',
  '123456+alice@users.noreply.github.com',
]

const createNoreplyScenario = (
  email: string,
): { emailCommit: MergedRawCommit; noreplyCommit: MergedRawCommit } => ({
  emailCommit: createCommit({
    author: 'Alice Smith',
    email: 'alice@example.com',
    hash: 'bbbbbb',
    time: 2,
  }),
  noreplyCommit: createCommit({
    author: 'Alice Smith',
    email,
    hash: 'aaaaaa',
    time: 1,
  }),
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

  it.each(NOREPLY_EMAILS)(
    'should merge a %s commit when it is the oldest commit',
    (email) => {
      const { emailCommit, noreplyCommit } = createNoreplyScenario(email)
      const contributors = getRawContributors(
        [emailCommit, noreplyCommit],
        { avatar: true },
        'github',
      )

      expect(contributors).toHaveLength(1)
      expect(contributors[0]).toMatchObject({
        avatar: 'https://avatars.githubusercontent.com/alice?v=4',
        commits: 2,
        email: 'alice@example.com',
        name: 'Alice Smith',
        url: 'https://github.com/alice',
        username: 'alice',
      })
    },
  )

  it.each(NOREPLY_EMAILS)(
    'should merge a %s commit when it is the newest commit',
    (email) => {
      const { emailCommit, noreplyCommit } = createNoreplyScenario(email)
      const contributors = getRawContributors(
        [noreplyCommit, emailCommit],
        { avatar: true },
        'github',
      )

      expect(contributors).toHaveLength(1)
      expect(contributors[0]).toMatchObject({
        avatar: 'https://avatars.githubusercontent.com/alice?v=4',
        commits: 2,
        email: 'alice@example.com',
        name: 'Alice Smith',
        url: 'https://github.com/alice',
        username: 'alice',
      })
    },
  )

  it('should keep every commit when merging noreply contributors', () => {
    const contributors = getRawContributors(
      [
        createCommit({
          author: 'alice',
          email: '2+carol@users.noreply.github.com',
          hash: 'cccccc',
          time: 3,
        }),
        createCommit({
          author: 'bob',
          email: 'bob@example.com',
          hash: 'bbbbbb',
          time: 2,
        }),
        createCommit({
          author: 'bob',
          email: '1+alice@users.noreply.github.com',
          hash: 'aaaaaa',
          time: 1,
        }),
      ],
      { avatar: false },
      'github',
    )

    expect(contributors.reduce((total, item) => total + item.commits, 0)).toBe(
      3,
    )
  })

  it('should not merge contributors with different trusted usernames', () => {
    const contributors = getRawContributors(
      [
        createCommit({
          author: 'alice',
          email: '2+bob@users.noreply.github.com',
          hash: 'bbbbbb',
          time: 2,
        }),
        createCommit({
          author: 'alice',
          email: '1+alice@users.noreply.github.com',
          hash: 'aaaaaa',
          time: 1,
        }),
      ],
      {
        avatar: true,
        info: [
          {
            avatar: 'https://example.com/bob.png',
            name: 'Bob',
            url: 'https://example.com/bob',
            username: 'bob',
          },
        ],
      },
      'github',
    )

    expect(contributors).toHaveLength(2)
    expect(
      contributors.find((item) => item.username === 'alice'),
    ).toMatchObject({
      avatar: 'https://avatars.githubusercontent.com/alice?v=4',
      url: 'https://github.com/alice',
    })
  })

  it('should merge a noreply contributor after the author name changes', () => {
    const contributors = getRawContributors(
      [
        createCommit({
          author: 'Robert',
          email: 'robert@example.com',
          hash: 'cccccc',
          time: 3,
        }),
        createCommit({
          author: 'Robert',
          email: '2+bob@users.noreply.github.com',
          hash: 'bbbbbb',
          time: 2,
        }),
        createCommit({
          author: 'Bob',
          email: '1+bob@users.noreply.github.com',
          hash: 'aaaaaa',
          time: 1,
        }),
      ],
      { avatar: false },
      'github',
    )

    expect(contributors).toHaveLength(1)
    expect(contributors[0]).toMatchObject({
      commits: 3,
      email: 'robert@example.com',
      username: 'bob',
    })
  })

  it('should keep the noreply identity when merging into a contributor', () => {
    const contributors = getRawContributors(
      [
        createCommit({
          author: 'Bob Smith',
          email: 'bob@example.com',
          hash: 'bbbbbb',
          time: 2,
        }),
        createCommit({
          author: 'Bob Smith',
          email: '123456+bob@users.noreply.github.com',
          hash: 'aaaaaa',
          time: 1,
        }),
      ],
      {
        avatar: true,
        info: [
          {
            avatar: 'https://example.com/bob.png',
            name: 'Bob Smith',
            url: 'https://example.com/bob',
            username: 'bob',
          },
        ],
      },
      'github',
    )

    expect(contributors).toHaveLength(1)
    expect(contributors[0]).toMatchObject({
      avatar: 'https://example.com/bob.png',
      commits: 2,
      email: 'bob@example.com',
      name: 'Bob Smith',
      url: 'https://example.com/bob',
      username: 'bob',
    })
  })

  it('should prefer the noreply username over a username inferred from the author name', () => {
    const contributors = getRawContributors(
      [
        createCommit({
          author: 'Bob',
          email: 'bob@example.com',
          hash: 'bbbbbb',
          time: 2,
        }),
        createCommit({
          author: 'Bob',
          email: '123456+robert@users.noreply.github.com',
          hash: 'aaaaaa',
          time: 1,
        }),
      ],
      { avatar: true, info: [{ name: 'Bob', username: 'robert' }] },
      'github',
    )

    expect(contributors).toHaveLength(1)
    expect(contributors[0]).toMatchObject({
      avatar: 'https://avatars.githubusercontent.com/robert?v=4',
      commits: 2,
      email: 'bob@example.com',
      name: 'Bob',
      url: 'https://github.com/robert',
      username: 'robert',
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
