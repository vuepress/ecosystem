import { describe, expect, it, vi } from 'vitest'
import type { PageData, PageHeader } from 'vuepress/client'

import { resolveMultiSidebarItems } from '../../src/client/composables/useSidebarItems.js'
import type { SidebarObjectOptions } from '../../src/shared/index.js'

const createPage = (path: string): PageData =>
  ({ path, title: 'Page' }) as PageData

const headers: PageHeader[] = []

describe(resolveMultiSidebarItems, () => {
  it('should match the decoded path of the route', () => {
    const sidebar: SidebarObjectOptions = {
      '/指南/': [{ link: '/指南/', text: '指南' }],
    }

    const items = resolveMultiSidebarItems(
      sidebar,
      createPage('/%E6%8C%87%E5%8D%97/'),
      headers,
      '/%E6%8C%87%E5%8D%97/',
    )

    expect(items).toHaveLength(1)
    expect(items[0]).toMatchObject({ link: '/指南/' })
  })

  it('should match the sidebar config of a path with a malformed percent escape', () => {
    const sidebar: SidebarObjectOptions = {
      '/guide/': [{ link: '/guide/100%/', text: '100%' }],
    }

    const items = resolveMultiSidebarItems(
      sidebar,
      createPage('/guide/100%/'),
      headers,
      '/guide/100%/',
    )

    expect(items).toHaveLength(1)
    expect(items[0]).toMatchObject({ link: '/guide/100%/' })
  })

  it('should match the sidebar config of a key without a leading slash', () => {
    const sidebar: SidebarObjectOptions = {
      'guide/': ['foo.md'],
    }

    const items = resolveMultiSidebarItems(
      sidebar,
      createPage('/guide/foo.html'),
      headers,
      '/guide/foo.html',
    )

    expect(items).toHaveLength(1)
    expect(items[0]).toMatchObject({ link: '/guide/foo.html' })
  })

  it('should keep the raw path when no sidebar config matches', () => {
    const consoleWarn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    const items = resolveMultiSidebarItems(
      { '/guide/': [] },
      createPage('/other/100%/'),
      headers,
      '/other/100%/',
    )

    expect(items).toStrictEqual([])
    expect(consoleWarn).toHaveBeenCalledWith(
      '/other/100%/ is missing sidebar config.',
    )

    consoleWarn.mockRestore()
  })
})
