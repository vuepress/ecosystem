import { expect, test } from '@playwright/test'

test.describe('classic theme code content', () => {
  test('keeps inline code LTR on rtl pages', async ({ page }) => {
    await page.goto('markdown.html')

    const inlineCode = page
      .locator('p code')
      .filter({ hasText: 'const count = ref(0)' })

    await expect(inlineCode).toBeVisible()

    // Render the page in RTL, as `@vuepress/plugin-rtl` does for RTL locales:
    // it pairs the `dir="rtl"` attribute with the locale language
    await page.evaluate(() => {
      document.documentElement.lang = 'ar'
      document.documentElement.setAttribute('dir', 'rtl')
    })

    // code content is LTR by design: identifiers and punctuation must keep
    // their written order even inside a rtl prose
    await expect(inlineCode).toHaveCSS('direction', 'ltr')
    await expect(inlineCode).toHaveCSS('unicode-bidi', 'isolate')
  })
})
