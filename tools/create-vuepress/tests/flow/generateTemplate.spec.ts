import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

import { describe, expect, it, vi } from 'vitest'

import {
  generateTemplate,
  getWorkflowContent,
} from '../../src/flow/generateTemplate.js'
import { en } from '../../src/i18n/en.js'

const { confirmMock } = vi.hoisted(() => ({
  confirmMock: vi.fn<() => Promise<boolean>>(() => Promise.resolve(false)),
}))

vi.mock(import('@inquirer/prompts'), () => ({ confirm: confirmMock }))

const createTargetDir = (): string =>
  mkdtempSync(path.join(tmpdir(), 'create-vuepress-'))

// the blog layouts wrap the layout of the theme, so they have to use the theme
// the page is rendered with, and fill a slot the theme forwards on a page
const expectDefaultThemeBlogLayout = (layout: string): void => {
  expect(layout).toContain("import theme from '@vuepress/theme-default/client'")
  expect(layout).toContain('const ParentLayout = theme.Layout')
  expect(layout).toContain('<template #page-top>')
  expect(layout).not.toContain('@vuepress/theme-classic')
}

// the guide of the generated site links to the pages of the theme it is built on
const expectDefaultThemeGuide = (guide: string): void => {
  expect(guide).toContain('`.vuepress/styles/index.css`')
  expect(guide).toContain('/themes/default/styles.html#custom-styles')
  expect(guide).not.toContain('style-file')
}

