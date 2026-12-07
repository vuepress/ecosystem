import { createTestApp, createTestPage } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { getJSONLDInfo } from '../../src/node/getJSONLDInfo.js'
import { getCover, getImages } from '../../src/node/utils/index.js'

const hostname = 'https://example.com'

const getJSONLDInfoFromContent = async (
  content: string,
  fallBackImage = '',
): Promise<Record<string, unknown>> => {
  const app = await createTestApp()
  const page = await createTestPage(app, {
    filePath: app.dir.source('foo.md'),
    content,
  })
  const info = getJSONLDInfo(page, app, {
    isArticle: (): boolean => true,
    fallBackImage,
    cover: getCover(page, app, hostname),
    images: getImages(page, app, hostname),
  })

  app.cleanup()

  return info
}

describe('json-ld info generation', () => {
  it('should not include an empty image when no image is available', async () => {
    const info = await getJSONLDInfoFromContent('# Foo')

    expect(info).not.toHaveProperty('image')
  })

  it('should use the images of the page', async () => {
    const info = await getJSONLDInfoFromContent(
      '![alt](/images/a.png "Image title")',
    )

    expect(info).toHaveProperty('image', ['https://example.com/images/a.png'])
  })

  it('should use the cover when the page has no image', async () => {
    const info = await getJSONLDInfoFromContent(
      '---\ncover: /images/cover.png\n---\n\n# Foo',
    )

    expect(info).toHaveProperty('image', [
      'https://example.com/images/cover.png',
    ])
  })

  it('should use the fallback image when the page has no image', async () => {
    const info = await getJSONLDInfoFromContent(
      '# Foo',
      'https://example.com/fallback.png',
    )

    expect(info).toHaveProperty('image', ['https://example.com/fallback.png'])
  })
})
