import { describe, expect, it, vi } from 'vitest'

import type {
  GenerateOnlyUrlOptions,
  GenerateScrapeStatus,
} from '../../src/cli/generateScraperConfig.js'
import { createMeiliSearchProgram } from '../../src/cli/program.js'

const { generateScraperConfigMock } = vi.hoisted(() => ({
  generateScraperConfigMock: vi.fn<
    (
      source: string,
      output: string | undefined,
      options?: GenerateOnlyUrlOptions,
    ) => Promise<GenerateScrapeStatus>
  >(() => Promise.resolve('incremental')),
}))

vi.mock(import('../../src/cli/generateScraperConfig.js'), () => ({
  generateScraperConfig: generateScraperConfigMock,
}))

/**
 * Parse the CLI arguments and return the options passed to the generator
 *
 * 解析 CLI 参数并返回传递给生成器的选项
 *
 * @param args - CLI arguments / CLI 参数
 * @returns Options passed to the generator / 传递给生成器的选项
 */
const parse = async (
  args: string[],
): Promise<GenerateOnlyUrlOptions | undefined> => {
  generateScraperConfigMock.mockClear()

  const program = createMeiliSearchProgram()
  program.exitOverride()

  await program.parseAsync(['node', 'vp-meilisearch-crawler', 'docs', ...args])

  return generateScraperConfigMock.mock.calls[0]?.[2]
}

describe('meilisearch CLI', () => {
  it('should force a full scrape with --full-scrape', async () => {
    const options = await parse(['--full-scrape'])

    expect(options?.fullScrape).toBe(true)
  })

  it('should disable a full scrape with --no-full-scrape', async () => {
    const options = await parse(['--no-full-scrape'])

    expect(options?.fullScrape).toBe(false)
  })

  it('should leave the full scrape decision to the commit message by default', async () => {
    const options = await parse([])

    expect(options?.fullScrape).toBeUndefined()
  })
})
