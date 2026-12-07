import { describe, expect, it } from 'vitest'

import {
  getRawContributors,
  resolveContributors,
} from '../../src/node/index.js'
import type { ContributorsOptions } from '../../src/node/options.js'
import type { MergedRawCommit } from '../../src/node/typings.js'

const GRAVATAR_URL_PATTERN =
  /^https:\/\/gravatar\.com\/avatar\/[a-f\d]{32}\?d=retro$/u

/** The canonical Gravatar example: the md5 of `myemailaddress@example.com` */
const GRAVATAR_URL =
  'https://gravatar.com/avatar/0bc83cb571cd1c50ba6f3e8a78ef1346?d=retro'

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
      email: 'alice@example.com',
      name: 'alice',
      username: 'alice',
    })
    expect(contributors[0].avatar).toMatch(GRAVATAR_URL_PATTERN)
    expect(contributors[0].url).toBeUndefined()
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

  it('should use the md5 of the email for gravatar', () => {
    const [contributor] = getRawContributors(
      [createCommit({ author: 'Alice', email: 'MyEmailAddress@example.com ' })],
      { avatar: true },
      'gitlab',
    )

    expect(contributor.avatar).toBe(GRAVATAR_URL)
  })

  it('should normalize the email used for gravatar', () => {
    const [normalized] = getRawContributors(
      [createCommit({ author: 'Alice', email: ' Alice@Example.com ' })],
      { avatar: true },
      'gitlab',
    )
    const [plain] = getRawContributors(
      [createCommit({ author: 'Alice', email: 'alice@example.com' })],
      { avatar: true },
      'gitlab',
    )

    expect(normalized.avatar).toBe(plain.avatar)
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
    expect(contributors).toHaveLength(2)
    expect(contributors.find((item) => item.name === 'carol')).toMatchObject({
      commits: 1,
      email: '2+carol@users.noreply.github.com',
      username: 'carol',
    })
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
    expect(contributors.find((item) => item.username === 'bob')).toMatchObject({
      avatar: 'https://example.com/bob.png',
      url: 'https://example.com/bob',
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

  it('should use the configured name when merging into another contributor', () => {
    const contributors = getRawContributors(
      [
        createCommit({
          author: 'Alice',
          email: 'alice@example.com',
          hash: 'bbbbbb',
          time: 2,
        }),
        createCommit({
          author: 'Alice',
          email: '123456+alice@users.noreply.github.com',
          hash: 'aaaaaa',
          time: 1,
        }),
      ],
      { avatar: false, info: [{ name: 'Alice Doe', username: 'alice' }] },
      'github',
    )

    expect(contributors).toHaveLength(1)
    expect(contributors[0]).toMatchObject({
      commits: 2,
      name: 'Alice Doe',
      username: 'alice',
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
            email: '  MyEmailAddress@example.com  ',
            username: 'alice',
          },
        ],
      } satisfies ContributorsOptions,
      ['alice'],
    )

    expect(contributors).toHaveLength(1)
    expect(contributors[0]).toMatchObject({
      commits: 0,
      email: '  MyEmailAddress@example.com  ',
      username: 'alice',
    })
    expect(contributors[0].avatar).toBe(GRAVATAR_URL)
    expect(contributors[0].url).toBeUndefined()
  })

  it('should fall back to the username when an extra contributor has no email', () => {
    const [withEmail] = resolveContributors(
      [],
      'gitlab',
      { avatar: true, info: [{ email: 'alice', username: 'alice' }] },
      ['alice'],
    )
    const [withoutEmail] = resolveContributors(
      [],
      'gitlab',
      { avatar: true, info: [{ email: '', username: 'alice' }] },
      ['alice'],
    )

    expect(withoutEmail.avatar).toBe(withEmail.avatar)
  })
})