describe(generateTemplate, () => {
  it('should scaffold the docs preset and inject the vite bundler', async () => {
    confirmMock.mockResolvedValue(false)

    const targetDirPath = createTargetDir()

    try {
      await generateTemplate({
        bundler: 'vite',
        lang: 'en',
        locale: en,
        packageManager: 'npm',
        preset: 'docs',
        targetDirPath,
        theme: '@vuepress/theme-default',
      })

      const config = readFileSync(
        path.join(targetDirPath, 'docs/.vuepress/config.js'),
        'utf-8',
      )

      expect(config).toContain(
        "import { viteBundler } from '@vuepress/bundler-vite'",
      )
      // the docs template ships the default theme
      expect(config).toContain(
        "import { defaultTheme } from '@vuepress/theme-default'",
      )
      expect(config).toContain('theme: defaultTheme(')
      expect(config).toContain('bundler: viteBundler(),')

      expect(existsSync(path.join(targetDirPath, 'docs/README.md'))).toBe(true)
      expect(existsSync(path.join(targetDirPath, 'docs/get-started.md'))).toBe(
        true,
      )

      // No workflow is generated when the user declines it.
      expect(
        existsSync(
          path.join(targetDirPath, '.github/workflows/deploy-docs.yml'),
        ),
      ).toBe(false)
    } finally {
      rmSync(targetDirPath, { force: true, recursive: true })
    }
  })

  it('should inject the webpack bundler when requested', async () => {
    confirmMock.mockResolvedValue(false)

    const targetDirPath = createTargetDir()

    try {
      await generateTemplate({
        bundler: 'webpack',
        lang: 'en',
        locale: en,
        packageManager: 'npm',
        preset: 'docs',
        targetDirPath,
        theme: '@vuepress/theme-default',
      })

      const config = readFileSync(
        path.join(targetDirPath, 'docs/.vuepress/config.js'),
        'utf-8',
      )

      expect(config).toContain(
        "import { webpackBundler } from '@vuepress/bundler-webpack'",
      )
      expect(config).toContain('bundler: webpackBundler(),')
    } finally {
      rmSync(targetDirPath, { force: true, recursive: true })
    }
  })

  it('should generate a pnpm deployment workflow when accepted', async () => {
    confirmMock.mockResolvedValue(true)

    const targetDirPath = createTargetDir()

    try {
      await generateTemplate({
        bundler: 'vite',
        lang: 'en',
        locale: en,
        packageManager: 'pnpm',
        preset: 'docs',
        targetDirPath,
        theme: '@vuepress/theme-default',
      })

      const workflow = readFileSync(
        path.join(targetDirPath, '.github/workflows/deploy-docs.yml'),
        'utf-8',
      )

      // `pnpm/setup` installs pnpm, the Node.js runtime and the dependencies
      // in a single step, like the workflow of this repository
      expect(workflow).toContain('pnpm/setup@v3')
      expect(workflow).toContain('runtime: node@24')
      expect(workflow).toContain('require-lockfile: true')
      expect(workflow).not.toContain('pnpm/action-setup')
      expect(workflow).not.toContain('actions/setup-node')
      expect(workflow).not.toContain('pnpm install --frozen-lockfile')
      expect(workflow).toContain('pnpm run docs:build')
    } finally {
      rmSync(targetDirPath, { force: true, recursive: true })
    }
  })

  it('should warn when the pinned pnpm is older than 11', async () => {
    confirmMock.mockResolvedValue(true)

    const targetDirPath = createTargetDir()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      writeFileSync(
        path.join(targetDirPath, 'package.json'),
        JSON.stringify({ packageManager: 'pnpm@10.15.0' }),
        'utf-8',
      )

      await generateTemplate({
        bundler: 'vite',
        lang: 'en',
        locale: en,
        packageManager: 'pnpm',
        preset: 'docs',
        targetDirPath,
        theme: '@vuepress/theme-default',
      })

      // `pnpm/setup` would reject the pinned major version on CI
      expect(warn).toHaveBeenCalledWith(en.hint.pnpmSetup('10'))
    } finally {
      warn.mockRestore()
      rmSync(targetDirPath, { force: true, recursive: true })
    }
  })

  it('should not warn when the pinned pnpm is supported', async () => {
    confirmMock.mockResolvedValue(true)

    const targetDirPath = createTargetDir()
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    try {
      writeFileSync(
        path.join(targetDirPath, 'package.json'),
        JSON.stringify({ packageManager: 'pnpm@12.25.1' }),
        'utf-8',
      )

      await generateTemplate({
        bundler: 'vite',
        lang: 'en',
        locale: en,
        packageManager: 'pnpm',
        preset: 'docs',
        targetDirPath,
        theme: '@vuepress/theme-default',
      })

      expect(warn).not.toHaveBeenCalled()
    } finally {
      warn.mockRestore()
      rmSync(targetDirPath, { force: true, recursive: true })
    }
  })

  it('should not add a pnpm setup step for npm', async () => {
    confirmMock.mockResolvedValue(true)

    const targetDirPath = createTargetDir()

    try {
      await generateTemplate({
        bundler: 'vite',
        lang: 'en',
        locale: en,
        packageManager: 'npm',
        preset: 'docs',
        targetDirPath,
        theme: '@vuepress/theme-default',
      })

      const workflow = readFileSync(
        path.join(targetDirPath, '.github/workflows/deploy-docs.yml'),
        'utf-8',
      )

      expect(workflow).not.toContain('pnpm/setup@v3')
      expect(workflow).toContain('cache: npm')
      expect(workflow).toContain('npm ci')
    } finally {
      rmSync(targetDirPath, { force: true, recursive: true })
    }
  })

  it('should write the docs template against the default theme', async () => {
    confirmMock.mockResolvedValue(false)

    const targetDirPath = createTargetDir()

    try {
      await generateTemplate({
        bundler: 'vite',
        lang: 'en',
        locale: en,
        packageManager: 'npm',
        preset: 'docs',
        targetDirPath,
        theme: '@vuepress/theme-default',
      })

      const readme = readFileSync(
        path.join(targetDirPath, 'docs/README.md'),
        'utf-8',
      )

      // the classic home key is deprecated in the default theme
      expect(readme).toContain('type: home')
      expect(readme).toContain('/themes/default/frontmatter.html#home-page')

      const getStarted = readFileSync(
        path.join(targetDirPath, 'docs/get-started.md'),
        'utf-8',
      )

      // the default theme reads a plain CSS user style
      expect(getStarted).toContain('`.vuepress/styles/index.css`')
      expect(getStarted).toContain('/themes/default/config.html#navbar')
      expect(getStarted).toContain('/themes/default/styles.html#custom-styles')
    } finally {
      rmSync(targetDirPath, { force: true, recursive: true })
    }
  })

  it('should switch the docs config to the classic theme', async () => {
    confirmMock.mockResolvedValue(false)

    const targetDirPath = createTargetDir()

    try {
      await generateTemplate({
        bundler: 'vite',
        lang: 'en',
        locale: en,
        packageManager: 'npm',
        preset: 'docs',
        targetDirPath,
        theme: '@vuepress/theme-classic',
      })

      const config = readFileSync(
        path.join(targetDirPath, 'docs/.vuepress/config.js'),
        'utf-8',
      )

      expect(config).toContain(
        "import { classicTheme } from '@vuepress/theme-classic'",
      )
      expect(config).toContain('theme: classicTheme(')
      expect(config).not.toContain('@vuepress/theme-default')

      // the classic theme needs the deprecated home key and resolves the user
      // style and the documentation links differently
      const readme = readFileSync(
        path.join(targetDirPath, 'docs/README.md'),
        'utf-8',
      )

      expect(readme).toContain('home: true')
      expect(readme).toContain('/themes/classic/frontmatter.html#home-page')

      const getStarted = readFileSync(
        path.join(targetDirPath, 'docs/get-started.md'),
        'utf-8',
      )

      expect(getStarted).toContain('`.vuepress/styles/index.scss`')
      expect(getStarted).toContain('/themes/classic/config.html#navbar')
      expect(getStarted).toContain('/themes/classic/styles.html#style-file')
    } finally {
      rmSync(targetDirPath, { force: true, recursive: true })
    }
  })

  it('should keep the classic theme for the blog preset', async () => {
    confirmMock.mockResolvedValue(false)

    const targetDirPath = createTargetDir()

    try {
      await generateTemplate({
        bundler: 'vite',
        lang: 'en',
        locale: en,
        packageManager: 'npm',
        preset: 'blog',
        targetDirPath,
        theme: '@vuepress/theme-classic',
      })

      const config = readFileSync(
        path.join(targetDirPath, 'docs/.vuepress/config.js'),
        'utf-8',
      )

      expect(config).toContain(
        "import { classicTheme } from '@vuepress/theme-classic'",
      )
      expect(config).toContain('theme: classicTheme(')
      expect(config.match(/sidebar: false/gu)).toHaveLength(6)

      const articleLayout = readFileSync(
        path.join(targetDirPath, 'docs/.vuepress/layouts/Article.vue'),
        'utf-8',
      )

      expect(articleLayout).toContain(
        "from '@vuepress/theme-classic/layouts/Layout.vue'",
      )
      expect(articleLayout).toContain('<template #page>')

      const readme = readFileSync(
        path.join(targetDirPath, 'docs/README.md'),
        'utf-8',
      )

      expect(readme).toContain('home: true')
      expect(readme).toContain('/themes/classic/')
    } finally {
      rmSync(targetDirPath, { force: true, recursive: true })
    }
  })

  it('should use the default theme for the blog preset', async () => {
    confirmMock.mockResolvedValue(false)

    const targetDirPath = createTargetDir()

    try {
      await generateTemplate({
        bundler: 'vite',
        lang: 'en',
        locale: en,
        packageManager: 'npm',
        preset: 'blog',
        targetDirPath,
        theme: '@vuepress/theme-default',
      })

      const config = readFileSync(
        path.join(targetDirPath, 'docs/.vuepress/config.js'),
        'utf-8',
      )

      expect(config).toContain(
        "import { defaultTheme } from '@vuepress/theme-default'",
      )
      expect(config).toContain('theme: defaultTheme(')
      expect(config).not.toContain('theme-classic')

      // every generated list is a `type: page` page, so the page slots of the
      // theme render and the layouts below get a page to fill
      expect(config.match(/type: 'page'/gu)).toHaveLength(6)
      expect(config).not.toContain('sidebar: false')
      expect(config).toContain("frontmatter.type !== 'home'")

      for (const name of ['Article', 'Category', 'Tag', 'Timeline']) {
        expectDefaultThemeBlogLayout(
          readFileSync(
            path.join(targetDirPath, `docs/.vuepress/layouts/${name}.vue`),
            'utf-8',
          ),
        )
      }

      expect(
        existsSync(path.join(targetDirPath, 'docs/.vuepress/styles/index.css')),
      ).toBe(true)

      expectDefaultThemeGuide(
        readFileSync(path.join(targetDirPath, 'docs/get-started.md'), 'utf-8'),
      )
    } finally {
      rmSync(targetDirPath, { force: true, recursive: true })
    }
  })
})

