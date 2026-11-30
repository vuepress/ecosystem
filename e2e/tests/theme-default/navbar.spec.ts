import { expect, test } from '@playwright/test'

import { BASE } from '../../utils/env.js'

test.describe('default theme navbar', () => {
  test('renders the configured links and group', async ({ page }) => {
    await page.goto('')

    const menu = page.locator('.vp-navbar-menu')
    await expect(menu).toBeVisible()

    const links = menu.locator('.vp-navbar-menu-link')

    await expect(links).toHaveCount(2)
    await expect(links.nth(0)).toHaveText('Home')
    await expect(links.nth(1)).toHaveText('Guide')

    await expect(menu.locator('.vp-navbar-menu-group button')).toContainText(
      'Resources',
    )
  })

  test('opens the group menu', async ({ page }) => {
    await page.goto('')

    const trigger = page.locator('.vp-navbar-menu-group > button')
    const panel = page.locator('.vp-navbar-menu-group .vp-menu')

    await expect(trigger).toHaveAttribute('aria-expanded', 'false')
    await expect(panel).toBeHidden()

    await trigger.click()

    await expect(trigger).toHaveAttribute('aria-expanded', 'true')
    await expect(panel).toBeVisible()

    const links = panel.locator('.vp-menu-link a')

    await expect(links).toHaveCount(2)
    await expect(links.nth(0)).toHaveText('Code Blocks')
    await expect(links.nth(1)).toHaveText('Nested Page')

    // the group of the dropdown keeps its own title
    await expect(panel.locator('.vp-menu-group .title')).toHaveText('More')
  })

  test('navigates through the group menu', async ({ page }) => {
    await page.goto('')

    await page.locator('.vp-navbar-menu-group > button').click()
    await page
      .locator('.vp-menu')
      .getByRole('link', { name: 'Nested Page' })
      .click()

    await expect(page.locator('.vp-doc h1')).toHaveText('Nested Page')

    expect(new URL(page.url()).pathname).toBe(
      `${BASE}guide/advanced/nested.html`,
    )
  })

  test('marks the current page in the menu and the group', async ({ page }) => {
    await page.goto('guide/code.html')

    const menu = page.locator('.vp-navbar-menu')

    // the navbar link of the section stays active
    await expect(menu.getByRole('link', { name: 'Guide' })).toHaveClass(
      /\bactive\b/u,
    )
    await expect(menu.getByRole('link', { name: 'Home' })).not.toHaveClass(
      /\bactive\b/u,
    )

    // the group is marked active while one of its items is current
    await expect(page.locator('.vp-navbar-menu-group')).toHaveClass(
      /\bactive\b/u,
    )

    await page.locator('.vp-navbar-menu-group > button').click()

    const currentLink = page.locator('.vp-menu').getByRole('link', {
      name: 'Code Blocks',
    })

    await expect(currentLink).toHaveAttribute('aria-current', 'page')
    await expect(currentLink).toHaveClass(/\bactive\b/u)
  })
})
