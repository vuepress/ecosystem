import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

import { checkDeployment } from '../docsDeployment.js'

const BASE = '/ecosystem/'
const HOSTNAME = 'https://vuepress.github.io'
const SITE_URL = `${HOSTNAME}${BASE}`

// write a minimal docs build and return its directory
const createDist = async (files: Record<string, string>): Promise<string> => {
  const dist = await mkdtemp(path.join(os.tmpdir(), 'docs-deployment-'))

  await Promise.all(
    Object.entries(files).map(async ([name, content]) => {
      const file = path.join(dist, name)

      await mkdir(path.dirname(file), { recursive: true })
      await writeFile(file, content)
    }),
  )

  return dist
}

// run a check against a build that is removed afterwards
const withDist = async (
  files: Record<string, string>,
  run: (dist: string) => Promise<void>,
): Promise<void> => {
  const dist = await createDist(files)

  try {
    await run(dist)
  } finally {
    await rm(dist, { force: true, recursive: true })
  }
}

// replace a string of the index page of a build
const replaceInIndex = (
  files: Record<string, string>,
  from: string,
  to: string,
): Record<string, string> => ({
  ...files,
  'index.html': files['index.html'].replaceAll(from, to),
})

const MANIFEST = JSON.stringify({
  start_url: './',
  icons: ['192', '512'].map((size) => ({
    src: `images/icons/android-chrome-${size}x${size}.png`,
  })),
})

// files of a build that is deployable at `https://vuepress.github.io/ecosystem/`
const createFiles = (): Record<string, string> => ({
  'images/icons/android-chrome-192x192.png': '',
  'images/icons/android-chrome-512x512.png': '',
  'images/icons/favicon-16x16.png': '',
  'index.html': [
    '<html><head>',
    '<link rel="icon" type="image/png" href="/ecosystem/images/icons/favicon-16x16.png">',
    '<link rel="manifest" href="/ecosystem/manifest.webmanifest">',
    `<link rel="canonical" href="${SITE_URL}">`,
    `<link rel="alternate" hreflang="zh-cn" href="${SITE_URL}zh/">`,
    `<meta property="og:url" content="${SITE_URL}">`,
    '</head></html>',
  ].join(''),
  'manifest.webmanifest': MANIFEST,
  'robots.txt': `User-agent: *\nDisallow:\n\nSitemap: ${SITE_URL}sitemap.xml\n`,
  'sitemap.xml': [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<urlset>',
    `<url><loc>${SITE_URL}</loc></url>`,
    `<url><loc>${SITE_URL}zh/</loc></url>`,
    '</urlset>',
  ].join(''),
  'zh/index.html': `<html><head><link rel="canonical" href="${SITE_URL}zh/"></head></html>`,
})

describe('docs deployment', () => {
  it('accepts a build served from a sub path', async () => {
    await withDist(createFiles(), async (dist) => {
      await expect(
        checkDeployment({ base: BASE, dist, hostname: HOSTNAME }),
      ).resolves.toStrictEqual([])
    })
  })

  it('accepts a build served from the root of its origin', async () => {
    const files = {
      ...replaceInIndex(
        replaceInIndex(
          createFiles(),
          SITE_URL,
          'https://ecosystem.vuejs.press/',
        ),
        BASE,
        '/',
      ),
      'robots.txt': 'Sitemap: https://ecosystem.vuejs.press/sitemap.xml\n',
      'sitemap.xml':
        '<urlset><url><loc>https://ecosystem.vuejs.press/</loc></url></urlset>',
      'zh/index.html':
        '<html><head><link rel="canonical" href="https://ecosystem.vuejs.press/zh/"></head></html>',
    }

    await withDist(files, async (dist) => {
      await expect(
        checkDeployment({
          base: '/',
          dist,
          hostname: 'https://ecosystem.vuejs.press',
        }),
      ).resolves.toStrictEqual([])
    })
  })

  it('reports a head file outside of the base', async () => {
    const files = replaceInIndex(
      createFiles(),
      '/ecosystem/images/icons/favicon-16x16.png',
      '/images/icons/favicon-16x16.png',
    )

    await withDist(files, async (dist) => {
      await expect(
        checkDeployment({ base: BASE, dist, hostname: HOSTNAME }),
      ).resolves.toContainEqual(
        expect.stringContaining(
          '"/images/icons/favicon-16x16.png" is not served under the base',
        ),
      )
    })
  })

  it('reports a head file missing from the build', async () => {
    await withDist(createFiles(), async (dist) => {
      await rm(path.join(dist, 'images/icons/favicon-16x16.png'), {
        force: true,
      })

      await expect(
        checkDeployment({ base: BASE, dist, hostname: HOSTNAME }),
      ).resolves.toContainEqual(
        expect.stringContaining('misses its file in the build'),
      )
    })
  })

  it('reports an absolute URL of another origin', async () => {
    const files = replaceInIndex(
      createFiles(),
      `<meta property="og:url" content="${SITE_URL}">`,
      '<meta property="og:url" content="https://ecosystem.vuejs.press/ecosystem/">',
    )

    await withDist(files, async (dist) => {
      await expect(
        checkDeployment({ base: BASE, dist, hostname: HOSTNAME }),
      ).resolves.toContainEqual(
        expect.stringContaining(
          'is not under https://vuepress.github.io/ecosystem/',
        ),
      )
    })
  })

  it('reports a doubled base path', async () => {
    const files = {
      ...createFiles(),
      'sitemap.xml': `<urlset><url><loc>${SITE_URL}${BASE}</loc></url></urlset>`,
    }

    await withDist(files, async (dist) => {
      await expect(
        checkDeployment({ base: BASE, dist, hostname: HOSTNAME }),
      ).resolves.toContainEqual(
        expect.stringContaining('repeats the base path'),
      )
    })
  })

  it('reports a sitemap page missing from the build', async () => {
    const files = {
      ...createFiles(),
      'sitemap.xml': `<urlset><url><loc>${SITE_URL}missing.html</loc></url></urlset>`,
    }

    await withDist(files, async (dist) => {
      await expect(
        checkDeployment({ base: BASE, dist, hostname: HOSTNAME }),
      ).resolves.toContainEqual(
        expect.stringContaining('misses its page in the build'),
      )
    })
  })

  it('reports a manifest that hard codes the root of its origin', async () => {
    const files = {
      ...createFiles(),
      'manifest.webmanifest': JSON.stringify({
        start_url: '/index.html',
        icons: [{ src: '/images/icons/android-chrome-192x192.png' }],
      }),
    }

    await withDist(files, async (dist) => {
      await expect(
        checkDeployment({ base: BASE, dist, hostname: HOSTNAME }),
      ).resolves.toContainEqual(
        expect.stringContaining(
          '"/index.html" resolves to "https://vuepress.github.io/index.html"',
        ),
      )
    })
  })

  it('reports a missing build', async () => {
    await expect(
      checkDeployment({
        base: BASE,
        dist: path.join(os.tmpdir(), 'docs-deployment-missing'),
        hostname: HOSTNAME,
      }),
    ).resolves.toContainEqual(expect.stringContaining('build the docs first'))
  })
})
