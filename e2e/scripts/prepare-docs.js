/**
 * Prepare the writable fixtures of the e2e docs site.
 *
 * The auto-frontmatter plugin writes the frontmatter it generates back into the
 * Markdown source, so the generated file must not be tracked by git: an
 * interrupted run (Ctrl-C, a timeout, a cancelled CI job) cannot restore it.
 * The file is instead copied from a read-only template before every build, and
 * git ignores the generated copy.
 */
import { copyFile } from 'node:fs/promises'

const source = new URL(
  '../fixtures/auto-frontmatter/README.md',
  import.meta.url,
)
const target = new URL('../docs/auto-frontmatter/README.md', import.meta.url)

await copyFile(source, target)
console.log('Copied fixtures/auto-frontmatter/README.md to docs/')
