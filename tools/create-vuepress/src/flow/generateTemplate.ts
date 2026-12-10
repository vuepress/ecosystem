/* oxlint-disable no-console */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import { confirm } from '@inquirer/prompts'

import { CLASSIC_THEME } from '../config/index.js'
import type { OfficialTheme } from '../config/index.js'
import type { CreateLocaleOptions, Lang } from '../i18n/index.js'
import type { PackageManager } from '../utils/index.js'
import { copy, ensureDirExistSync } from '../utils/index.js'

const packageJsonPath = fileURLToPath(
  import.meta.resolve('create-vuepress/package.json'),
)
const templateFolder = path.join(path.dirname(packageJsonPath), './template')

// Version of the package manager pinned in the generated package.json
const getPinnedVersion = (
  targetDirPath: string,
  packageManager: PackageManager,
): string | undefined => {
  try {
    const content = readFileSync(
      path.join(targetDirPath, 'package.json'),
      'utf-8',
    )
    const { packageManager: pinned } = JSON.parse(content) as {
      packageManager?: string
    }

    if (!pinned) return undefined

    const [name, version] = pinned.split('@')

    return name === packageManager ? version : undefined
  } catch {
    return undefined
  }
}

// Major version of the pinned pnpm, or 0 when it cannot be determined
const getPinnedPnpmMajor = (targetDirPath: string): number => {
  const version = getPinnedVersion(targetDirPath, 'pnpm')

  return Number(version?.split('.')[0]) || 0
}

// The package that provides the Yarn binary: Yarn Classic is published as
// `yarn`, while Yarn Berry only ships `yarn` up to 2.x, so later versions come
// from the `@yarnpkg/cli-dist` package
const getYarnPackage = (version: string): string =>
  version.split('.')[0] === '1'
    ? `yarn@${version}`
    : `@yarnpkg/cli-dist@${version}`

// Steps that prepare the package manager and the runtime
const getSetupSteps = (
  packageManager: PackageManager,
  lang: Lang,
  yarnVersion?: string,
): string => {
  // `pnpm/setup` installs pnpm, the Node.js runtime and the dependencies at once
  if (packageManager === 'pnpm') {
    return `      - name: ${lang === 'zh' ? '设置 pnpm' : 'Setup pnpm'}
        uses: pnpm/setup@v3
        with:
          runtime: node@24
          require-lockfile: true`
  }

  const nodeSetup = `      - name: ${lang === 'zh' ? '设置 Node.js' : 'Setup Node.js'}
        uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: ${packageManager}`

  if (packageManager === 'npm') return nodeSetup

  // `setup-node` resolves the Yarn cache from the binary on PATH, so Yarn has
  // to be installed before the cache is computed. The pinned version is
  // installed straight from npm.
  return `      - name: ${lang === 'zh' ? '安装 Yarn' : 'Install Yarn'}
        run: npm install -g ${yarnVersion ? getYarnPackage(yarnVersion) : 'yarn@1'}

${nodeSetup}`
}

const getInstallStep = (
  packageManager: PackageManager,
  lang: Lang,
): string => `      - name: ${lang === 'zh' ? '安装依赖' : 'Install Deps'}
        run: ${
          packageManager === 'npm'
            ? 'npm ci'
            : `${packageManager} install --frozen-lockfile`
        }`

// Steps between the checkout and the docs build
const getSteps = (
  packageManager: PackageManager,
  lang: Lang,
  yarnVersion?: string,
): string =>
  packageManager === 'pnpm'
    ? // `pnpm/setup` has already installed the dependencies
      getSetupSteps(packageManager, lang, yarnVersion)
    : `${getSetupSteps(packageManager, lang, yarnVersion)}

${getInstallStep(packageManager, lang)}`

export const getWorkflowContent = (
  packageManager: PackageManager,
  lang: Lang,
  yarnVersion?: string,
): string =>
  `
name: ${lang === 'zh' ? '部署文档' : 'Deploy Docs'}

on:
  push:
    branches:
      # ${
        lang === 'zh'
          ? '确保这是你正在使用的分支名称'
          : 'make sure this is the branch you are using'
      }
      - main

permissions:
  contents: write

jobs:
  deploy-gh-pages:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v7
        with:
          fetch-depth: 0
          # ${
            lang === 'zh'
              ? '如果你文档需要 Git 子模块，取消注释下一行'
              : 'if your docs needs submodules, uncomment the following line'
          }
          # submodules: true

${getSteps(packageManager, lang, yarnVersion)}

      - name: ${lang === 'zh' ? '构建文档' : 'Build Docs'}
        env:
          NODE_OPTIONS: --max_old_space_size=8192
        run: |-
          ${packageManager} run docs:build
          > docs/.vuepress/dist/.nojekyll

      - name: ${lang === 'zh' ? '部署文档' : 'Deploy Docs'}
        uses: JamesIves/github-pages-deploy-action@v4
        with:
          # ${
            lang === 'zh'
              ? '这是文档部署到的分支名称'
              : 'This is the branch where the docs are deployed to'
          }
          branch: gh-pages
          folder: docs/.vuepress/dist
`

