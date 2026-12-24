// oxlint-disable vitest/no-hooks -- the navigator stub is restored after each test
import { afterEach, describe, expect, it, vi } from 'vitest'

import {
  isIOS,
  isMacOS,
  isMobile,
  isSafari,
  isWindows,
  isiPad,
  isiPhone,
} from '../../src/client/utils/env.js'

interface NavigatorStub {
  maxTouchPoints?: number
  platform?: string
  userAgent?: string
  userAgentData?: {
    mobile?: boolean
    platform?: string
  }
}

const macUA =
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15'
const iPhoneUA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
const iPodUA =
  'Mozilla/5.0 (iPod touch; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.0 Mobile/15E148 Safari/604.1'
const iPadUA =
  'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1'
const windowsUA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'

const stubNavigator = (overrides: NavigatorStub = {}): void => {
  vi.stubGlobal('navigator', {
    maxTouchPoints: 0,
    platform: 'MacIntel',
    userAgent: macUA,
    ...overrides,
  })
}

const stubSSR = (): void => {
  vi.stubGlobal('__VUEPRESS_SSR__', true)
}

describe('environment detection', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  describe('server side rendering safety', () => {
    it('should return false from every detector when navigator is unavailable', () => {
      vi.stubGlobal('navigator', undefined)

      expect([
        isiPhone(),
        isiPad(),
        isWindows(),
        isIOS(),
        isMacOS(),
        isMobile(),
        isSafari(),
      ]).toStrictEqual([false, false, false, false, false, false, false])
    })

    it('should ignore the host platform during server side rendering', () => {
      stubNavigator()
      stubSSR()

      expect([
        isiPhone(),
        isiPad(),
        isWindows(),
        isIOS(),
        isMacOS(),
        isMobile(),
        isSafari(),
      ]).toStrictEqual([false, false, false, false, false, false, false])
    })

    it('should ignore a mobile browser environment during server side rendering', () => {
      stubNavigator({
        platform: 'iPhone',
        userAgent: iPhoneUA,
        userAgentData: { mobile: true, platform: 'iOS' },
      })
      stubSSR()

      expect(isMobile()).toBe(false)
      expect(isSafari()).toBe(false)
      expect(isIOS()).toBe(false)
      expect(isiPhone()).toBe(false)
    })
  })

  describe('iPhone and iPod detection', () => {
    it('should detect an iPod touch', () => {
      stubNavigator({ platform: 'iPod', userAgent: iPodUA })

      expect(isiPhone()).toBe(true)
      expect(isIOS()).toBe(true)
      expect(isiPad()).toBe(false)
      expect(isMacOS()).toBe(false)
    })

    it('should detect an iPhone reported through client hints', () => {
      stubNavigator({
        platform: 'iPhone',
        userAgent: iPhoneUA,
        userAgentData: { mobile: true, platform: 'iOS' },
      })

      expect(isiPhone()).toBe(true)
      expect(isIOS()).toBe(true)
      expect(isiPad()).toBe(false)
      expect(isMacOS()).toBe(false)
    })

    it('should detect an iPhone with a legacy user agent', () => {
      stubNavigator({ platform: 'iPhone', userAgent: iPhoneUA })

      expect(isiPhone()).toBe(true)
      expect(isIOS()).toBe(true)
      expect(isMacOS()).toBe(false)
    })
  })

  describe('windows detection', () => {
    it.each(['Windows', 'Win32', 'Win64'])(
      'should detect the %s platform',
      (platform) => {
        stubNavigator({ platform, userAgent: windowsUA })

        expect(isWindows()).toBe(true)
        expect(isMacOS()).toBe(false)
        expect(isIOS()).toBe(false)
      },
    )
  })

  describe('iPadOS detection', () => {
    it('should detect iPadOS desktop mode', () => {
      stubNavigator({ platform: 'MacIntel', maxTouchPoints: 5 })

      expect(isiPad()).toBe(true)
      expect(isIOS()).toBe(true)
      expect(isMacOS()).toBe(false)
      expect(isiPhone()).toBe(false)
    })

    it('should detect iPadOS desktop mode reported through client hints', () => {
      stubNavigator({
        platform: 'MacIntel',
        maxTouchPoints: 5,
        userAgentData: { mobile: true, platform: 'iOS' },
      })

      expect(isiPad()).toBe(true)
      expect(isIOS()).toBe(true)
      expect(isMacOS()).toBe(false)
    })

    it('should detect an iPad with a legacy user agent', () => {
      stubNavigator({ platform: 'iPad', userAgent: iPadUA })

      expect(isiPad()).toBe(true)
      expect(isIOS()).toBe(true)
      expect(isMacOS()).toBe(false)
    })

    it('should not mistake a Mac for an iPad', () => {
      stubNavigator({ platform: 'MacIntel', maxTouchPoints: 0 })

      expect(isMacOS()).toBe(true)
      expect(isSafari()).toBe(true)
      expect(isMobile()).toBe(false)
      expect(isiPad()).toBe(false)
      expect(isIOS()).toBe(false)
      expect(isiPhone()).toBe(false)
      expect(isWindows()).toBe(false)
    })
  })
})
