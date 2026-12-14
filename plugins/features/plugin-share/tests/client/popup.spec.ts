// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { Popup } from '../../src/client/utils/popup.js'

// oxlint-disable vitest/no-hooks -- fake timers and the shared DOM are reset before each test

const QR_CODE_HTML =
  '<img src="data:image/png;base64,qrcode" alt="QR code" class="vp-share-qrcode" />'

const FALLBACK_DELAY = 300

interface OpenedPopup {
  id: number
  popup: Popup
  wrapper: HTMLElement
}

const openPopup = (html: string = QR_CODE_HTML): OpenedPopup => {
  const popup = new Popup()
  const id = popup.emit(html)
  const wrapper = document.querySelector<HTMLElement>('.vp-share-popup-wrapper')

  if (!wrapper) throw new Error('The popup is not rendered')

  return { id, popup, wrapper }
}

const getWrapper = (): HTMLElement | null =>
  document.querySelector<HTMLElement>('.vp-share-popup-wrapper')

const getContainer = (): HTMLElement | null =>
  document.querySelector<HTMLElement>('#vp-share-popup-container')

const dispatchAnimationEnd = (element: Element): boolean =>
  element.dispatchEvent(new Event('animationend', { bubbles: true }))

describe('share popup', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    document.body.innerHTML = ''
  })

  afterEach(() => {
    vi.runOnlyPendingTimers()
    vi.useRealTimers()
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('should remove the popup once when the leave animation and the fallback timeout both finish', () => {
    const { id, popup, wrapper } = openPopup()
    const removeSpy = vi.spyOn(wrapper, 'remove')

    popup.close(id)

    expect(wrapper.classList.contains('vp-share-popup-leave')).toBe(true)

    // A real browser ends the leave animation before the fallback timeout
    dispatchAnimationEnd(wrapper)

    expect(getWrapper()).toBeNull()

    vi.advanceTimersByTime(FALLBACK_DELAY)

    expect(removeSpy).toHaveBeenCalledTimes(1)
    expect(getContainer()).toBeNull()
  })

  it('should remove the popup through the fallback timeout', () => {
    const { id, popup, wrapper } = openPopup()

    popup.close(id)

    vi.advanceTimersByTime(FALLBACK_DELAY - 1)

    expect(wrapper.isConnected).toBe(true)

    vi.advanceTimersByTime(1)

    expect(getWrapper()).toBeNull()
    expect(getContainer()).toBeNull()
  })

  it('should ignore the animation end of the popup content', () => {
    const { id, popup, wrapper } = openPopup(
      '<span class="animated-content"></span>',
    )
    const content = wrapper.querySelector<HTMLElement>('.animated-content')

    expect(content).not.toBeNull()

    popup.close(id)

    // `animationend` bubbles up from the popup content
    dispatchAnimationEnd(content!)

    expect(wrapper.isConnected).toBe(true)
    expect(wrapper.classList.contains('vp-share-popup-leave')).toBe(true)

    // The animation of the wrapper itself still closes the popup
    dispatchAnimationEnd(wrapper)

    expect(getWrapper()).toBeNull()
  })

  it('should ignore repeated close requests while the popup is leaving', () => {
    const { id, popup, wrapper } = openPopup()
    const removeSpy = vi.spyOn(wrapper, 'remove')

    // For example, pressing Escape twice in a row
    popup.close(id)
    popup.close(id)

    dispatchAnimationEnd(wrapper)
    vi.advanceTimersByTime(FALLBACK_DELAY)

    expect(removeSpy).toHaveBeenCalledTimes(1)
  })

  it('should close every popup when no id is given', () => {
    const { popup, wrapper } = openPopup()

    popup.close()
    dispatchAnimationEnd(wrapper)

    expect(getWrapper()).toBeNull()
    expect(getContainer()).toBeNull()
  })

  it('should keep a single popup when a new one is emitted during the leave animation', () => {
    const popup = new Popup()
    const firstId = popup.emit(QR_CODE_HTML)

    popup.close(firstId)
    popup.emit(QR_CODE_HTML)

    expect(document.querySelectorAll('.vp-share-popup-wrapper')).toHaveLength(1)
    expect(document.querySelectorAll('#vp-share-popup-container')).toHaveLength(
      1,
    )

    // The fallback timeout of the replaced popup must not tear down the new one
    vi.advanceTimersByTime(FALLBACK_DELAY)

    expect(document.querySelectorAll('.vp-share-popup-wrapper')).toHaveLength(1)
    expect(getContainer()).not.toBeNull()
  })

  it('should replace the previous popup instead of stacking popups', () => {
    const popup = new Popup()

    popup.emit(QR_CODE_HTML)
    popup.emit(QR_CODE_HTML)

    expect(document.querySelectorAll('.vp-share-popup-wrapper')).toHaveLength(1)
    expect(document.querySelectorAll('#vp-share-popup-container')).toHaveLength(
      1,
    )
  })
})