describe(getWorkflowContent, () => {
  it('should install Yarn before setting up Node.js', () => {
    const workflow = getWorkflowContent('yarn', 'en', '1.22.22')

    expect(workflow).toContain(
      '      - name: Install Yarn\n' +
        '        run: npm install -g yarn@1.22.22\n\n' +
        '      - name: Setup Node.js',
    )
    expect(workflow).toContain('cache: yarn')
    expect(workflow).toContain('yarn install --frozen-lockfile')
    // `setup-node` resolves the Yarn cache from the binary on PATH, so the
    // pinned Yarn version has to be installed before the cache is computed.
    expect(workflow.indexOf('npm install -g yarn@1.22.22')).toBeLessThan(
      workflow.indexOf('cache: yarn'),
    )
  })

  it('should install Yarn Berry from its CLI package', () => {
    const workflow = getWorkflowContent('yarn', 'en', '4.5.0')

    // `yarn` on npm only ships Yarn Classic, so Yarn Berry comes from
    // `@yarnpkg/cli-dist`
    expect(workflow).toContain('npm install -g @yarnpkg/cli-dist@4.5.0')
    expect(workflow).not.toContain('npm install -g yarn@4')
    expect(workflow).toContain('cache: yarn')
  })

  it('should install Yarn Classic when the pinned version is unknown', () => {
    expect(getWorkflowContent('yarn', 'en')).toContain('npm install -g yarn@1')
  })

  it('should not use Corepack for any package manager', () => {
    const npmWorkflow = getWorkflowContent('npm', 'en')

    expect(npmWorkflow).toContain('cache: npm')
    expect(npmWorkflow).not.toContain('npm install -g yarn')
    expect(npmWorkflow).not.toContain('corepack')

    // `pnpm/setup` installs the runtime itself, so there is no `setup-node`
    // step to cache for
    expect(getWorkflowContent('pnpm', 'en')).not.toContain('corepack')
    expect(getWorkflowContent('yarn', 'en', '1.22.22')).not.toContain(
      'corepack',
    )
  })
})
