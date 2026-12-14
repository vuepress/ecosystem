const TOC_IDENTIFIERS = new Set(['table-of-contents', 'toc'])

/**
 * Whether an element is a table of contents container
 *
 * The `id` is compared as a whole, while every class name of `class` is
 * compared separately, so extra classes do not hide the TOC.
 *
 * 元素是否为目录容器
 *
 * `id` 会整体比较，而 `class` 中的每个类名会分别比较，因此额外的类名不会掩盖目录。
 *
 * @example
 *   isTocElement({ id: 'toc' }) // true
 *
 * @param attribs - Attributes of the element / 元素的属性
 * @returns Whether the element is a table of contents container / 元素是否为目录容器
 */
export const isTocElement = (
  attribs: Record<string, string | undefined>,
): boolean =>
  (attribs.id !== undefined && TOC_IDENTIFIERS.has(attribs.id)) ||
  (attribs.class
    ?.split(/\s+/u)
    .some((className) => TOC_IDENTIFIERS.has(className)) ??
    false)
