import { expect, test } from '@playwright/test'

test.describe('default theme dark mode', () => {
  test('toggles the color scheme', async ({ page }) => {
    await page.goto('')

    const html = page.locator('html')
    const toggle = page.locator(
      '.vp-navbar-appearance button.vp-switch-appearance',
    )

    await expect(toggle).toBeVisible()
    await expect(html).toHaveAttribute('data-theme', 'light')
    await expect(toggle).toHaveAttribute('aria-checked', 'false')

    const lightBackground = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    )

    await toggle.click()

    await expect(html).toHaveAttribute('data-theme', 'dark')
    await expect(toggle).toHaveAttribute('aria-checked', 'true')

    // the color scheme transition takes a moment to finish
    await expect
      .poll(() =>
        page.evaluate(() => getComputedStyle(document.body).backgroundColor),
      )
      .not.toBe(lightBackground)

    await toggle.click()

    await expect(html).toHaveAttribute('data-theme', 'light')
    await expect(toggle).toHaveAttribute('aria-checked', 'false')
    await expect
      .poll(() =>
        page.evaluate(() => getComputedStyle(document.body).backgroundColor),
      )
      .toBe(lightBackground)
  })

  test('reports the restored color scheme to assistive technologies', async ({
    page,
  }) => {
    // the visitor already chose the dark scheme in an earlier visit, so the
    // color mode is dark before the hydration
    await page.addInitScript(() => {
      localStorage.setItem('vuepress-color-scheme', 'dark')
    })

    await page.goto('')

    const html = page.locator('html')
    const toggle = page.locator(
      '.vp-navbar-appearance button.vp-switch-appearance',
    )

    await expect(html).toHaveAttribute('data-theme', 'dark')
    await expect(toggle).toHaveAttribute('aria-checked', 'true')
  })

  test('keeps the color scheme after a reload', async ({ page }) => {
    await page.goto('')

    const toggle = page.locator(
      '.vp-navbar-appearance button.vp-switch-appearance',
    )

    await toggle.click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

    await page.reload()

    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
    await expect
      .poll(() =>
        page.evaluate(() => localStorage.getItem('vuepress-color-scheme')),
      )
      .toBe('dark')

    // the switch shows the moon while the dark scheme is active
    await expect(toggle.locator('.moon')).toHaveCSS('opacity', '1')
    await expect(toggle.locator('.sun')).toHaveCSS('opacity', '0')
  })
})
