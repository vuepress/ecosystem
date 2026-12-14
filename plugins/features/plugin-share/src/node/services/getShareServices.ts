import { isPlainObject, isString } from '@vuepress/helper'

import type {
  BuiltInShareService,
  SharePluginOptions,
  ShareServiceOptions,
} from '../../shared/index.js'
import { AVAILABLE_SERVICES, SHARE_CONFIG } from './config.js'

/**
 * Share services displayed by default
 *
 * 默认显示的分享服务
 */
export const DEFAULT_SHARE_SERVICES: BuiltInShareService[] = [
  'x',
  'facebook',
  'reddit',
  'telegram',
  'whatsapp',
  'email',
]

/**
 * Resolve the share services available to the client from plugin options
 *
 * Every built-in service is resolved when `services` is omitted, while custom
 * services are kept as provided. A later service overrides an earlier one with
 * the same name, so a custom service can replace a built-in one. Unknown
 * built-in names and invalid custom services are ignored.
 *
 * 从插件配置中解析客户端可用的分享服务
 *
 * 省略 `services`
 * 时会解析所有内置服务，自定义服务保持原样。同名时后面的服务会覆盖前面的服务，因此自定义服务可以替换内置服务。未知的内置服务名和无效的自定义服务会被忽略。
 *
 * @example
 *   getShareServices({ services: ['x', 'facebook'], xUserName: 'vuepress' })
 *
 * @param options - Plugin options / 插件配置
 * @returns Resolved share services / 解析后的分享服务
 */
export const getShareServices = (
  options: SharePluginOptions = {},
): ShareServiceOptions[] => {
  const services = options.services ?? AVAILABLE_SERVICES
  const result = new Map<string, ShareServiceOptions>()

  for (const service of services) {
    if (isString(service)) {
      if (service === 'x') {
        result.set(service, {
          name: service,
          ...SHARE_CONFIG.x,
          link: SHARE_CONFIG.x.link.replaceAll(
            '[x-user]',
            options.xUserName ?? '',
          ),
        })
      } else if (AVAILABLE_SERVICES.includes(service)) {
        result.set(service, { name: service, ...SHARE_CONFIG[service] })
      }
    } else if (
      isPlainObject<ShareServiceOptions>(service) &&
      isString(service.name) &&
      isString(service.link) &&
      isString(service.shape)
    ) {
      result.set(service.name, service)
    }
  }

  return [...result.values()]
}
