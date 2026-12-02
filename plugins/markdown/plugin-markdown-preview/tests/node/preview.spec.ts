import { createTestMarkdown } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { preview } from '../../src/node/preview.js'

const render = (markdown: string): string =>
  createTestMarkdown({ plugins: [preview] }).render(markdown, {})

describe(preview, () => {
  it('should render the title of a preview container as is', () => {
    const html = render('::: preview Optional Title\n\nContent.\n\n:::')

    expect(html).toContain('<VPPreview title="Optional Title">')
  })

  it('should keep a bare percent sign in the title', () => {
    const html = render('::: preview 50%\n\nContent.\n\n:::')

    expect(html).toContain('<VPPreview title="50%">')
    expect(html).not.toContain('%25')
  })

  it('should keep a title with spaces and a bare percent sign', () => {
    const html = render('::: preview 50% off\n\nContent.\n\n:::')

    expect(html).toContain('<VPPreview title="50% off">')
    expect(html).not.toContain('%25')
  })

  it('should not encode a valid percent sequence in the title', () => {
    const html = render('::: preview 100%E4%B8%AD\n\nContent.\n\n:::')

    expect(html).toContain('<VPPreview title="100%E4%B8%AD">')
    expect(html).not.toContain('%25')
  })

  it('should escape characters that would break the title attribute', () => {
    const html = render('::: preview A "quote" & <tag>\n\nContent.\n\n:::')

    expect(html).toContain(
      '<VPPreview title="A &quot;quote&quot; &amp; &lt;tag&gt;">',
    )
  })
})