// Restore the classic-theme wording of the docs template, which ships the
// default theme: the home frontmatter key, the user style extension and the
// documentation links
const patchDocsTemplate = (targetDirPath: string): void => {
  const docsDir = path.join(targetDirPath, 'docs')

  const readmePath = path.join(docsDir, 'README.md')

  writeFileSync(
    readmePath,
    readFileSync(readmePath, 'utf-8')
      .replace(/^type: home$/mu, 'home: true')
      .replaceAll('/themes/default/', '/themes/classic/'),
    'utf-8',
  )

  const getStartedPath = path.join(docsDir, 'get-started.md')

  writeFileSync(
    getStartedPath,
    readFileSync(getStartedPath, 'utf-8')
      .replaceAll('@vuepress/theme-default', '@vuepress/theme-classic')
      .replaceAll('/themes/default/', '/themes/classic/')
      .replace('styles/index.css', 'styles/index.scss')
      .replace('styles.html#custom-styles', 'styles.html#style-file'),
    'utf-8',
  )
}

interface GenerateTemplateOptions {
  targetDirPath: string
  lang: Lang
  packageManager: PackageManager
  locale: CreateLocaleOptions
  preset: 'blog' | 'docs'
  bundler: 'vite' | 'webpack'
  theme: OfficialTheme
}

export const generateTemplate = async ({
  targetDirPath,
  packageManager,
  lang,
  locale,
  preset,
  bundler,
  theme,
}: GenerateTemplateOptions): Promise<void> => {
  const enableWorkflow = await confirm({
    message: locale.question.workflow,
    default: true,
  })

  console.info(locale.flow.generateTemplate)

  // the classic theme ships its own blog layout, so each theme keeps a template
  const templateName =
    preset === 'blog' && theme === CLASSIC_THEME ? 'blog-classic' : preset

  // copy template
  copy(
    path.join(templateFolder, templateName),
    path.join(targetDirPath, 'docs'),
  )

  const configFilePath = path.join(targetDirPath, 'docs/.vuepress/config.js')

  const content = readFileSync(configFilePath, 'utf-8')

  // the templates ship the default theme, and the classic theme shares the
  // same config shape (`logo` and `navbar`)
  const themeName = theme === CLASSIC_THEME ? 'classicTheme' : 'defaultTheme'

  writeFileSync(
    configFilePath,
    content
      .replace(
        /^import \{ \w+Theme \} from '@vuepress\/theme-(?:default|classic)'$/mu,
        `import { ${themeName} } from '${theme}'`,
      )
      .replace(/theme: \w+Theme\(/u, `theme: ${themeName}(`)
      .replace(
        /\n\nexport default defineUserConfig\(\{/u,
        `\nimport { ${bundler}Bundler } from '@vuepress/bundler-${bundler}'\n\nexport default defineUserConfig({`,
      )
      .replace(/\}\)\n$/u, `\n  bundler: ${bundler}Bundler(),\n})\n`),
    'utf-8',
  )

  // the docs template ships the default theme
  if (preset === 'docs' && theme === CLASSIC_THEME)
    patchDocsTemplate(targetDirPath)

  if (enableWorkflow) {
    const workflowDir = path.join(targetDirPath, '.github/workflows')

    ensureDirExistSync(workflowDir)

    writeFileSync(
      path.join(workflowDir, 'deploy-docs.yml'),
      getWorkflowContent(
        packageManager,
        lang,
        packageManager === 'yarn'
          ? getPinnedVersion(targetDirPath, 'yarn')
          : undefined,
      ),
      'utf-8',
    )

    // `pnpm/setup` only installs pnpm 11+, so a project pinned to an older
    // pnpm is told about the mismatch instead of failing on CI
    if (packageManager === 'pnpm') {
      const pnpmMajor = getPinnedPnpmMajor(targetDirPath)

      if (pnpmMajor > 0 && pnpmMajor < 11)
        console.warn(locale.hint.pnpmSetup(String(pnpmMajor)))
    }
  }
}
