import { expect, test } from '@playwright/test'

import { readSourceMarkdown, writeSourceMarkdown } from '../../utils/source.js'

/**
 * Content of the fixture without any frontmatter: the build is expected to add
 * it, and the cleanup restores the file to exactly this state.
 */
const markdownContent = [
  '# auto-frontmatter',
  '',
  '<p class="frontmatter-test">{{ $frontmatter.title }}</p>',
  '<p class="frontmatter-date">{{ $frontmatter.date }}</p>',
  '',
].join('\n')

test.afterAll(async () => {
  await writeSourceMarkdown('auto-frontmatter/README.md', markdownContent)
})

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
