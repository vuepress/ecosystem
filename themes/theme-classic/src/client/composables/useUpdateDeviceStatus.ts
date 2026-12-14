// oxlint-disable promise/prefer-await-to-callbacks
import { useEventListener } from '@vueuse/core'
import { onMounted } from 'vue'

import cssVariables from '../styles/_variables.module.scss'

/**
 * Device types detected by the theme
 *
 * 主题检测的设备类型
 */
export enum DeviceType {
  Mobile = 'mobile',
}

const DeviceTypeMap = {
  [DeviceType.Mobile]: Number(cssVariables.mobile.replace('px', '')),
}

/**
 * Add listeners to detect the screen by device type
 *
 * 添加监听器，通过设备类型检测屏幕
 *
 * @example
 *   import {
 *     DeviceType,
 *     useUpdateDeviceStatus,
 *   } from '@vuepress/theme-classic/client'
 *
 *   useUpdateDeviceStatus(DeviceType.Mobile, (width) => {
 *     console.log(width)
 *   })
 *
 * @param deviceType - Device type to detect / 要检测的设备类型
 * @param callback - Callback function to call when device status changes /
 *   设备状态改变时调用的回调函数
 */
export const useUpdateDeviceStatus = (
  deviceType: DeviceType,
  callback: (width: number) => void,
): void => {
  const width = DeviceTypeMap[deviceType]
  if (!Number.isInteger(width)) {
    if (__VUEPRESS_DEV__) throw new Error('device width must be a integer')
    return
  }

  useEventListener('orientationchange', () => {
    callback(width)
  })
  useEventListener('resize', () => {
    callback(width)
  })

  onMounted(() => {
    callback(width)
  })
}
