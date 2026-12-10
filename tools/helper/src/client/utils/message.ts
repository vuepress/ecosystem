import { keys } from '../../shared/index.js'

const containerId = 'vp-message-container'

/**
 * Check whether the closing animation of a message is applied
 *
 * 检查消息的关闭动画是否已应用
 *
 * @param element - Message element / 消息元素
 * @returns Whether the closing animation exists / 关闭动画是否存在
 */
const hasCloseAnimation = (element: HTMLElement): boolean => {
  // `getComputedStyle` is not available in non-browser environments
  if (typeof getComputedStyle !== 'function') return false

  const { animationName } = getComputedStyle(element)

  return Boolean(animationName) && animationName !== 'none'
}

/**
 * Message utility class for displaying toast messages
 *
 * 用于显示提示消息的消息工具类
 */
export class Message {
  private elements: Record<number, HTMLDivElement>
  private timers: Record<number, ReturnType<typeof setTimeout>>
  private nextId = 1

  constructor() {
    this.elements = {}
    this.timers = {}
  }

  /**
   * Get the message container element
   *
   * 获取消息容器元素
   *
   * @returns Message container element / 消息容器元素
   */
  static get containerElement(): HTMLElement {
    let containerElement = document.querySelector<HTMLElement>(
      `#${containerId}`,
    )

    if (containerElement) return containerElement

    containerElement = document.createElement('div')
    containerElement.id = containerId
    document.body.append(containerElement)

    return containerElement
  }

  /**
   * Get message element by ID
   *
   * 根据 ID 获取消息元素
   *
   * @param messageId - Message ID / 消息 ID
   * @returns Message element / 消息元素
   */
  getElement(messageId: number): HTMLDivElement {
    return this.elements[messageId]
  }

  /**
   * Pop a new message
   *
   * 弹出新消息
   *
   * @param html - Message HTML content / 消息 HTML 内容
   * @param duration - Duration to display in milliseconds / 显示持续时间（毫秒）
   * @param clickToClose - Whether to close on click / 是否点击关闭
   * @returns Message ID / 消息 ID
   */
  pop(html: string, duration = 2000, clickToClose = true): number {
    const messageId = this.nextId
    this.nextId += 1
    const messageElement = document.createElement('div')
    messageElement.className = 'vp-message-item move-in'
    messageElement.innerHTML = html
    Message.containerElement.append(messageElement)
    this.elements[messageId] = messageElement

    if (clickToClose) {
      messageElement.addEventListener('click', () => {
        this.close(messageId)
      })
    }

    if (duration > 0) {
      this.timers[messageId] = setTimeout(() => {
        this.close(messageId)
      }, duration)
    }

    return messageId
  }

  /**
   * Close message by ID or close all messages
   *
   * 根据 ID 关闭消息或关闭所有消息
   *
   * @param messageId - Message ID to close, if not provided, close all / 要关闭的消息
   *   ID，如果未提供则关闭所有
   */
  close(messageId?: number): void {
    if (messageId == null) {
      // close all messages
      keys(this.elements).forEach((id) => {
        this.close(Number(id))
      })
      return
    }

    const messageElement = this.elements[messageId]

    // the message does not exist or is already closing
    if (!messageElement || messageElement.classList.contains('move-out')) return

    // the timer is no longer needed once the message starts closing
    clearTimeout(this.timers[messageId])
    // oxlint-disable-next-line typescript/no-dynamic-delete
    delete this.timers[messageId]

    const removeElement = (): void => {
      messageElement.remove()
      // oxlint-disable-next-line typescript/no-dynamic-delete
      delete this.elements[messageId]
    }

    const handleAnimationEnd = (event: AnimationEvent): void => {
      // `animationend` also bubbles from the children of the message, while the
      // element itself must finish its own closing animation
      if (event.target !== messageElement) return

      messageElement.removeEventListener('animationend', handleAnimationEnd)
      removeElement()
    }

    messageElement.classList.remove('move-in')
    messageElement.classList.add('move-out')

    // the close animation is missing when the stylesheet is not loaded, or when
    // animations are disabled. In that case, `animationend` never fires, so the
    // element is removed right away instead of leaking in the DOM.
    if (!hasCloseAnimation(messageElement)) {
      removeElement()
      return
    }

    messageElement.addEventListener('animationend', handleAnimationEnd)
  }

  /**
   * Destroy the message instance
   *
   * 销毁消息实例
   */
  destroy(): void {
    keys(this.timers).forEach((id) => {
      clearTimeout(this.timers[Number(id)])
    })
    document.querySelector<HTMLElement>(`#${containerId}`)?.remove()
    this.elements = {}
    this.timers = {}
  }
}
