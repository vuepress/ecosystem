// oxlint-disable max-lines-per-function
import type { ExactLocaleConfig } from '@vuepress/helper/client'
import {
  escapeHtmlText,
  isLinkHttp,
  isPlainObject,
  isString,
  removeEndingSlash,
  useLocale,
} from '@vuepress/helper/client'
import { useEventListener } from '@vueuse/core'
import { computed, onMounted, watchEffect } from 'vue'
import { useFrontmatter, usePage } from 'vuepress/client'

import type {
  CopyrightPluginFrontmatter,
  CopyrightPluginLocaleData,
  CopyrightPluginPageData,
} from '../../shared/index.js'
import { resolveCopyrightFrontmatter } from '../../shared/index.js'
import type { CopyrightPluginClientOptions } from '../typings.js'

/**
 * Setup copyright functionality
 *
 * Adds the copyright info to the copied content and optionally disables copy or
 * selection, according to the page frontmatter and the client options.
 *
 * 设置版权功能
 *
 * 根据页面 frontmatter 与客户端选项，在复制的内容后追加版权信息，并可按需禁用复制或选择。
 *
 * @example
 *   import { setupCopyright } from '@vuepress/plugin-copyright/client'
 *
 *   setupCopyright(
 *     { global: true },
 *     {
 *       '/': {
 *         author: 'Author: :author',
 *         license: 'License: :license',
 *         link: 'Link: :link',
 *       },
 *     },
 *   )
 *
 * @param options - Copyright client options / 版权客户端选项
 * @param locales - Copyright locale config / 版权多语言配置
 */
export const setupCopyright = (
  options: CopyrightPluginClientOptions,
  locales: ExactLocaleConfig<CopyrightPluginLocaleData>,
): void => {
  const locale = useLocale(locales)
  const frontmatter = useFrontmatter<CopyrightPluginFrontmatter>()
  const page = usePage<CopyrightPluginPageData>()

  // `copyright` is the primary frontmatter key, and `copy` is its deprecated
  // alias, so both are resolved in one place
  const frontmatterConfig = computed(() =>
    resolveCopyrightFrontmatter(frontmatter.value),
  )

  const enabled = computed(
    () =>
      Boolean(frontmatterConfig.value) ||
      (frontmatterConfig.value !== false && options.global),
  )

  const frontmatterOptions = computed(() =>
    isPlainObject(frontmatterConfig.value) ? frontmatterConfig.value : null,
  )

  const disableCopy = computed(
    () => frontmatterOptions.value?.disableCopy ?? options.disableCopy ?? false,
  )

  const disableSelection = computed(() =>
    enabled.value
      ? (frontmatterOptions.value?.disableSelection ??
        options.disableSelection ??
        false)
      : false,
  )

  const maxLength = computed(() =>
    enabled.value
      ? (frontmatterOptions.value?.maxLength ?? options.maxLength ?? 0)
      : 0,
  )

  const triggerLength = computed(
    () =>
      frontmatterOptions.value?.triggerLength ?? options.triggerLength ?? 100,
  )

  const getLink = (canonical?: string): string =>
    canonical
      ? `${removeEndingSlash(
          isLinkHttp(canonical) ? canonical : `https://${canonical}`,
        )}${page.value.path}`
      : window.location.href

  const getCopyrightContent = (
    authorInfo?: string,
    licenseInfo?: string,
  ): string => {
    const { author, license, link } = locale.value
    const authorText = authorInfo ?? ''
    const licenseText = licenseInfo ?? ''

    return [
      // Use a replacer function so that `$` patterns in the values are not
      // treated as replacement patterns
      authorText ? author.replace(':author', () => authorText) : '',
      licenseText ? license.replace(':license', () => licenseText) : '',
      link.replace(':link', () => getLink(options.canonical)),
    ]
      .filter(Boolean)
      .join('\n')
  }

  const getCopyright = (): string => {
    if (isString(page.value.copyright)) {
      return page.value.copyright.replace(':link', () =>
        getLink(options.canonical),
      )
    }

    const { author, license } = page.value.copyright ?? {}

    return getCopyrightContent(
      author ?? options.author,
      license ?? options.license,
    )
  }

  const onCopy = (event: ClipboardEvent): void => {
    const selection = getSelection()

    if (selection && selection.rangeCount > 0) {
      const textRange = selection.getRangeAt(0)

      if (enabled.value) {
        const textLength = textRange.toString().length

        if (
          disableCopy.value ||
          (maxLength.value && textLength > maxLength.value)
        ) {
          event.preventDefault()
          return
        }

        if (textLength >= triggerLength.value) {
          event.preventDefault()

          const copyright = getCopyright()
          const node = document.createElement('div')
          const fragment = textRange.cloneContents()

          node.append(fragment)

          if (event.clipboardData) {
            event.clipboardData.setData(
              'text/html',
              `${node.innerHTML}<hr><div class="copyright">${escapeHtmlText(
                copyright,
              ).replaceAll('\n', '<br>')}</div>`,
            )
            event.clipboardData.setData(
              'text/plain',
              `${node.textContent || ''}\n------\n${copyright}`,
            )
          }
        }
      }
    }
  }

  onMounted(() => {
    const appElement = document.querySelector<HTMLDivElement>('#app')

    if (!appElement) return

    useEventListener(appElement, 'copy', onCopy)

    watchEffect(() => {
      // Clear the inline style instead of enabling it, so that the selection
      // styling of the site is not overridden
      appElement.style.userSelect = disableSelection.value ? 'none' : ''
    })
  })
}
