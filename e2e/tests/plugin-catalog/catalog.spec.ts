import { expect, test } from '@playwright/test'

import { BASE } from '../../utils/env.js'

test.describe('plugin-catalog', () => {
  test('renders the current directory catalog and a site-wide catalog with an index', async ({
    page,
  }) => {
    await page.goto('catalog/')

    const catalogs = page.locator('.vp-catalog')

    await expect(catalogs).toHaveCount(2)

    const currentCatalog = catalogs.nth(0)
    const siteCatalog = catalogs.nth(1)

    await expect(currentCatalog).toHaveClass(/\bindex\b/u)
    await expect(currentCatalog.locator('ol.vp-catalog-list')).toHaveCount(1)

    const currentLinks = currentCatalog.locator('a.vp-catalog-title')

    await expect(currentLinks).toHaveCount(2)
    await expect(currentLinks.nth(0)).toHaveAttribute(
      'href',
      `${BASE}catalog/base.html`,
    )
    await expect(currentLinks.nth(1)).toHaveAttribute(
      'href',
      `${BASE}catalog/current.html`,
    )

    await expect(siteCatalog).toHaveClass(/\bindex\b/u)
    await expect(siteCatalog.locator('ol.vp-catalog-list.deep')).toHaveCount(1)
    await expect(
      siteCatalog.locator(`a.vp-catalog-title[href="${BASE}catalog/"]`),
    ).toHaveCount(1)
    await expect(
      siteCatalog.locator(
        `.vp-child-catalogs a.vp-catalog-title[href="${BASE}catalog/base.html"]`,
      ),
    ).toHaveCount(1)
    await expect(
      siteCatalog.locator(`a.vp-catalog-title[href^="${BASE}zh/"]`),
    ).toHaveCount(0)
    await expect(
      siteCatalog.locator(`a.vp-catalog-title[href="${BASE}404.html"]`),
    ).toHaveCount(0)
  })

  test('renders a nested catalog from an explicit site-wide base', async ({
    page,
  }) => {
    await page.goto('catalog/base.html')

    const catalog = page.locator('.vp-catalog')

    await expect(catalog).toHaveCount(1)
    await expect(catalog).not.toHaveClass(/\bindex\b/u)
    await expect(catalog.locator('ul.vp-catalog-list.deep')).toHaveCount(1)
    await expect(catalog.locator('ol.vp-child-catalogs')).toHaveCount(0)
    await expect(catalog.locator('ul.vp-child-catalogs').first()).toBeVisible()
    await expect(
      catalog.locator(`a.vp-catalog-title[href="${BASE}catalog/"]`),
    ).toHaveCount(1)
    await expect(
      catalog.locator(
        `.vp-child-catalogs a.vp-catalog-title[href="${BASE}catalog/base.html"]`,
      ),
    ).toHaveCount(1)
    await expect(
      catalog.locator(`a.vp-catalog-title[href^="${BASE}zh/"]`),
    ).toHaveCount(0)
    await expect(
      catalog.locator(`a.vp-catalog-title[href="${BASE}404.html"]`),
    ).toHaveCount(0)
  })

  test('limits the current directory catalog to the requested level', async ({
    page,
  }) => {
    await page.goto('catalog/current.html')

    const catalog = page.locator('.vp-catalog')

    await expect(catalog).toHaveCount(1)
    await expect(catalog).not.toHaveClass(/\bindex\b/u)
    await expect(catalog.locator('ul.vp-catalog-list')).toHaveCount(1)
    await expect(catalog.locator('.vp-catalog-list.deep')).toHaveCount(0)
    await expect(catalog.locator('.vp-child-catalogs')).toHaveCount(0)
    await expect(
      catalog.locator('.vp-catalog-list > .vp-catalog-item'),
    ).toHaveCount(2)

    const links = catalog.locator('a.vp-catalog-title')

    await expect(links).toHaveCount(2)
    await expect(links.nth(0)).toHaveAttribute(
      'href',
      `${BASE}catalog/base.html`,
    )
    await expect(links.nth(1)).toHaveAttribute(
      'href',
      `${BASE}catalog/current.html`,
    )
  })
})
