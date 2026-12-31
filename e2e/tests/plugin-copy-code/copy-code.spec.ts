import { expect, test } from '@playwright/test'

test.describe('copy-code', () => {
  test('have copy code button', async ({ context, page }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])

    await page.goto('copy-code/')

    const locator = page.getByRole('button', { name: 'Copy code' })

    await expect(locator).toHaveCount(1)
    await expect(locator.first()).toBeVisible()

    await locator.first().click()

    await expect(locator.first()).toHaveAttribute('class', /copied/u)

    const content = await page.evaluate(async () =>
      navigator.clipboard.readText(),
    )

    expect(content).toMatch(/const a = 1\r?\nconst b = 2\r?\n/u)

    await page.evaluate(async () => navigator.clipboard.writeText(''))
  })

  test('have transform from client config', async ({ context, page }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])

    await page.goto('copy-code/client-config.html')

    const locator = page.getByRole('button', { name: 'Copy code' })

    await expect(locator).toHaveCount(1)
    await expect(locator.first()).toBeVisible()

    await locator.first().click()

    await expect(locator.first()).toHaveAttribute('class', /copied/u)

    const content = await page.evaluate(async () =>
      navigator.clipboard.readText(),
    )

    expect(content).toMatch(/const a = 1\r?\nconst b = 2\r?\n/u)
    expect(content).toMatch(/Transformed by client config$/u)

    await page.evaluate(async () => navigator.clipboard.writeText(''))
  })
})
