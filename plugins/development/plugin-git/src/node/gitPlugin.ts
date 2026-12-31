import { addViteSsrNoExternal, getFullLocaleConfig } from '@vuepress/helper'
import type { Page, Plugin } from 'vuepress/core'
import { isPlainObject } from 'vuepress/shared'
import { path } from 'vuepress/utils'

import type {
  GitPluginFrontmatter,
  GitPluginPageData,
} from '../shared/index.js'
import { gitLocaleInfo } from './locales.js'
import type { GitPluginOptions } from './options.js'
import { prepareClientConfigFile } from './prepareClientConfigFile.js'
import { resolveChangelog } from './resolveChangelog.js'
import { resolveContributors } from './resolveContributors.js'
import {
  PLUGIN_NAME,
  checkGitRepo,
  clearGitRepoRootCache,
  getCommits,
  inferGitProvider,
  injectGitOptions,
} from './utils/index.js'

/**
 * Git plugin
 *
 * Git 插件
 *
 * @example
 *   import { gitPlugin } from '@vuepress/plugin-git'
 *
 *   export default {
 *     plugins: [
 *       gitPlugin({
 *         createdTime: true,
 *         updatedTime: true,
 *         contributors: true,
 *         changelog: false,
 *       }),
 *     ],
 *   }
 */
export const gitPlugin =
  ({
    createdTime = true,
    updatedTime = true,
    contributors = true,
    changelog = false,
    filter,
    // oxlint-disable-next-line typescript/no-deprecated
    transformContributors,
    locales = {},
  }: GitPluginOptions = {}): Plugin =>
  (app) => {
    if (transformContributors) {
      // oxlint-disable-next-line no-console
      console.warn(
        `${PLUGIN_NAME}: The \`transformContributors\` option is deprecated and will be removed in 2.0 stable. It is kept until the 2.0 rc series ends. Use \`contributors.transform\` instead.`,
      )
    }

    const cwd = app.dir.source()
    const isGitRepo = checkGitRepo(cwd)
    const gitProvider = isGitRepo ? inferGitProvider(cwd) : null

    // a page may enable a feature through its frontmatter even when the
    // plugin option is disabled, so the flags are collected while the pages
    // are extended and read when the client config is prepared later
    let isChangelogEnabled = Boolean(changelog)
    let isContributorsEnabled = Boolean(contributors)

    return {
      name: PLUGIN_NAME,

      define: () => ({
        __GIT_CHANGELOG__: isChangelogEnabled,
        __GIT_CONTRIBUTORS__: isContributorsEnabled,
        __GIT_LOCALES__: getFullLocaleConfig({
          app,
          name: PLUGIN_NAME,
          default: gitLocaleInfo,
          config: locales,
        }),
        __GIT_OPTIONS__: injectGitOptions(
          gitProvider,
          isChangelogEnabled ? changelog || true : false,
        ),
      }),

      extendsBundlerOptions: (bundlerOptions, bundlerApp) => {
        addViteSsrNoExternal(bundlerOptions, bundlerApp, '@vuepress/helper')
      },

      extendsPage: async (
        page: Page<GitPluginPageData, GitPluginFrontmatter>,
      ) => {
        page.data.git = {}

        const { filePathRelative } = page

        if (!isGitRepo || filePathRelative == null) return

        if (filter && !filter(page)) return

        const { frontmatter } = page
        const pageContributors = frontmatter.contributors ?? contributors
        const pageChangelog = frontmatter.changelog ?? changelog

        if (pageContributors) isContributorsEnabled = true
        if (pageChangelog) isChangelogEnabled = true

        // skip if all features are disabled
        if (!pageContributors && !pageChangelog && !createdTime && !updatedTime)
          return

        const filePaths = [
          filePathRelative,
          ...(page.frontmatter.gitInclude ?? []).map((item) =>
            path.join(filePathRelative, '..', item),
          ),
        ]

        const commits = await getCommits(filePaths, cwd, {
          contributors: pageContributors !== false,
          changelog: pageChangelog,
          createdTime,
        })

        if (commits.length === 0) return

        if (createdTime)
          page.data.git.createdTime = commits[commits.length - 1].time

        if (updatedTime) page.data.git.updatedTime = commits[0].time

        // clone the user options, so that injecting the default transform
        // does not mutate the object passed by the caller
        const contributorsOptions = isPlainObject(contributors)
          ? { ...contributors }
          : {}

        if (pageContributors) {
          contributorsOptions.transform ??= transformContributors
          page.data.git.contributors = resolveContributors(
            commits,
            gitProvider,
            contributorsOptions,
            Array.isArray(frontmatter.contributors)
              ? frontmatter.contributors
              : [],
          )
        }

        if (pageChangelog) {
          const changelogOptions = isPlainObject(changelog) ? changelog : {}

          page.data.git.changelog = resolveChangelog(
            app,
            commits,
            changelogOptions,
            contributorsOptions.info ?? [],
          )
        }
      },

      // remove `gitInclude` from frontmatter
      onInitialized: () => {
        app.pages.forEach((page) => {
          delete page.frontmatter.gitInclude
        })
      },

      onPrepared: () => {
        clearGitRepoRootCache()
      },

      clientConfigFile: () =>
        prepareClientConfigFile(app, {
          changelog: isChangelogEnabled,
          contributors: isContributorsEnabled,
        }),
    }
  }
