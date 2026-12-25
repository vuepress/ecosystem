import { isLinkAbsolute } from '@vuepress/helper'

import type { AppManifest } from '../shared/index.js'
import type { PwaPluginOptions } from './options.js'

const appendBaseToLink = (base: string, link: string): string => {
  if (!isLinkAbsolute(link) || base === '/') return link

  // Keep the helper idempotent: a link that already carries the base must not
  // be prefixed again.
  if (link.startsWith(base)) return link

  return link.replace(/^\//u, base)
}

export const appendBaseToManifest = (
  base: string,
  manifest: AppManifest,
): AppManifest => {
  const result: AppManifest = { ...manifest }

  if (manifest.start_url)
    result.start_url = appendBaseToLink(base, manifest.start_url)

  if (manifest.scope) result.scope = appendBaseToLink(base, manifest.scope)

  if (manifest.icons) {
    result.icons = manifest.icons.map((icon) => ({
      ...icon,
      src: appendBaseToLink(base, icon.src),
    }))
  }

  if (manifest.shortcuts) {
    result.shortcuts = manifest.shortcuts.map((shortcut) => ({
      ...shortcut,
      icons:
        shortcut.icons?.map((icon) => ({
          ...icon,
          src: appendBaseToLink(base, icon.src),
        })) ?? [],
      url: appendBaseToLink(base, shortcut.url),
    }))
  }

  if (manifest.screenshots) {
    result.screenshots = manifest.screenshots.map((screenshot) => ({
      ...screenshot,
      src: appendBaseToLink(base, screenshot.src),
    }))
  }

  if (manifest.related_applications) {
    result.related_applications = manifest.related_applications.map(
      (application) => ({
        ...application,
        url: appendBaseToLink(base, application.url),
      }),
    )
  }

  return result
}

export const appendBase = (
  base: string,
  options: PwaPluginOptions,
): PwaPluginOptions => {
  const result: PwaPluginOptions = { ...options }

  if (options.favicon) result.favicon = appendBaseToLink(base, options.favicon)

  if (options.apple) {
    const apple = { ...options.apple }

    if (apple.icon) apple.icon = appendBaseToLink(base, apple.icon)

    if (apple.maskIcon) apple.maskIcon = appendBaseToLink(base, apple.maskIcon)

    result.apple = apple
  }

  if (options.manifest)
    result.manifest = appendBaseToManifest(base, options.manifest)

  return result
}
