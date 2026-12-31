import { isBoolean } from '../../shared/index.js'

interface NavigatorUAData {
  platform?: string
  mobile?: boolean
}

declare global {
  interface Navigator {
    userAgentData?: NavigatorUAData
  }
}

const isSSR = (): boolean =>
  typeof navigator === 'undefined' || __VUEPRESS_SSR__

const getPlatform = (): string =>
  isSSR() ? '' : (navigator.userAgentData?.platform ?? navigator.platform)
const getUA = (): string => (isSSR() ? '' : navigator.userAgent)

/**
 * Check if the user device is iPhone or iPod.
 *
 * 检查用户设备是否为 iPhone 或 iPod。
 *
 * @example
 *   const isPhone = isiPhone()
 *
 * @returns Whether it's iPhone or iPod / 是否为 iPhone 或 iPod
 */
export const isiPhone = (): boolean =>
  /\b(?:iPhone|iPod)\b/iu.test(getPlatform()) ||
  /\b(?:iPhone|iPod)\b/iu.test(getUA())

/**
 * Check if the user device is Windows.
 *
 * 检查用户设备是否为 Windows。
 *
 * @example
 *   const isWin = isWindows()
 *
 * @returns Whether it's Windows / 是否为 Windows
 */
export const isWindows = (): boolean =>
  /\b(?:Windows|Win(?:16|32|64|CE))\b/iu.test(getPlatform())

/**
 * Check if the user device is iPad.
 *
 * 检查用户设备是否为 iPad。
 *
 * @example
 *   const isPad = isiPad()
 *
 * @returns Whether it's iPad / 是否为 iPad
 */
export const isiPad = (): boolean =>
  /\biPad\b/iu.test(getPlatform()) ||
  /\biPad\b/iu.test(getUA()) ||
  (!isSSR() &&
    navigator.platform === 'MacIntel' &&
    navigator.maxTouchPoints > 1)
/**
 * Check if the user device is iOS (iPhone, iPad, or iPod).
 *
 * 检查用户设备是否为 iOS (iPhone, iPad, iPod)。
 *
 * @example
 *   const isAppleMobile = isIOS()
 *
 * @returns Whether it's iOS / 是否为 iOS
 */
export const isIOS = (): boolean =>
  // UA-CH platform says iOS, or legacy detections
  /ios/iu.test(getPlatform()) || isiPhone() || isiPad()

/**
 * Check if the user device is macOS.
 *
 * 检查用户设备是否为 macOS。
 *
 * @example
 *   const isMac = isMacOS()
 *
 * @returns Whether it's macOS / 是否为 macOS
 */
export const isMacOS = (): boolean => {
  // iPadOS desktop mode reports a Mac platform, but it is still an iPad
  if (isiPad()) return false

  const platform = getPlatform()

  if (platform) return /mac/iu.test(platform)

  // Explicit macOS platform or legacy UA, while excluding iOS (iPadOS desktop UA)
  return /macintosh|mac os x/iu.test(getUA()) && !isIOS()
}

/**
 * Check if the user device is a mobile device.
 *
 * 检查用户设备是否为移动设备。
 *
 * @example
 *   const isPhone = isMobile()
 *
 * @returns Whether it's a mobile device / 是否为移动设备
 */
export const isMobile = (): boolean => {
  if (isSSR()) return false

  // Use UA-CH first if available
  const uaDataMobile = navigator.userAgentData?.mobile

  if (isBoolean(uaDataMobile)) return uaDataMobile

  // Fallback to UA
  return /\b(?:Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Mobile|CriOS|FxiOS)\b/iu.test(
    getUA(),
  )
}

/**
 * Check if the user device is Safari.
 *
 * 检查用户设备是否为 Safari。
 *
 * @example
 *   const isSafariBrowser = isSafari()
 *
 * @returns Whether it's Safari / 是否为 Safari
 */
export const isSafari = (): boolean => {
  const ua = getUA()

  return (
    /safari/iu.test(ua) &&
    // Safari has 'Safari' but not these chromium/gecko/edge/opera flavors
    !/chrome|crios|fxios|edgios|edg|opr|opera|ucbrowser|qqbrowser|baidubrowser/iu.test(
      ua,
    )
  )
}
