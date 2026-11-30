import { expect, test } from '@playwright/test'

import { BASE } from '../../utils/env.js'

test.describe('default theme home page', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('')
  })

  test('renders the hero', async ({ page }) => {
    const hero = page.locator('.vp-hero')
    const heading = hero.locator('.heading')

    await expect(heading.locator('.name')).toHaveText(
      'VuePress Default Theme E2E',
    )
    await expect(heading.locator('.text')).toHaveText(
      'A Real Site for the Default Theme',
    )
    await expect(hero.locator('.tagline')).toContainText(
      'Exercises the components the default theme actually renders.',
    )
  })

  test('renders the hero actions', async ({ page }) => {
    const actions = page.locator('.vp-hero .actions .action a.vp-button')

    await expect(actions).toHaveCount(2)

    await expect(actions.nth(0)).toHaveText('Get Started')
    await expect(actions.nth(0)).toHaveAttribute('href', `${BASE}guide/`)

    await expect(actions.nth(1)).toHaveText('Code Blocks')
    await expect(actions.nth(1)).toHaveAttribute(
      'href',
      `${BASE}guide/code.html`,
    )
  })

  test('renders the features', async ({ page }) => {
    const features = page.locator('.vp-home-features .vp-feature')

    await expect(features).toHaveCount(3)

    for (let index = 0; index < 3; index++) {
      await expect(features.nth(index).locator('h2.title')).toHaveText(
        `Feature ${['One', 'Two', 'Three'][index]}`,
      )
      await expect(features.nth(index).locator('p.details')).toHaveText(
        `The ${['first', 'second', 'third'][index]} feature rendered by the default theme.`,
      )
    }
  })

  test('renders the page content and footer', async ({ page }) => {
    await expect(page.locator('.vp-home-content')).toContainText(
      'HomePage Content',
    )
    await expect(page.locator('.vp-footer .message')).toHaveText(
      'Footer Content',
    )
  })

  test('navigates with the hero action', async ({ page }) => {
    await page.locator('.vp-hero .action a.vp-button').first().click()

    await expect(page.locator('.vp-doc h1')).toHaveText('Guide')

    expect(new URL(page.url()).pathname).toBe(`${BASE}guide/`)
  })
})
