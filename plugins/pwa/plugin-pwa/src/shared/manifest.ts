/**
 * @see https://www.w3.org/TR/mediaqueries-5/#display-mode
 *
 * The display mode of a web application
 *
 * Web 应用的显示模式
 */
export type DisplayMode = 'browser' | 'fullscreen' | 'minimal-ui' | 'standalone'

/**
 * @see https://github.com/w3c/manifest/wiki/Categories
 *
 * Categories of the web application
 *
 * Web 应用的分类
 */
export type ManifestCategory =
  | 'books'
  | 'business'
  | 'education'
  | 'entertainment'
  | 'finance'
  | 'fitness'
  | 'food'
  | 'games'
  | 'government'
  | 'health'
  | 'kids'
  | 'lifestyle'
  | 'magazines'
  | 'medical'
  | 'music'
  | 'navigation'
  | 'news'
  | 'personalization'
  | 'photo'
  | 'politics'
  | 'productivity'
  | 'security'
  | 'shopping'
  | 'social'
  | 'sports'
  | 'travel'
  | 'utilities'
  | 'weather'

/**
 * @see https://www.w3.org/TR/screen-orientation/#dom-orientationlocktype
 *
 * The screen orientation of a web application
 *
 * Web 应用的屏幕方向
 */
export type OrientationLockType =
  | 'any'
  | 'landscape-primary'
  | 'landscape-secondary'
  | 'landscape'
  | 'natural'
  | 'portrait-primary'
  | 'portrait-secondary'
  | 'portrait'

/**
 * @see https://www.w3.org/TR/appmanifest/#manifest-image-resources
 *
 * An image resource of the manifest
 *
 * Manifest 的图片资源
 */
export interface ManifestImageResource {
  /**
   * The URL of the image
   *
   * 图片的 URL
   */
  src: string

  /**
   * The sizes of the image
   *
   * 图片的尺寸
   */
  sizes: string

  /**
   * The MIME type of the image
   *
   * 图片的 MIME 类型
   */
  type?: string
}

/**
 * An icon of the manifest
 *
 * Manifest 的图标
 */
export interface ManifestIcon extends ManifestImageResource {
  /**
   * The purpose of the icon
   *
   * 图标的用途
   */
  purpose?: 'any' | 'maskable' | 'monochrome'
}

/**
 * @see https://www.w3.org/TR/appmanifest/#external-application-resource
 *
 * An external application of the manifest
 *
 * Manifest 的外部应用
 */
export interface ManifestExternalApplicationResource {
  /**
   * @see https://github.com/w3c/manifest/wiki/Platforms
   *
   * The platform of the external application
   *
   * 外部应用的平台
   */
  platform:
    | 'amazon'
    | 'chrome_web_store'
    | 'chromeos_play'
    | 'f-droid'
    | 'itunes'
    | 'play'
    | 'webapp'
    | 'windows'

  /**
   * The URL of the external application
   *
   * 外部应用的 URL
   */
  url: string

  /**
   * The ID of the external application
   *
   * 外部应用的 ID
   */
  id?: string

  /**
   * The minimum version of the external application
   *
   * 外部应用的最低版本
   */
  min_version?: string

  /**
   * The fingerprints of the external application
   *
   * 外部应用的指纹
   */
  fingerprints?: { type: string; value: string }[]
}

/**
 * @see https://www.w3.org/TR/appmanifest/#shortcut-items
 *
 * A shortcut item of the manifest
 *
 * Manifest 的快捷方式
 */
export interface ManifestShortCutItem {
  /**
   * The name of the shortcut
   *
   * 快捷方式的名称
   */
  name: string

  /**
   * The URL of the shortcut
   *
   * 快捷方式的 URL
   */
  url: string

  /**
   * The short name of the shortcut
   *
   * 快捷方式的短名称
   */
  short_name?: string

  /**
   * The description of the shortcut
   *
   * 快捷方式的描述
   */
  description?: string

