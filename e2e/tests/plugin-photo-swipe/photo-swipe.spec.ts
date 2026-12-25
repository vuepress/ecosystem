import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

import { BASE } from '../../utils/env.js'

const waitForPhotoSwipe = async (page: Page): Promise<void> => {
  await page.waitForFunction(() =>
    performance.getEntriesByType('resource').some(({ name }) => {
      const fileName = name.split('/').pop() ?? ''

      return /^(?:photoswipe|photo-swipe)(?:\.|-)/u.test(fileName)
    }),
  )
}

const waitForFrames = async (page: Page): Promise<void> => {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            resolve()
          })
        })
      }),
  )
}

test.describe('plugin-photo-swipe', () => {
  test('opens matching images in the gallery', async ({ page }) => {
    await page.goto('photo-swipe/enabled.html')

    const images = page.locator('[vp-content] img')

    await expect(images).toHaveCount(2)
    await waitForPhotoSwipe(page)

    await images.first().click()

    const gallery = page.locator('.pswp')

    await expect(gallery).toBeVisible()
    await expect(gallery).toHaveClass(/\bpswp--open\b/u)

    const bullets = gallery.locator(
      '.vp-photo-swipe-bullets-indicator .vp-photo-swipe-bullet',
    )

    await expect(bullets).toHaveCount(2)
    await expect(bullets.nth(0)).toHaveClass(/\bactive\b/u)
    await expect(bullets.nth(1)).not.toHaveClass(/\bactive\b/u)

    const download = gallery.locator('.vp-photo-swipe-download')
    const { origin } = new URL(page.url())

    await expect(download).toHaveAttribute('href', `${origin}${BASE}logo.png`)

    // Wait for the adjacent slide to be resolved before switching slides
    await expect(
      gallery.locator('img.pswp__img:not(.pswp__img--placeholder)'),
    ).toHaveCount(2)

    await bullets.nth(1).click()

    await expect(bullets.nth(1)).toHaveClass(/\bactive\b/u)
    await expect(bullets.nth(0)).not.toHaveClass(/\bactive\b/u)
    await expect(download).toHaveAttribute(
      'href',
      `${origin}${BASE}favicon.ico`,
    )

    await gallery.locator('.pswp__button--close').click()

    await expect(page.locator('.pswp')).toHaveCount(0)
  })

  test('ignores matching images when disabled by frontmatter', async ({
    page,
  }) => {
    await page.goto('photo-swipe/disabled.html')

    const images = page.locator('[vp-content] img')

    await expect(images).toHaveCount(2)
    await waitForPhotoSwipe(page)

    await images.first().click()
    await waitForFrames(page)

    await expect(page.locator('.pswp')).toHaveCount(0)
    await expect(page.locator('.vp-photo-swipe-bullets-indicator')).toHaveCount(
      0,
    )
    await expect(page.locator('.vp-photo-swipe-download')).toHaveCount(0)
  })
})
