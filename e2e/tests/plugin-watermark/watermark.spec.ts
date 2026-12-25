import { expect, test } from '@playwright/test'

const watermarkLayerSelector =
  'body > div:has(> div[style*="data:image/png;base64"])'
const watermarkCanvasSelector =
  ':scope > div[style*="background-image"][style*="data:image/png;base64"]'

test.describe('plugin-watermark', () => {
  test('watermark enabled', async ({ page }) => {
    await page.goto('watermark/')

    const watermarkLayer = page.locator(watermarkLayerSelector)
    const watermarkCanvas = watermarkLayer.locator(watermarkCanvasSelector)

    await expect(watermarkLayer).toHaveCount(1)
    await expect(watermarkLayer).toHaveAttribute(
      'style',
      /z-index:\s*2147483647\s*!important/u,
    )
    await expect(watermarkCanvas).toHaveAttribute(
      'style',
      /background-image:\s*url\("data:image\/png;base64,/u,
    )
  })

  test('watermark disabled', async ({ page }) => {
    await page.goto('watermark/disabled.html')

    // Wait until the client app has mounted, so a watermark that would be
    // created from the page state has a chance to appear before asserting
    // its absence.
    await page.waitForFunction(() => {
      const app = document.querySelector('#app')

      return app ? '__vue_app__' in app : false
    })
    await expect(page.locator(watermarkLayerSelector)).toHaveCount(0)
  })
})
