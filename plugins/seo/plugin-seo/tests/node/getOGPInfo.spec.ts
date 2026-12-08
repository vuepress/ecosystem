import { createTestApp, createTestPage } from '@vuepress/test-utils'
import { describe, expect, it } from 'vitest'

import { getOGPInfo } from '../../src/node/getOGPInfo.js'

const hostname = 'https://example.com'

const getOGPInfoFromFrontmatter = async (
  frontmatter: string,
): Promise<ReturnType<typeof getOGPInfo>> => {
  const app = await createTestApp()
  const page = await createTestPage(app, {
    filePath: app.dir.source('foo.md'),
    content: `---\n${frontmatter}\n---\n\n# Foo`,
  })
  const ogp = getOGPInfo(page, app, {
    isArticle: (): boolean => true,
    hostname,
    fallBackImage: '',
    alternatePaths: [],
    cover: null,
    images: [],
  })

  app.cleanup()

  return ogp
}

describe('ogp info generation', () => {
  it('should keep a string tags value', async () => {
    const ogp = await getOGPInfoFromFrontmatter('tags: tag-a')

    expect(ogp['article:tag']).toStrictEqual(['tag-a'])
  })

  it('should keep an array tags value', async () => {
    const ogp = await getOGPInfoFromFrontmatter('tags:\n  - tag-a\n  - tag-b')

    expect(ogp['article:tag']).toStrictEqual(['tag-a', 'tag-b'])
  })

  it('should keep a string tag value', async () => {
    const ogp = await getOGPInfoFromFrontmatter('tag: tag-c')

    expect(ogp['article:tag']).toStrictEqual(['tag-c'])
  })

  it('should prefer tags over tag', async () => {
    const ogp = await getOGPInfoFromFrontmatter('tag: tag-c\ntags: tag-a')

    expect(ogp['article:tag']).toStrictEqual(['tag-a'])
  })

  it('should fall back to the tag value when tags is null', async () => {
    const ogp = await getOGPInfoFromFrontmatter('tag: tag-c\ntags:')

    expect(ogp['article:tag']).toStrictEqual(['tag-c'])
  })

  it('should use an empty array without tags', async () => {
    const ogp = await getOGPInfoFromFrontmatter('title: Foo')

    expect(ogp['article:tag']).toStrictEqual([])
  })
})
