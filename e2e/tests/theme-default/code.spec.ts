import { expect, test } from '@playwright/test'

interface Box {
  height: number
  width: number
  x: number
  y: number
}

interface CodeBlockChrome {
  blockBox: Box
  buttonBox: Box
  buttonRight: string
  buttonRightOffset: number
  buttonTopOffset: number
  gutterBox: Box
  gutterLeft: string
  gutterLeftOffset: number
  gutterTopOffset: number
  labelRight: string
  preBox: Box
  preLeftOffset: number
}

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

  test('keeps the code block chrome in the LTR layout on rtl pages', async ({
    page,
  }) => {
    await page.goto('guide/code.html')

    const block = page.locator('.vp-doc div.language-ts.line-numbers-mode')
    const pre = block.locator('pre')
    const gutter = block.locator('.vp-line-numbers')
    const copyButton = block.locator('.vp-copy-code-button')
    const inlineCode = page
      .locator('.vp-doc p code')
      .filter({ hasText: 'const count = ref(0)' })

    await expect(block).toBeVisible()

    // the chrome above is inserted after mount, so make sure it is rendered
    // before measuring it, otherwise `boundingBox()` can resolve to null
    await expect(gutter).toBeAttached()
    await expect(copyButton).toBeAttached()

    const measure = async (): Promise<CodeBlockChrome> => {
      const [
        blockBox,
        preBox,
        gutterBox,
        buttonBox,
        labelRight,
        gutterLeft,
        buttonRight,
      ] = await Promise.all([
        block.boundingBox(),
        pre.boundingBox(),
        gutter.boundingBox(),
        copyButton.boundingBox(),
        block.evaluate(
          (element) => getComputedStyle(element, '::before').right,
        ),
        gutter.evaluate((element) => getComputedStyle(element).left),
        copyButton.evaluate((element) => getComputedStyle(element).right),
      ])

      if (!blockBox || !preBox || !gutterBox || !buttonBox)
        throw new Error('the code block or its chrome is not rendered')

      return {
        blockBox,
        buttonBox,
        buttonRight,
        buttonRightOffset:
          blockBox.x + blockBox.width - (buttonBox.x + buttonBox.width),
        buttonTopOffset: buttonBox.y - blockBox.y,
        gutterBox,
        gutterLeft,
        gutterLeftOffset: gutterBox.x - blockBox.x,
        gutterTopOffset: gutterBox.y - blockBox.y,
        labelRight,
        preBox,
        preLeftOffset: preBox.x - blockBox.x,
      }
    }

    const ltr = await measure()

    // The code block is an LTR island: in LTR the gutter is pinned to the
    // physical left edge of the block, the code column is reserved next to it,
    // and the copy button sits in the physical top right corner
    expect(ltr.gutterLeftOffset).toBeCloseTo(0, 0)
    expect(ltr.gutterLeftOffset + ltr.gutterBox.width).toBeLessThanOrEqual(
      ltr.preLeftOffset,
    )
    expect(ltr.buttonRightOffset).toBeGreaterThan(0)
    expect(ltr.buttonBox.x).toBeGreaterThan(
      ltr.gutterBox.x + ltr.gutterBox.width,
    )

    // Render the page in RTL, as `@vuepress/plugin-rtl` does for RTL locales:
    // it pairs the `dir="rtl"` attribute with the locale language. The
    // language is part of the RTL state because production CSS minifiers
    // (e.g. the one used by the rspack bundler) downlevel logical properties to
    // `:lang(...)`-based rules.
    await page.evaluate(() => {
      document.documentElement.lang = 'ar'
      document.documentElement.setAttribute('dir', 'rtl')
    })

    // The code content is LTR by design: it must not be reordered or right
    // aligned no matter which direction the surrounding page uses
    await expect(pre).toHaveCSS('direction', 'ltr')
    await expect(pre).toHaveCSS('text-align', 'left')
    await expect(block.locator('pre code')).toHaveCSS('direction', 'ltr')
    await expect(inlineCode).toHaveCSS('direction', 'ltr')
    await expect(inlineCode).toHaveCSS('unicode-bidi', 'isolate')

    const rtl = await measure()

    // The chrome overlaid on the code content is pinned to the same physical
    // positions, so its offsets inside the block must be identical to LTR
    expect(rtl.gutterLeftOffset).toBeCloseTo(ltr.gutterLeftOffset, 0)
    expect(rtl.gutterTopOffset).toBeCloseTo(ltr.gutterTopOffset, 0)
    expect(rtl.preLeftOffset).toBeCloseTo(ltr.preLeftOffset, 0)
    expect(rtl.buttonRightOffset).toBeCloseTo(ltr.buttonRightOffset, 0)
    expect(rtl.buttonTopOffset).toBeCloseTo(ltr.buttonTopOffset, 0)

    // physical properties are used instead of logical ones, so the computed
    // offsets never change when the document direction flips
    expect(rtl.gutterLeft).toBe(ltr.gutterLeft)
    expect(rtl.buttonRight).toBe(ltr.buttonRight)
    expect(rtl.labelRight).toBe(ltr.labelRight)

    // the gutter still sits on the physical left of the code column, and the
    // copy button on the physical right of the block, without overlapping the
    // gutter
    expect(rtl.gutterBox.x + rtl.gutterBox.width).toBeLessThanOrEqual(
      rtl.preBox.x,
    )
    expect(rtl.buttonBox.x).toBeGreaterThan(
      rtl.gutterBox.x + rtl.gutterBox.width,
    )
  })
})
