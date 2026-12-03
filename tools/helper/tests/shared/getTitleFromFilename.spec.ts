import { describe, expect, it } from 'vitest'

import { getTitleFromFilename } from '../../src/shared/getTitleFromFilename.js'

describe(getTitleFromFilename, () => {
  it('should split the separators and capitalize the words', () => {
    expect(getTitleFromFilename('getting-started')).toBe('Getting Started')
    expect(getTitleFromFilename('a_nice_tool')).toBe('A Nice Tool')
    expect(getTitleFromFilename('index')).toBe('Index')
  })

  it('should split the camel case words', () => {
    expect(getTitleFromFilename('how-to-use-VuePress')).toBe(
      'How to Use Vue Press',
    )
    expect(getTitleFromFilename('getTitleFromFilename')).toBe(
      'Get Title From Filename',
    )
  })

  it('should keep the prepositions lower case except the first word', () => {
    expect(getTitleFromFilename('rules-of-the-game')).toBe('Rules of the Game')
    expect(getTitleFromFilename('the-rules')).toBe('The Rules')
  })
})
