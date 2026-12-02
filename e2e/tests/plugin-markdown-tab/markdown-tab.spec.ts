import type { Page } from '@playwright/test'
import { expect, test } from '@playwright/test'

const getPseudoDisplay = (
  page: Page,
  selector: string,
  pseudo: '::before' | '::after',
): Promise<string> =>
  page
    .locator(selector)
    .evaluate(
      (element, pseudoElement) =>
        getComputedStyle(element, pseudoElement).display,
      pseudo,
    )

const getTabX = async (page: Page, index: number): Promise<number> => {
  const box = await page.locator('.vp-tab-nav').nth(index).boundingBox()

  if (!box) throw new Error(`Tab ${index} is not rendered`)

  return box.x
}

test.describe('markdown tab', () => {
  test('shows the notches on the inner side of the first tab in RTL', async ({
    page,
  }) => {
    await page.goto('markdown-tab.html')

    const firstTab = page.locator('.vp-tabs .vp-tab-nav').first()

    await expect(firstTab).toBeVisible()
    await expect(firstTab).toHaveClass(/\bactive\b/u)

    // In LTR the first tab is on the left, so its outer notch is on the left
    // and must stay hidden, while the inner notch on the right is shown.
    expect(await getTabX(page, 0)).toBeLessThan(await getTabX(page, 1))
    expect(
      await getPseudoDisplay(
        page,
        '.vp-tabs .vp-tab-nav:first-child',
        '::before',
      ),
    ).toBe('none')
    expect(
      await getPseudoDisplay(
        page,
        '.vp-tabs .vp-tab-nav:first-child',
        '::after',
      ),
    ).toBe('block')

    await page.evaluate(() => {
      document.documentElement.setAttribute('dir', 'rtl')
    })

    // In RTL the first tab moves to the right, so the outer notch is now on
    // the right, and the inner notch on the left must be shown instead.
    expect(await getTabX(page, 0)).toBeGreaterThan(await getTabX(page, 1))
    expect(
      await getPseudoDisplay(
        page,
        '.vp-tabs .vp-tab-nav:first-child',
        '::before',
      ),
    ).toBe('block')
    expect(
      await getPseudoDisplay(
        page,
        '.vp-tabs .vp-tab-nav:first-child',
        '::after',
      ),
    ).toBe('none')
  })
})
