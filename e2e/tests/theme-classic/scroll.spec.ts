import { expect, test } from '@playwright/test'
import type { Page } from '@playwright/test'

test.use({ reducedMotion: 'no-preference' })

// Resolve with the current scroll position once it has stayed unchanged for
// two consecutive animation frames.
const waitForStableScrollY = (): Promise<number> =>
  new Promise((resolve) => {
    let lastScrollY = window.scrollY
    let stableFrames = 0

    const check = (): void => {
      const { scrollY } = window

      stableFrames = scrollY === lastScrollY ? stableFrames + 1 : 0
      lastScrollY = scrollY

      if (stableFrames >= 2) resolve(scrollY)
      else requestAnimationFrame(check)
    }

    requestAnimationFrame(check)
  })

/**
 * Scroll to the given vertical position and wait until the smooth scroll
 * animation settles.
 *
 * @param page - The page to scroll / 要滚动的页面
 * @param top - The target vertical position in pixels / 目标纵向位置（像素）
 */
const scrollTo = async (page: Page, top: number): Promise<void> => {
  await page.evaluate((position) => {
    window.scrollTo(0, position)
  }, top)

  await expect
    .poll(() => page.evaluate(waitForStableScrollY), {
      message: `wait for the smooth scroll to settle at ${top}px`,
    })
    .toBe(top)
}

test('keeps the scroll position when the hash updates with smooth scrolling', async ({
  page,
}) => {
  await page.goto('sidebar/heading/long.html')

  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth')

  // Scroll down so the second heading becomes active
  await scrollTo(page, 950)

  await expect
    .poll(() => page.evaluate(() => window.location.hash))
    .toBe('#second-heading')

  // Scroll back up so the first heading becomes active again
  await scrollTo(page, 550)

  await expect
    .poll(() => page.evaluate(() => window.location.hash))
    .toBe('#first-heading')

  // The hash update must not start a smooth scroll to the heading, which
  // would make the page oscillate between the headings. Sample a bounded
  // window of animation frames to detect any movement after the update.
  const positions = await page.evaluate(
    () =>
      new Promise<number[]>((resolve) => {
        const samples: number[] = []

        const sample = (): void => {
          samples.push(window.scrollY)

          if (samples.length >= 120) resolve(samples)
          else requestAnimationFrame(sample)
        }

        requestAnimationFrame(sample)
      }),
  )

  expect(Math.max(...positions) - Math.min(...positions)).toBeLessThan(5)
  expect(positions.at(-1)).toBeGreaterThan(500)
})
