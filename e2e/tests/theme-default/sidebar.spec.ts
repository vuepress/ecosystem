import { expect, test } from '@playwright/test'

import { BASE } from '../../utils/env.js'

test.describe('default theme sidebar', () => {
  test('renders the nested groups', async ({ page }) => {
    await page.goto('guide/code.html')

    const sidebar = page.locator('.vp-sidebar')
    await expect(sidebar).toBeVisible()

    await expect(sidebar.locator('.vp-sidebar-item.level-0')).toHaveCount(1)
    await expect(sidebar.locator('.vp-sidebar-item.level-1')).toHaveCount(3)
    // the nested item is rendered inside the collapsible group
    await expect(
      sidebar
        .locator('.vp-sidebar-item.level-1')
        .filter({ has: page.locator('button.caret') })
        .locator('.vp-sidebar-item.level-2'),
    ).toHaveCount(1)
  })

  test('marks the active item', async ({ page }) => {
    await page.goto('guide/code.html')

    const sidebar = page.locator('.vp-sidebar')
    const current = sidebar.locator('a.link[aria-current="page"]')

    await expect(current).toHaveCount(1)
    await expect(current).toHaveText('Code Blocks')

    // the ancestors of the active item are marked as containing it
    await expect(sidebar.locator('.vp-sidebar-item.level-0')).toHaveClass(
      /\bhas-active\b/u,
    )

    await expect(
      sidebar.locator('a.link').filter({ hasText: 'Getting Started' }),
    ).not.toHaveAttribute('aria-current', 'page')
  })

  test('navigates between the sidebar links', async ({ page }) => {
    await page.goto('guide/code.html')

    await page
      .locator('.vp-sidebar a.link')
      .filter({ hasText: 'Getting Started' })
      .click()

    await expect(page.locator('.vp-doc h1')).toHaveText('Getting Started')
    await expect(
      page.locator('.vp-sidebar a.link[aria-current="page"]'),
    ).toHaveText('Getting Started')

    expect(new URL(page.url()).pathname).toBe(
      `${BASE}guide/getting-started.html`,
    )
  })

  test('expands and collapses the collapsible group', async ({ page }) => {
    await page.goto('guide/code.html')

    const advanced = page
      .locator('.vp-sidebar .vp-sidebar-item.level-1')
      .filter({ has: page.locator('button.caret') })
    const caret = advanced.locator('button.caret').first()
    const nested = advanced.locator('.vp-sidebar-item.level-2')

    await expect(caret).toHaveAttribute('aria-expanded', 'false')
    await expect(advanced).toHaveClass(/\bcollapsed\b/u)
    await expect(nested).toBeHidden()

    await caret.click()

    await expect(caret).toHaveAttribute('aria-expanded', 'true')
    await expect(advanced).not.toHaveClass(/\bcollapsed\b/u)
    await expect(nested).toBeVisible()

    await caret.click()

    await expect(caret).toHaveAttribute('aria-expanded', 'false')
    await expect(nested).toBeHidden()
  })

  test('renders the README directory page', async ({ page }) => {
    await page.goto('guide/')

    await expect(page.locator('.vp-doc h1')).toHaveText('Guide')

    const guideLink = page
      .locator('.vp-sidebar a.link')
      .filter({ hasText: 'Guide' })
      .first()

    await expect(guideLink).toHaveAttribute('href', `${BASE}guide/`)

    await guideLink.click()

    await expect(page.locator('.vp-doc h1')).toHaveText('Guide')
    expect(new URL(page.url()).pathname).toBe(`${BASE}guide/`)
  })

  test('is not rendered with items on the home page', async ({ page }) => {
    await page.goto('')

    await expect(page.locator('.vp-sidebar .vp-sidebar-item')).toHaveCount(0)
  })
})
