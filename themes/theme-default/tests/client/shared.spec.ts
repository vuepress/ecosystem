import { renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'

import {
  isActive,
  isLinkActive,
  normalize,
} from '../../src/client/theme-default/shared.js'
import { createClientConfigs } from './utils.js'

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

  it('should never match an empty link', () => {
    expect(isLinkActive('guide/install.html', '', '')).toBe(false)
  })

  it('should compare the hash for a hash link', () => {
    expect(isLinkActive('guide/install.html', '#api', '#api')).toBe(true)
    expect(isLinkActive('guide/install.html', '#other', '#api')).toBe(false)
  })
})

describe(normalize, () => {
  it('should normalize an index page to the directory path', () => {
    expect(normalize('/')).toBe('/')

    expect(normalize('/index.md')).toBe('/')
    expect(normalize('/index.html')).toBe('/')
    expect(normalize('/index')).toBe('/')

    expect(normalize('/guide/index.md')).toBe('/guide/')
    expect(normalize('/guide/index.html')).toBe('/guide/')
    expect(normalize('/guide/index')).toBe('/guide/')
  })

  it('should normalize a README page like an index page', () => {
    expect(normalize('/README.md')).toBe('/')
    expect(normalize('/README.html')).toBe('/')
    expect(normalize('/README')).toBe('/')

    expect(normalize('/guide/README.md')).toBe('/guide/')
    expect(normalize('/guide/README.html')).toBe('/guide/')
    expect(normalize('/guide/README')).toBe('/guide/')
  })

  it('should normalize README pages case-insensitively', () => {
    expect(normalize('/readme.md')).toBe('/')
    expect(normalize('/Readme.md')).toBe('/')
    expect(normalize('/README.MD')).toBe('/')

    expect(normalize('/guide/readme.md')).toBe('/guide/')
    expect(normalize('/guide/Readme.md')).toBe('/guide/')
    expect(normalize('/guide/Readme')).toBe('/guide/')
  })

  it('should keep the directory path of a trailing slash', () => {
    expect(normalize('/guide/')).toBe('/guide/')
    expect(normalize('/guide/#install')).toBe('/guide/')
  })

  it('should keep the path of ordinary pages', () => {
    expect(normalize('/guide/install.md')).toBe('/guide/install')
    expect(normalize('/guide/install.html')).toBe('/guide/install')
    expect(normalize('/guide/install')).toBe('/guide/install')

    // `index` and `README` only match a whole path segment
    expect(normalize('/guide/myindex.md')).toBe('/guide/myindex')
    expect(normalize('/guide/readmes.md')).toBe('/guide/readmes')
  })

  it('should strip the hash and the query', () => {
    expect(normalize('/guide/README.md#install')).toBe('/guide/')
    expect(normalize('/guide/README.html?foo=1#bar')).toBe('/guide/')
    expect(normalize('/guide/install.html#api')).toBe('/guide/install')
    expect(normalize('/guide/install.html?foo=1')).toBe('/guide/install')
  })

  it('should decode the encoded path', () => {
    expect(normalize('/guide/%E4%B8%AD%E6%96%87.md')).toBe('/guide/中文')
    expect(normalize('/guide/%E4%B8%AD%E6%96%87/README.md')).toBe(
      '/guide/中文/',
    )
  })
})

describe('theme consumers on README pages', () => {
  it('should match the sidebar link of the directory from a README page', () => {
    // `useSidebarControl` compares the file path of the page with the link
    expect(isActive('guide/README.md', '', '/guide/')).toBe(true)
    // a sidebar link is exact by default
    expect(
      isLinkActive('guide/README.md', '', '/guide/', { exact: true }),
    ).toBe(true)
    expect(
      isLinkActive('guide/README.md', '', '/guide/install.html', {
        exact: true,
      }),
    ).toBe(false)
  })

  it('should match the root link from the site README page', () => {
    expect(isActive('README.md', '', '/')).toBe(true)
    expect(isLinkActive('README.md', '', '/', { exact: true })).toBe(true)
  })

  it('should render the README page as the current sidebar item and pager', async () => {
    const html = await renderVuePress({
      clientConfigs: await createClientConfigs(),
      content: '<h1 id="guide">Guide</h1>',
      page: {
        path: '/guide/',
        title: 'Guide',
        data: { filePathRelative: 'guide/README.md' },
      },
      site: { title: 'My Site' },
      themeData: {
        sidebar: {
          '/guide/': [
            { text: 'Install', link: '/guide/install.html' },
            { text: 'Guide', link: '/guide/' },
            { text: 'Config', link: '/guide/config.html' },
          ],
        },
      },
    })

    // `useSidebarControl` highlights the item and marks it as the current page
    expect(html).toMatch(/class="vp-sidebar-item[^"]*\bis-active\b[^"]*"/u)
    expect(html).toMatch(/<a[^>]*href="\/guide\/"[^>]*aria-current="page"/u)

    // `usePrevNext` finds the README page in the flat list of the sidebar links
    expect(html).toMatch(
      /<a[^>]*pager-link prev[^>]*href="\/guide\/install\.html"/u,
    )
    expect(html).toMatch(
      /<a[^>]*pager-link next[^>]*href="\/guide\/config\.html"/u,
    )
  })
})
