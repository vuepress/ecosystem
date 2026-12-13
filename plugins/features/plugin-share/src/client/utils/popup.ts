const POPUP_CONTAINER_ID = 'vp-share-popup-container'
const POPUP_LEAVE_CLASS = 'vp-share-popup-leave'

/**
 * Delay in milliseconds before a leaving popup is removed anyway
 *
 * It must stay longer than the `vp-share-popup-out` animation in
 * `../styles/share-service.scss` (0.2s), otherwise the animation is cut short.
 * The popup is normally removed by the `animationend` event of the animation,
 * this delay only covers the cases where the animation never runs.
 */
const POPUP_LEAVE_FALLBACK_DELAY = 300

let popupId = 0
let keydownBound = false
const popups = new Map<number, HTMLElement>()

const getContainer = (): HTMLElement => {
  const existing = document.querySelector<HTMLElement>(`#${POPUP_CONTAINER_ID}`)

  if (existing) return existing

  const container = document.createElement('div')

  container.id = POPUP_CONTAINER_ID
  document.body.append(container)

  return container
}

const removeContainer = (): void => {
  if (keydownBound) {
    // oxlint-disable-next-line no-use-before-define
    document.removeEventListener('keydown', handleKeydown)
    keydownBound = false
  }

  document.querySelector(`#${POPUP_CONTAINER_ID}`)?.remove()
}

const closePopup = (id: number): void => {
  const wrapper = popups.get(id)

  // Ignore repeated close requests while the popup is already leaving
  if (!wrapper || wrapper.classList.contains(POPUP_LEAVE_CLASS)) return

  wrapper.classList.add(POPUP_LEAVE_CLASS)

  let removed = false
  // Timer id of the fallback, kept here so that `remove` can cancel it
  const fallback: { timer?: ReturnType<typeof setTimeout> } = {}

  // Serves as both the `animationend` listener and the fallback timer callback.
  // Whichever fires first removes the popup, the other one becomes a no-op.
  const remove = (event?: Event): void => {
    // `animationend` bubbles up from the popup content, so only the animation
    // of the wrapper itself may remove it
    if (event !== undefined && event.target !== wrapper) return
    if (removed) return

    removed = true
    clearTimeout(fallback.timer)
    wrapper.removeEventListener('animationend', remove)
    wrapper.remove()
    popups.delete(id)

    if (popups.size === 0) removeContainer()
  }

  wrapper.addEventListener('animationend', remove)
  // Remove the popup even if the animation is disabled
  fallback.timer = setTimeout(() => {
    remove()
  }, POPUP_LEAVE_FALLBACK_DELAY)
}

const handleKeydown = (event: KeyboardEvent): void => {
  if (event.key === 'Escape') for (const id of popups.keys()) closePopup(id)
}

const bindKeydown = (): void => {
  if (keydownBound) return

  document.addEventListener('keydown', handleKeydown)
  keydownBound = true
}

const emitPopup = (html: string): number => {
  // Only one popup is shown at a time
  for (const wrapper of popups.values()) wrapper.remove()

  popups.clear()

  popupId += 1

  const id = popupId
  const wrapper = document.createElement('div')
  const content = document.createElement('div')

  wrapper.className = 'vp-share-popup-wrapper'
  wrapper.addEventListener('click', (event) => {
    if (event.target === wrapper) closePopup(id)
  })
  content.className = 'vp-share-popup-content'
  content.innerHTML = html
  content.setAttribute('role', 'dialog')
  content.setAttribute('aria-modal', 'true')
  content.setAttribute('tabindex', '-1')
  content.addEventListener('click', (event) => {
    event.stopPropagation()
  })
  wrapper.append(content)
  getContainer().append(wrapper)
  popups.set(id, wrapper)
  content.focus()
  bindKeydown()

  return id
}

/**
 * Popup manager for share content
 *
 * 分享内容的弹窗管理器
 */
export class Popup {
  /**
   * Emit a popup with the given HTML content
   *
   * 显示包含给定 HTML 内容的弹窗
   *
   * @param html - HTML content of the popup / 弹窗的 HTML 内容
   * @returns ID of the popup / 弹窗的 ID
   */
  // oxlint-disable-next-line class-methods-use-this
  emit(html: string): number {
    return emitPopup(html)
  }

  /**
   * Close a popup, or all popups when no ID is given
   *
   * 关闭指定弹窗，未提供 ID 时关闭全部弹窗
   *
   * @param id - ID of the popup / 弹窗的 ID
   */
  // oxlint-disable-next-line class-methods-use-this
  close(id?: number): void {
    if (typeof id === 'number') closePopup(id)
    else for (const popup of popups.keys()) closePopup(popup)
  }
}
