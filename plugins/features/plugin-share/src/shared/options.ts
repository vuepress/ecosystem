import type { ShareService } from './share.js'

/**
 * Options of `@vuepress/plugin-share`
 *
 * `@vuepress/plugin-share` 的配置
 */
export interface SharePluginOptions {
  /**
   * Share services available to the client
   *
   * A built-in service is selected by its name, while a custom service is
   * provided as an object with `name`, `link` and `shape`. Only the listed
   * services are shipped to the client and can be selected by name; a custom
   * service passed directly to the `services` prop still renders. Restricting
   * the list also shrinks the payload injected into the client.
   *
   * 客户端可用的分享服务
   *
   * 内置服务通过名称选择，自定义服务通过包含 `name`、`link` 与 `shape` 的对象提供。只有列表中的服务会被发送到客户端，
   * 并且可以按名称选择；直接传给 `services` 属性的自定义服务对象仍然可以渲染。限制该列表也会减小注入客户端的产物。
   *
   * @default All built-in services / 所有内置服务
   */
  services?: ShareService[]

  /**
   * Share service names displayed by default
   *
   * It is the default value of the `services` prop of the `Share` component.
   * Names that are not available in `services` are ignored with a warning.
   *
   * 默认显示的分享服务名称
   *
   * 它是 `Share` 组件 `services` 属性的默认值。不在 `services` 中可用的名称会被忽略并给出警告。
   *
   * @default ['x', 'facebook', 'reddit', 'telegram', 'whatsapp', 'email']
   */
  defaultServices?: string[]

  /**
   * X user name to mention
   *
   * It is appended to the share link as the `via` parameter of the `x` service.
   *
   * 要提及的 X 用户名
   *
   * 它会作为 `via` 参数添加到 `x` 服务的分享链接中。
   */
  xUserName?: string
}
