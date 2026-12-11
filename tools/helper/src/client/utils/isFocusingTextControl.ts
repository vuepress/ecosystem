/**
 * Check whether an element is a contenteditable region
 *
 * The native `isContentEditable` check is authoritative, but some DOM
 * implementations (happy-dom among them) do not treat an empty
 * `contenteditable` attribute as editable, so fall back to the attribute
 * value.
 *
 * @param element - The element to check / 要检查的元素
 * @returns Whether the element is editable / 元素是否可编辑
 */
const isContentEditableElement = (element: HTMLElement): boolean => {
  if (element.isContentEditable) return true

  const attribute = element.getAttribute('contenteditable')?.toLowerCase()

  return (
    attribute === '' || attribute === 'true' || attribute === 'plaintext-only'
  )
}

/**
 * Determines whether the user is currently focusing a text control. In this
 * case, the search plugin shouldn't hijack any hotkeys because the user might
 * be typing into a text field, using type-ahead search in a `select` element,
 * etc.
 *
 * 判断用户当前是否正在聚焦文本控件。 在这种情况下，搜索插件不应该劫持任何热键，因为 用户可能正在文本字段中输入，在 `select`
 * 元素中使用预输入搜索等。
 *
 * @example
 *   if (isFocusingTextControl(event.target!)) return
 *
 * @param target - Event target / 事件目标
 * @returns Whether user is focusing a text control / 用户是否正在聚焦文本控件
 */
export const isFocusingTextControl = (target: EventTarget): boolean => {
  if (!(target instanceof Element)) return false

  const { activeElement } = document

  if (!(activeElement instanceof HTMLElement)) return false

  if (activeElement !== target && !activeElement.contains(target)) return false

  return (
    ['TEXTAREA', 'SELECT', 'INPUT'].includes(activeElement.tagName) ||
    isContentEditableElement(activeElement)
  )
}
