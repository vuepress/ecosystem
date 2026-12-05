// @vitest-environment happy-dom
import { describe, expect, it } from 'vitest'

import { getActiveSidebarItem } from '../../src/client/utils/getActiveSidebarItem.js'

interface SidebarItemOptions {
  href?: string
  className?: string
  inSidebar?: boolean
}

/**
 * Create a DOM that contains a sidebar and the given links
 *
 * @param items - The links to add / 要添加的链接
 * @returns The sidebar element / 侧边栏元素
 */
const createSidebar = (items: SidebarItemOptions[]): Element => {
  document.body.innerHTML =
    '<div class="vp-sidebar"></div><div class="outside"></div>'

  const sidebar = document.querySelector('.vp-sidebar')!
  const outside = document.querySelector('.outside')!

  for (const {
    href,
    className = 'vp-sidebar-item auto-link',
    inSidebar = true,
  } of items) {
    const link = document.createElement('a')

    link.className = className
    if (href !== undefined) link.setAttribute('href', href)
    link.textContent = 'link'

    ;(inSidebar ? sidebar : outside).append(link)
  }

  return sidebar
}

describe(getActiveSidebarItem, () => {
  it('should find the sidebar item with the exact href', () => {
    const sidebar = createSidebar([
      { href: '/guide/' },
      { href: '/guide/#heading' },
    ])

    expect(getActiveSidebarItem(sidebar, '/guide/#heading')).toBe(
      sidebar.querySelectorAll('a')[1],
    )
  })

  it('should match the href that includes the site base', () => {
    const sidebar = createSidebar([
      { href: '/base/guide/#heading' },
      { href: '/guide/#heading' },
    ])

    expect(getActiveSidebarItem(sidebar, '/base/guide/#heading')).toBe(
      sidebar.querySelectorAll('a')[0],
    )
  })

  it('should match the href with characters that are special in CSS', () => {
    const sidebar = createSidebar([
      { href: '/guide/#a"b' },
      { href: String.raw`/guide/#a\b` },
      { href: '/guide/100%25/' },
    ])

    expect(getActiveSidebarItem(sidebar, '/guide/#a"b')).toBe(
      sidebar.querySelectorAll('a')[0],
    )
    expect(getActiveSidebarItem(sidebar, String.raw`/guide/#a\b`)).toBe(
      sidebar.querySelectorAll('a')[1],
    )
    expect(getActiveSidebarItem(sidebar, '/guide/100%25/')).toBe(
      sidebar.querySelectorAll('a')[2],
    )
  })

  it('should return null when no item points to the href', () => {
    const sidebar = createSidebar([{ href: '/guide/' }])

    expect(getActiveSidebarItem(sidebar, '/guide/#missing')).toBeNull()
  })

  it('should ignore the links outside of the sidebar', () => {
    const sidebar = createSidebar([
      { href: '/guide/', inSidebar: false },
      { href: '/other/' },
    ])
    const outsideLink = document.querySelector('.outside a')

    expect(getActiveSidebarItem(sidebar, '/guide/')).not.toBe(outsideLink)
    expect(getActiveSidebarItem(sidebar, '/guide/')).toBeNull()
  })

  it('should ignore the links without href and the non-link items', () => {
    const sidebar = createSidebar([
      {},
      { href: '/guide/', className: 'vp-sidebar-item' },
      { href: '/guide/', className: 'auto-link' },
      { href: '/guide/' },
    ])
    const links = sidebar.querySelectorAll('a')

    expect(getActiveSidebarItem(sidebar, '/guide/')).toBe(links[3])
  })
})
