import { expect, test } from '@playwright/test'

test.describe('default theme code blocks', () => {
  test('highlights the code with shiki', async ({ page }) => {
    await page.goto('guide/code.html')

    const block = page.locator('.vp-doc div.language-ts')
    const firstLine = block.locator('pre.shiki code > span.line').first()
    const token = firstLine.locator('span').first()

    await expect(block).toBeVisible()
    await expect(block).toHaveAttribute('data-highlighter', 'shiki')
    await expect(block.locator('pre.shiki')).toHaveClass(/\bshiki-themes\b/u)

    await expect(token).toHaveText('import')

    const textColor = await page
      .locator('.vp-doc p')
      .first()
      .evaluate((element) => getComputedStyle(element).color)
    const lightColor = await token.evaluate(
      (element) => getComputedStyle(element).color,
    )

    // the token is colored by the light theme of the highlighter
    expect(lightColor).not.toBe(textColor)

    await page
      .locator('.vp-navbar-appearance button.vp-switch-appearance')
      .click()
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')

    // the same token is colored by the dark theme of the highlighter
    await expect(token).not.toHaveCSS('color', lightColor)
  })

  test('highlights inline code', async ({ page }) => {
    await page.goto('guide/code.html')

    const inlineCode = page
      .locator('.vp-doc p code')
      .filter({ hasText: 'const count = ref(0)' })

    await expect(inlineCode).toBeVisible()
    expect(
      await inlineCode.evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      ),
    ).not.toBe('rgba(0, 0, 0, 0)')
  })

  test('keeps the code content LTR on rtl pages', async ({ page }) => {
    await page.goto('guide/code.html')

    const block = page.locator('.vp-doc div.language-ts.line-numbers-mode')
    const pre = block.locator('pre')
    const inlineCode = page
      .locator('.vp-doc p code')
      .filter({ hasText: 'const count = ref(0)' })

    await expect(block).toBeVisible()

    const gutter = block.locator('.line-numbers')
    const copyButton = block.locator('.vp-copy-code-button')

    // the chrome above is inserted after mount, so make sure it is rendered
    // before measuring it, otherwise `boundingBox()` can resolve to null
    await expect(gutter).toBeAttached()
    await expect(copyButton).toBeAttached()

    const ltrGutterBox = await gutter.boundingBox()
    const ltrButtonBox = await copyButton.boundingBox()

    if (!ltrGutterBox || !ltrButtonBox)
      throw new Error('code block chrome is not rendered')

    // In LTR the copy button sits on the inline-end (right) side of the block
    expect(ltrButtonBox.x).toBeGreaterThan(ltrGutterBox.x + ltrGutterBox.width)

    // Render the page in RTL, as `@vuepress/plugin-rtl` does for RTL locales:
    // it pairs the `dir="rtl"` attribute with the locale language. The
    // language is part of the RTL state because production CSS minifiers
    // (e.g. the one used by the rspack bundler) downlevel logical properties to
    // `:lang(...)`-based rules.
    await page.evaluate(() => {
      document.documentElement.lang = 'ar'
      document.documentElement.setAttribute('dir', 'rtl')
    })

    // Code content is LTR by design: it must not be reordered or right aligned
    // no matter which direction the surrounding page uses
    await expect(pre).toHaveCSS('direction', 'ltr')
    await expect(pre).toHaveCSS('text-align', 'left')
    await expect(block.locator('pre code')).toHaveCSS('direction', 'ltr')
    await expect(inlineCode).toHaveCSS('direction', 'ltr')
    await expect(inlineCode).toHaveCSS('unicode-bidi', 'isolate')

    // The line number gutter follows the document direction (right side in
    // RTL), while the code column keeps its reservation next to it instead of
    // overlapping the gutter
    const gutterBox = await gutter.boundingBox()
    const preBox = await pre.boundingBox()
    const buttonBox = await copyButton.boundingBox()

    if (!gutterBox || !preBox) throw new Error('code block is not rendered')

    expect(gutterBox.x).toBeGreaterThan(preBox.x + preBox.width)

    // The copy button follows the document direction as well, so it moves to
    // the left side and no longer overlaps the gutter
    if (!buttonBox) throw new Error('copy button is not rendered')

    expect(buttonBox.x + buttonBox.width).toBeLessThan(gutterBox.x)

    // `@vuepress/plugin-rtl` can be configured with a custom selector instead
    // of the default `dir` attribute on <html>. It still sets an inline
    // document direction in that case, which must mirror the gutter
    // reservation as well
    await page.evaluate(() => {
      document.documentElement.removeAttribute('dir')
      document.documentElement.style.direction = 'rtl'
    })

    const inlineRtlGutterBox = await gutter.boundingBox()
    const inlineRtlPreBox = await pre.boundingBox()

    if (!inlineRtlGutterBox || !inlineRtlPreBox)
      throw new Error('code block is not rendered')

    expect(inlineRtlGutterBox.x).toBeGreaterThan(
      inlineRtlPreBox.x + inlineRtlPreBox.width,
    )

    // An explicit LTR island (e.g. English content inside an RTL site) keeps
    // its gutter on the left and reserves the column on that side again
    await page.evaluate(() => {
      document.documentElement.style.direction = ''
      document.documentElement.setAttribute('dir', 'rtl')

      const content = document.querySelector('.vp-doc')

      content?.setAttribute('dir', 'ltr')
      content?.setAttribute('lang', 'en')
    })

    const islandGutterBox = await gutter.boundingBox()
    const islandPreBox = await pre.boundingBox()

    if (!islandGutterBox || !islandPreBox)
      throw new Error('code block is not rendered')

    expect(islandGutterBox.x).toBeLessThan(islandPreBox.x)
    expect(islandGutterBox.x + islandGutterBox.width).toBeLessThan(
      islandPreBox.x,
    )
  })
})
