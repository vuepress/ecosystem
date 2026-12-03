/**
 * Remove the duplicated items of an array by a key
 *
 * The first item of every key is kept, the order of the items is preserved.
 *
 * 按 key 去除数组中的重复项
 *
 * 每个 key 只保留第一个条目，条目顺序不变。
 *
 * @example
 *   uniqBy([1, 2, 3, 4], (item) => item % 2) // [1, 2]
 *
 * @param array - The array to deduplicate / 需要去重的数组
 * @param keyFn - The function that returns the key of an item / 返回条目 key 的函数
 * @returns The deduplicated array / 去重后的数组
 */
export const uniqBy = <T>(
  array: readonly T[],
  keyFn: (item: T) => unknown,
): T[] => {
  const seen = new Set<unknown>()

  return array.filter((item) => {
    const key = keyFn(item)

    if (seen.has(key)) return false

    seen.add(key)

    return true
  })
}
