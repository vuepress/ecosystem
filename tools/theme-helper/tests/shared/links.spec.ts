import { describe, expect, it } from 'vitest'

import {
  hasActiveLink,
  isActive,
  isLinkActive,
  normalize,
} from '../../src/shared/index.js'

describe(normalize, () => {
  it('should remove the hash, the query and the file extension', () => {
    expect(normalize('/guide/#anchor')).toBe('/guide/')
    expect(normalize('/guide/?foo=bar')).toBe('/guide/')
    expect(normalize('/guide/install.md')).toBe('/guide/install')
    expect(normalize('/guide/install.html')).toBe('/guide/install')
  })

  it('should normalize the index page to its directory', () => {
    expect(normalize('/guide/index.html')).toBe('/guide/')
    expect(normalize('/guide/README.md')).toBe('/guide/')
    expect(normalize('/guide/')).toBe('/guide/')
  })

  it('should keep a malformed percent escape as is', () => {
    expect(normalize('/100%/')).toBe('/100%/')
  })
})

describe(isLinkActive, () => {
  it('should match the page of the link', () => {
    expect(isLinkActive('guide/install.html', '', '/guide/install.html')).toBe(
      true,
    )
    expect(isLinkActive('config/index.html', '', '/guide/install.html')).toBe(
      false,
    )
  })

  it('should be active on the pages under the link by default', () => {
    expect(isLinkActive('guide/install.html', '', '/guide/')).toBe(true)
  })

  it('should be active on the exact page of the link with `exact`', () => {
    expect(
      isLinkActive('guide/install.html', '', '/guide/install.html', {
        exact: true,
      }),
    ).toBe(true)
    expect(
      isLinkActive('guide/install.html', '', '/guide/', { exact: true }),
    ).toBe(false)
  })

  it('should test the path with `activeMatch`', () => {
    expect(
      isLinkActive('guide/install.html', '', '/guide/', {
        activeMatch: '^/guide/',
      }),
    ).toBe(true)
    expect(
      isLinkActive('config/index.html', '', '/guide/', {
        activeMatch: '^/guide/',
      }),
    ).toBe(false)
  })

  it('should prefer `activeMatch` over `exact`', () => {
    expect(
      isLinkActive('guide/install.html', '', '/guide/install.html', {
        activeMatch: '^/guide/',
        exact: true,
      }),
    ).toBe(true)
  })

  it('should not match the root link by prefix', () => {
    expect(isLinkActive('guide/install.html', '', '/')).toBe(false)
  })

  it('should match the link only on a path segment boundary', () => {
    // the sub pages of `/guide` are active, but `/guidebook` is not
    expect(isLinkActive('guide/install.html', '', '/guide')).toBe(true)
    expect(isLinkActive('guidebook/install.html', '', '/guide')).toBe(false)
    expect(isLinkActive('guide/foobar.html', '', '/guide/foo.html')).toBe(false)
  })

  it('should match the same route of the link regardless of the extension', () => {
    // the current path may be resolved without an extension, while the link
    // may keep one, and both describe the same route
    expect(isLinkActive('guide/install', '', '/guide/install')).toBe(true)
    expect(isLinkActive('guide/install.md', '', '/guide/install')).toBe(true)
    expect(isLinkActive('guide/install.html', '', '/guide/install')).toBe(true)

    // a longer path segment is still not the same route
    expect(isLinkActive('guide/installation', '', '/guide/install')).toBe(false)
  })

  it('should accept unnormalized page paths on both sides', () => {
    // the current path may keep the extension, the index file name, the query
    // or the hash, or omit the leading slash and the extension
    const currentPaths = [
      'guide/install',
      'guide/install.md',
      '/guide/install.md',
      'guide/install/index.html',
      'guide/install/README.md',
      '/guide/install/?tab=1#usage',
    ]

    for (const currentPath of currentPaths) {
      expect(isLinkActive(currentPath, '', '/guide/install/')).toBe(true)
      expect(isLinkActive(currentPath, '', '/guide/install')).toBe(true)
    }

    // the link accepts the same unnormalized forms, including a relative link
    // without the leading slash
    const links = [
      '/guide/install/README.md',
      'guide/install/index.html',
      'guide/install.md',
      '/guide/install.html?tab=1#usage',
    ]

    for (const link of links)
      expect(isLinkActive('/guide/install/', '', link)).toBe(true)
  })

  it('should never match an empty link', () => {
    expect(isLinkActive('guide/install.html', '', '')).toBe(false)
  })

  it('should match hash links', () => {
    expect(isLinkActive('guide/install.html', '#usage', '#usage')).toBe(true)
    expect(isLinkActive('guide/install.html', '#usage', '#install')).toBe(false)
  })

  it('should treat an invalid `activeMatch` as inactive', () => {
    expect(
      isLinkActive('guide/install.html', '', '/guide/', {
        activeMatch: '^/guide/[',
      }),
    ).toBe(false)
  })
})

describe(isActive, () => {
  it('should test the path with a regular expression', () => {
    expect(isActive('guide/install.html', '', '^/guide/', true)).toBe(true)
    expect(isActive('config/index.html', '', '^/guide/', true)).toBe(false)
  })

  it('should check the hash of the link', () => {
    expect(
      isActive('guide/install.html', '#usage', '/guide/install.html#usage'),
    ).toBe(true)
    expect(
      isActive('guide/install.html', '#other', '/guide/install.html#usage'),
    ).toBe(false)
  })

  it('should be inactive on a sub page of an exact link', () => {
    const items = [{ text: 'Guide', link: '/guide/' }]

    expect(hasActiveLink('/guide/install.html', '', items)).toBe(false)
    expect(
      hasActiveLink('/guide/install.html', '', [
        { text: 'Guide', link: '/guide/', exact: false },
      ]),
    ).toBe(true)
  })

  it('should skip the hash check', () => {
    expect(
      isActive(
        'guide/install.html',
        '#other',
        '/guide/install.html#usage',
        false,
        true,
      ),
    ).toBe(true)
  })
})

describe(hasActiveLink, () => {
  it('should check the items with the `items` children key', () => {
    const items = [
      { text: 'Guide', link: '/guide/install.html' },
      {
        text: 'Config',
        items: [{ text: 'Reference', link: '/config/reference' }],
      },
    ]

    expect(hasActiveLink('/guide/install.html', '', items)).toBe(true)
    expect(hasActiveLink('/config/reference.html', '', items)).toBe(true)
    expect(hasActiveLink('/other.html', '', items)).toBe(false)
  })

  it('should check the items with the `children` children key', () => {
    const items = [
      {
        text: 'Guide',
        children: [{ text: 'Install', link: '/guide/install' }],
      },
    ]

    expect(hasActiveLink('/guide/install.html', '', items)).toBe(true)
    expect(hasActiveLink('/guide/', '', items)).toBe(false)
  })

  it('should be inactive on a sub page of an exact link', () => {
    const items = [{ text: 'Guide', link: '/guide/' }]

    expect(hasActiveLink('/guide/install.html', '', items)).toBe(false)
    expect(
      hasActiveLink('/guide/install.html', '', [
        { text: 'Guide', link: '/guide/', exact: false },
      ]),
    ).toBe(true)
  })

  it('should skip the hash check', () => {
    const items = [{ text: 'Usage', link: '/guide/install.html#usage' }]

    expect(hasActiveLink('/guide/install.html', '#other', items)).toBe(false)
    expect(hasActiveLink('/guide/install.html', '#other', items, true)).toBe(
      true,
    )
  })
})
