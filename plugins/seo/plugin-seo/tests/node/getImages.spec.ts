import { createTestApp, createTestPage } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { getImages } from '../../src/node/utils/index.js'

const hostname = 'https://example.com'

const getImageUrls = async (content: string): Promise<string[]> => {
  const app = await createTestApp()
  const page = await createTestPage(app, {
    filePath: app.dir.source('foo.md'),
    content,
  })
  const images = getImages(page, app, hostname)

  app.cleanup()

  return images
}

describe('seo image extraction', () => {
  it('should resolve absolute image links', async () => {
    await expect(getImageUrls('![alt](/images/a.png)')).resolves.toStrictEqual([
      'https://example.com/images/a.png',
    ])
  })

  it('should keep image links with protocol as-is', async () => {
    await expect(
      getImageUrls('![alt](https://cdn.example.com/a.png)'),
    ).resolves.toStrictEqual(['https://cdn.example.com/a.png'])
  })

  it('should ignore relative image links', async () => {
    await expect(getImageUrls('![alt](a.png)')).resolves.toStrictEqual([])
  })

  it('should not include the title in the image url', async () => {
    await expect(
      getImageUrls('![alt](/images/a.png "Image title")'),
    ).resolves.toStrictEqual(['https://example.com/images/a.png'])

    await expect(
      getImageUrls("![alt](/images/b.png 'Image title')"),
    ).resolves.toStrictEqual(['https://example.com/images/b.png'])

    await expect(
      getImageUrls('![alt](/images/c.png (Image title))'),
    ).resolves.toStrictEqual(['https://example.com/images/c.png'])
  })

  it('should support the angle bracket destination syntax', async () => {
    await expect(
      getImageUrls('![alt](</images/a.png> "Image title")'),
    ).resolves.toStrictEqual(['https://example.com/images/a.png'])
  })

  it('should support alt text containing brackets', async () => {
    await expect(
      getImageUrls('![a [b] c](/images/a.png)'),
    ).resolves.toStrictEqual(['https://example.com/images/a.png'])

    await expect(
      getImageUrls(String.raw`![a \[b\] c](/images/b.png)`),
    ).resolves.toStrictEqual(['https://example.com/images/b.png'])

    await expect(
      getImageUrls('[![a [b] c](/images/c.png)](/link)'),
    ).resolves.toStrictEqual(['https://example.com/images/c.png'])

    await expect(
      getImageUrls('![line one\nline two](/images/d.png)'),
    ).resolves.toStrictEqual(['https://example.com/images/d.png'])
  })

  it('should not match across a blank line', async () => {
    await expect(
      getImageUrls('Use `![alt]` for an image.\n\nSee [docs](/guide).'),
    ).resolves.toStrictEqual([])

    await expect(
      getImageUrls('![unclosed\n\nSee [docs](/guide).'),
    ).resolves.toStrictEqual([])
  })

  it('should collect every image of the page', async () => {
    await expect(
      getImageUrls(
        [
          '# Title',
          '',
          '![a](/images/a.png)',
          '',
          '![b](https://cdn.example.com/b.png "B")',
          '',
          '![c](relative.png)',
        ].join('\n'),
      ),
    ).resolves.toStrictEqual([
      'https://example.com/images/a.png',
      'https://cdn.example.com/b.png',
    ])
  })
})
