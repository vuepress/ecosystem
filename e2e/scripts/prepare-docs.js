/**
 * Copy the writable fixtures into the e2e docs source directory.
 *
 * The auto-frontmatter plugin writes generated frontmatter back into Markdown
 * sources, so the generated files must be ignored by git and recreated before
 * every build or dev server run. This keeps an interrupted run from leaving a
 * tracked source file with modified frontmatter.
 */
import { copyFile } from 'node:fs/promises'

await copyFile(
  new URL('../fixtures/auto-frontmatter/README.md', import.meta.url),
  new URL('../docs/auto-frontmatter/README.md', import.meta.url),
)
