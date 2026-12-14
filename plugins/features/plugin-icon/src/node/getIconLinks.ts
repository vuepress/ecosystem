import {
  endsWith,
  isArray,
  isLinkAbsolute,
  isLinkHttp,
  isString,
} from '@vuepress/helper'

import {
  isFontAwesomeAssets,
  isFontAwesomeLink,
  isIconifyAssets,
} from './getAssetsType.js'
import type { OfflineIconType } from './offline.js'
import type { IconAsset } from './options.js'
import { logger } from './utils.js'

export interface LinkInfo {
  type: 'script' | 'style'
  content: string
}

const getFontAwesomeCDNLink = (type: string): string =>
  `https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@7/js/${type}.min.js`

const getFontAwesomeLink = (link: string): LinkInfo => ({
  type: 'script',
  content: `\
useScriptTag(
  ${JSON.stringify(link)},
  () => {},
  { attrs: { "data-auto-replace-svg": "nest" } }
);
`,
})

const getIconLink = (asset?: string): LinkInfo[] => {
  if (isString(asset)) {
    if (asset === 'fontawesome') {
      return ['solid', 'regular', 'fontawesome']
        .map((type) => getFontAwesomeCDNLink(type))
        .map((link) => getFontAwesomeLink(link))
    }

    if (asset === 'fontawesome-with-brands') {
      return ['all']
        .map((type) => getFontAwesomeCDNLink(type))
        .map((link) => getFontAwesomeLink(link))
    }

    if (asset === 'iconify') {
      return [
        {
          type: 'script',
          content: `\
useScriptTag(${JSON.stringify('https://cdn.jsdelivr.net/npm/iconify-icon@2')});\
`,
        },
      ]
    }

    const actualLink = isLinkHttp(asset)
      ? asset
      : isLinkAbsolute(asset)
        ? asset
        : `//${asset}`

    if (endsWith(actualLink, '.css')) {
      // the URL is embedded in a CSS string, where the JSON escaped form of a
      // string is valid as well, so the generated CSS cannot break out
      const css = `\n@import url(${JSON.stringify(actualLink)});\n`

      return [
        {
          type: 'style',
          content: `useStyleTag(${JSON.stringify(css)});`,
        },
      ]
    }

    if (endsWith(actualLink, '.js')) {
      if (isFontAwesomeLink(actualLink)) return [getFontAwesomeLink(actualLink)]

      return [
        {
          type: 'script',
          content: `useScriptTag(${JSON.stringify(actualLink)});`,
        },
      ]
    }

    logger.error(`Can not recognize icon link: "${asset}"`)
  }

  return []
}

export const getIconLinks = (
  assets: IconAsset = 'iconify',
  offlineType?: OfflineIconType,
): LinkInfo[] =>
  (isArray(assets) ? assets : [assets]).flatMap((item) => {
    // the icons of the offline mode are bundled locally, their CDN assets
    // would load a second icon library
    if (offlineType === 'fontawesome' && isFontAwesomeAssets(item)) return []
    if (offlineType === 'iconify' && isIconifyAssets(item)) return []

    return getIconLink(item)
  })
