import { expect, test } from '@playwright/test'

import { readSourceMarkdown } from '../../utils/source.js'

/*
 * `docs/auto-frontmatter/README.md` is copied from
 * `fixtures/auto-frontmatter/README.md` by `docs:prepare` before the site is
 * built, and git ignores it, because the plugin writes the frontmatter it
 * generates back into the source file.
 */

test('should generate frontmatter for matched files', async ({ page }) => {
  await page.goto('auto-frontmatter/')

  await expect(page.locator('.frontmatter-test')).toHaveText('README')
  await expect(page.locator('.frontmatter-date')).toHaveText(
    /^\d{4}-\d{2}-\d{2}$/u,
  )

  // the frontmatter is written back into the source file
  const content = await readSourceMarkdown('auto-frontmatter/README.md')

  expect(content).toContain('title: README')
  expect(content).toMatch(/^date: '\d{4}-\d{2}-\d{2}'$/mu)
})

test('should not generate frontmatter for filtered files', async ({ page }) => {
  await page.goto('auto-frontmatter/no-generate.html')

  await expect(page.locator('.frontmatter-test')).toHaveText('')
  await expect(page.locator('.frontmatter-date')).toHaveText('')

  // the excluded file is left untouched
  expect(
    await readSourceMarkdown('auto-frontmatter/no-generate.md'),
  ).not.toMatch(/^---\r?\n/u)
})