  /**
   * The icons of the shortcut
   *
   * 快捷方式的图标
   */
  icons?: ManifestIcon[]
}

/**
 * @see https://www.w3.org/TR/appmanifest/
 *
 * The web app manifest
 *
 * Web 应用清单
 */
export interface AppManifest extends Record<string, unknown> {
  /**
   * @see https://www.w3.org/TR/appmanifest/#name-member
   *
   * The name of the web application as it is usually displayed to the user
   *
   * Web 应用通常展示给用户的名称
   */
  name?: string

  /**
   * @see https://www.w3.org/TR/appmanifest/#short_name-member
   *
   * A short version of the name of the web application
   *
   * Web 应用名称的简短版本
   */
  short_name?: string

  /**
   * @see https://www.w3.org/TR/appmanifest/#dfn-background_color
   *
   * The expected background color of the web application
   *
   * Web 应用的预期背景色
   */
  background_color?: string

  /**
   * @see https://www.w3.org/TR/appmanifest/#dir-member
   *
   * The base direction for the localizable members of the manifest
   *
   * Manifest 中可本地化成员的基础书写方向
   */
  dir?: 'auto' | 'ltr' | 'rtl'

  /**
   * @see https://www.w3.org/TR/appmanifest/#lang-member
   *
   * Specifies the primary language for the values of the manifest's localizable members
   *
   * 指定 Manifest 可本地化成员取值的主要语言
   */
  lang?: string

  /**
   * @see https://www.w3.org/TR/appmanifest/#dfn-display
   *
   * The developer's preferred display mode for the web application
   *
   * 开发者首选的 Web 应用显示模式
   */
  display?: DisplayMode

  /**
   * Icons of the web application
   *
   * Web 应用的图标
   */
  icons?: ManifestIcon[]

  /**
   * @see https://www.w3.org/TR/appmanifest/#orientation-member
   *
   * Serves as the default screen orientation for all top-level browsing contexts of the web application
   *
   * 作为 Web 应用所有顶级浏览上下文的默认屏幕方向
   */
  orientation?: OrientationLockType

  /**
   * @see https://www.w3.org/TR/appmanifest/#scope-member
   *
   * The navigation scope of this web application's application context
   *
   * 该 Web 应用应用上下文的导航范围
   */
  scope?: string

  /**
   * @see https://www.w3.org/TR/appmanifest/#start_url-member
   *
   * Start URL
   *
   * 启动 URL
   */
  start_url?: string

  /**
   * @see https://www.w3.org/TR/appmanifest/#id-member
   *
   * Identity for the application
   *
   * 应用的标识
   */
  id?: string

  /**
   * @see https://www.w3.org/TR/appmanifest/#theme_color-member
   *
   * Default theme color for an application context
   *
   * 应用上下文的默认主题色
   */
  theme_color?: string

  /**
   * Shortcuts of the web application
   *
   * Web 应用的快捷方式
   */
  shortcuts?: ManifestShortCutItem[]

  /**
   * Whether the user agent should prefer related applications over the web
   * application
   *
   * 用户代理是否应优先使用相关应用而不是该 Web 应用
   */
  prefer_related_applications?: boolean

  /**
   * Related applications of the web application
   *
   * Web 应用的相关应用
   */
  related_applications?: ManifestExternalApplicationResource[]

  /* https://www.w3.org/TR/manifest-app-info/ */

  /**
   * Description of the web application
   *
   * Web 应用的描述
   */
  description?: string

  /**
   * Categories of the web application
   *
   * Web 应用的分类
   */
  categories?: ManifestCategory[]

  /**
   * Screenshots of the web application
   *
   * Web 应用的截图
   */
  screenshots?: ManifestImageResource[]

  /**
   * IARC rating ID of the web application
   *
   * Web 应用的 IARC 分级 ID
   */
  iarc_rating_id?: string

  /**
   * Features of the web application
   *
   * Web 应用的功能特性
   */
  features?: string[]
}
