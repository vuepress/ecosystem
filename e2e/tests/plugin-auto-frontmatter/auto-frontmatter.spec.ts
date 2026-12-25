import { expect, test } from '@playwright/test'

import { readSourceMarkdown } from '../../utils/source.js'

/*
 * `docs/auto-frontmatter/README.md` is generated from
 * `fixtures/auto-frontmatter/README.md` by `docs:prepare` before the site is
 * built or served. It is ignored by git because the plugin writes generated
 * frontmatter back into the Markdown source.
 */

test('should generate frontmatter for matched files', async ({ page }) => {
  await page.goto('auto-frontmatter/')

  await expect(page.locator('.frontmatter-test')).toHaveText('README')
  await expect(page.locator('.frontmatter-date')).toHaveText(
    /^\d{4}-\d{2}-\d{2}$/u,
  )

  const content = await readSourceMarkdown('auto-frontmatter/README.md')

  expect(content).toContain('title: README')
  expect(content).toMatch(/^date: '\d{4}-\d{2}-\d{2}'$/mu)
})

test('should leave filtered files untouched', async ({ page }) => {
  await page.goto('auto-frontmatter/no-generate.html')

  await expect(page.locator('.frontmatter-test')).toHaveText('')
  await expect(page.locator('.frontmatter-date')).toHaveText('')

  const content = await readSourceMarkdown('auto-frontmatter/no-generate.md')

  expect(content).not.toMatch(/^---\r?\n/u)
})
