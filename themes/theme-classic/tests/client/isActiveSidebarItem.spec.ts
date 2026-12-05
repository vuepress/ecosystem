import { describe, expect, it } from 'vitest'
import type { RouteLocationNormalizedLoaded } from 'vuepress/client'

import type { SidebarItem, SidebarLinkItem } from '../../src/client/typings.js'
import { isActiveSidebarItem } from '../../src/client/utils/isActiveSidebarItem.js'

const createRoute = (path: string, hash = ''): RouteLocationNormalizedLoaded =>
  ({ path, hash }) as RouteLocationNormalizedLoaded

const linkItem = (
  link: string,
  extra: Partial<SidebarLinkItem> = {},
): SidebarLinkItem => ({ link, text: link, ...extra })

describe(isActiveSidebarItem, () => {
  it('should match the exact page of the link', () => {
    const item = linkItem('/guide/install.html')

    expect(isActiveSidebarItem(item, createRoute('/guide/install.html'))).toBe(
      true,
    )
    expect(isActiveSidebarItem(item, createRoute('/guide/'))).toBe(false)
  })

  it('should ignore the html extension of the link and the route', () => {
    const item = linkItem('/guide/install.html')

    expect(isActiveSidebarItem(item, createRoute('/guide/install'))).toBe(true)
    // a trailing slash is another page, the directory index
    expect(isActiveSidebarItem(item, createRoute('/guide/install/'))).toBe(
      false,
    )
  })

  it('should match the directory index with and without its file name', () => {
    const item = linkItem('/guide/')

    expect(isActiveSidebarItem(item, createRoute('/guide/'))).toBe(true)
    expect(isActiveSidebarItem(item, createRoute('/guide/index.html'))).toBe(
      true,
    )
  })

  it('should match the decoded path of the route', () => {
    const item = linkItem('/指南/install.html')

    expect(
      isActiveSidebarItem(
        item,
        createRoute('/%E6%8C%87%E5%8D%97/install.html'),
      ),
    ).toBe(true)
  })

  it('should match a hash only link by the hash of the route', () => {
    const item = linkItem('#options')

    expect(isActiveSidebarItem(item, createRoute('/guide/', '#options'))).toBe(
      true,
    )
    expect(isActiveSidebarItem(item, createRoute('/guide/', '#usage'))).toBe(
      false,
    )
  })

  it('should activate the children of a group', () => {
    const item = {
      children: [
        linkItem('/guide/install.html'),
        linkItem('/guide/usage.html'),
      ],
      text: 'Guide',
    } as SidebarItem

    expect(isActiveSidebarItem(item, createRoute('/guide/usage.html'))).toBe(
      true,
    )
    expect(isActiveSidebarItem(item, createRoute('/config.html'))).toBe(false)
  })

  it('should match the activeMatch of the link', () => {
    const item = linkItem('/guide/install.html', { activeMatch: '^/guide/' })

    expect(isActiveSidebarItem(item, createRoute('/guide/usage.html'))).toBe(
      true,
    )
    expect(isActiveSidebarItem(item, createRoute('/config.html'))).toBe(false)
  })

  it('should only activate the page of the link by default', () => {
    const item = linkItem('/guide/')

    expect(isActiveSidebarItem(item, createRoute('/guide/install.html'))).toBe(
      false,
    )
    expect(
      isActiveSidebarItem(
        linkItem('/guide/', { exact: false }),
        createRoute('/guide/install.html'),
      ),
    ).toBe(true)
  })

  it('should activate the sub pages when exact is disabled', () => {
    const item = linkItem('/guide/', { exact: false })

    expect(isActiveSidebarItem(item, createRoute('/guide/install.html'))).toBe(
      true,
    )
  })

  it('should not throw on a path with a malformed percent escape', () => {
    const item = linkItem('/guide/100%')

    expect(() =>
      isActiveSidebarItem(item, createRoute('/guide/100%')),
    ).not.toThrow()
    expect(isActiveSidebarItem(item, createRoute('/guide/100%'))).toBe(true)
  })
})
