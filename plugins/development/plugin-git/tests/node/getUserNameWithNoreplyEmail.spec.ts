import { describe, expect, it } from 'vitest'

import { getUserNameWithNoreplyEmail } from '../../src/node/index.js'

describe('noreply username', () => {
  it('should extract the username from a prefixed noreply email', () => {
    expect(
      getUserNameWithNoreplyEmail('123456+alice@users.noreply.github.com'),
    ).toBe('alice')
  })

  it('should extract the username from a noreply email without a prefix', () => {
    expect(getUserNameWithNoreplyEmail('alice@users.noreply.github.com')).toBe(
      'alice',
    )
  })

  it('should return null for a noreply email without a username', () => {
    expect(getUserNameWithNoreplyEmail('@users.noreply.github.com')).toBeNull()
  })

  it('should return null for a numeric account id', () => {
    expect(
      getUserNameWithNoreplyEmail('123456@users.noreply.github.com'),
    ).toBeNull()
  })

  it('should return null for a regular email', () => {
    expect(getUserNameWithNoreplyEmail('alice@example.com')).toBeNull()
  })
})
