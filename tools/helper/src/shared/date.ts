/**
 * Get Date info from user input
 *
 * 从用户输入获取日期信息
 *
 * @example
 *   getDate('2023-01-01') // Date object
 *   getDate(1640995200000) // Date object
 *   getDate('invalid') // null
 *
 * @param input - The input to parse / 要解析的输入
 * @returns Date object or null if input is invalid / 日期对象，如果输入无效则返回 null
 */
export const getDate = (input: unknown): Date | null => {
  // A Date instance is returned as-is, so its milliseconds are kept
  if (input instanceof Date) return Number.isNaN(input.getTime()) ? null : input

  if (typeof input === 'number') {
    const date = new Date(input)

    return Number.isNaN(date.getTime()) ? null : date
  }

  if (typeof input === 'string') {
    const date = new Date(input)

    return Number.isNaN(date.getTime()) ? null : date
  }

  return null
}

/**
 * Date sorter from latest to oldest
 *
 * 从最新到最旧的日期排序器
 *
 * @example
 *   const dates = ['2023-01-01', '2023-12-31', '2023-06-15']
 *   dates.sort(dateSorter) // ['2023-12-31', '2023-06-15', '2023-01-01']
 *
 * @param valueA - First date value / 第一个日期值
 * @param valueB - Second date value / 第二个日期值
 * @returns Comparison result / 比较结果
 */
export const dateSorter = (
  valueA: Date | number | string | undefined,
  valueB: Date | number | string | undefined,
): number => {
  const dateA = getDate(valueA)
  const dateB = getDate(valueB)

  if (!dateA) return dateB ? 1 : 0
  if (!dateB) return -1

  return dateB.getTime() - dateA.getTime()
}
