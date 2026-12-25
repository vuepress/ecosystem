import { describe, expect, it } from 'vitest'

import { expandTemplate } from '../src/node/utils/expandTemplate.js'

describe('@vuepress/plugin-llms > expandTemplate', () => {
  it('should replace every placeholder in a single pass', () => {
    expect(
      expandTemplate('{title}\n\n{description}', {
        title: 'Docs {toc}',
        description: 'Description',
        toc: '- [Guide](/guide.md)',
      }),
    ).toBe('Docs {toc}\n\nDescription')
  })

  it('should not expand placeholders inside the replaced values', () => {
    expect(
      expandTemplate('# {title}\n\n## Table of Contents\n\n{toc}', {
        title: 'Documentation',
        description: '{toc}',
        toc: '- [Guide](/guide.md)',
      }),
    ).toBe('# Documentation\n\n## Table of Contents\n\n- [Guide](/guide.md)')
  })

  it('should match placeholders case insensitively', () => {
    expect(expandTemplate('{TITLE} {Title}', { title: 'Docs' })).toBe(
      'Docs Docs',
    )
  })

  it('should remove empty placeholders together with their blank lines', () => {
    expect(
      expandTemplate('a\n\n{description}\n\nb', { description: undefined }),
    ).toBe('a\n\nb')
    expect(expandTemplate('{title}', { title: '' })).toBe('')
  })

  it('should support keys containing regular expression characters', () => {
    expect(expandTemplate('{a.b}', { 'a.b': 'value' })).toBe('value')
  })

  it('should keep unknown placeholders as is', () => {
    expect(expandTemplate('{unknown}', { title: 'Docs' })).toBe('{unknown}')
  })

  it('should replace values containing dollar signs literally', () => {
    expect(expandTemplate('{title}', { title: '$& $1' })).toBe('$& $1')
  })
})
