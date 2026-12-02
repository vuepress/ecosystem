import {
  Logger,
  addViteSsrExternal,
  deepAssign,
  entries,
  fromEntries,
  getFullLocaleConfig,
} from '@vuepress/helper'
import type { DefaultLocaleInfo, DefaultLocaleInfoItem } from '@vuepress/helper'
import type { Plugin } from 'vuepress'
import { colors, getDirname, path } from 'vuepress/utils'

import type {
  MeiliSearchDocSearchLocaleOptions,
  MeiliSearchOptions,
} from '../shared/index.js'
import { localeInfo } from './locales.js'

export type MeiliSearchPluginOptions = MeiliSearchOptions

const __dirname = getDirname(import.meta.url)

const PLUGIN_NAME = '@vuepress/plugin-meilisearch'

const logger = new Logger(PLUGIN_NAME)

type LocaleOptions = Partial<MeiliSearchDocSearchLocaleOptions>

const defaultLocaleOptions: DefaultLocaleInfo<LocaleOptions> = localeInfo.map<
  DefaultLocaleInfoItem<LocaleOptions>
>(([langs, translations]) => [langs, { translations }])

export const meilisearchPlugin =
  ({
    locales = {},
    translations: rootTranslations,
    ...options
  }: MeiliSearchPluginOptions): Plugin =>
  (app) => {
    if (!options.host || !options.apiKey || !options.indexUid) {
      logger.error(
        `${colors.cyan('host')}, ${colors.cyan('apiKey')} and ${colors.cyan('indexUid')} options are required!`,
      )

      return { name: PLUGIN_NAME }
    }

    return {
      name: PLUGIN_NAME,

      define: {
        __ML_SEARCH_LOCALES__: getFullLocaleConfig<LocaleOptions>({
          app,
          name: PLUGIN_NAME,
          default: defaultLocaleOptions,
          config: fromEntries(
            entries({
              ...locales,
              '/': {
                ...locales['/'],
                translations: deepAssign(
                  {},
                  rootTranslations ?? {},
                  locales['/']?.translations ?? {},
                ),
              },
            }).map(([localePath, localeOptions]) => [
              localePath,
              {
                ...localeOptions,
                translations: localeOptions.translations ?? {},
              },
            ]),
          ),
        }),
        __ML_SEARCH_OPTIONS__: options,
      },

      extendsBundlerOptions: (bundlerOptions) => {
        addViteSsrExternal(bundlerOptions, app, 'meilisearch-docsearch')
      },

      clientConfigFile: path.resolve(__dirname, '../client/config.js'),
    }
  }
