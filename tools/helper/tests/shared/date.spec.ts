import { describe, expect, it } from 'vitest'

import { dateSorter, getDate } from '../../src/shared/date.js'

// The maximum time value a Date can represent, in milliseconds
const MAX_TIME = 8.64e15

describe(getDate, () => {
  it('get date object', () => {
    expect(getDate('2020-01-01')).toBeInstanceOf(Date)
    expect(getDate('2020-01-01 12:00:00')).toBeInstanceOf(Date)
    expect(getDate('2020-01-01T12:00:00Z')).toBeInstanceOf(Date)
    expect(getDate('2020/01/01')).toBeInstanceOf(Date)
    expect(getDate('2020/1/1')).toBeInstanceOf(Date)
    expect(getDate('2020/1/1 1:00')).toBeInstanceOf(Date)
    expect(getDate(1679494007000)).toBeInstanceOf(Date)
  })

  it('return null', () => {
    expect(getDate('')).toBeNull()
    expect(getDate(undefined)).toBeNull()
    expect(getDate(null)).toBeNull()
  })

  it('handle numeric boundaries', () => {
    expect(getDate(0)).toBeInstanceOf(Date)
    expect(getDate(0)?.getTime()).toBe(0)
    expect(getDate(Number.NaN)).toBeNull()
    expect(getDate(Infinity)).toBeNull()
    expect(getDate(-Infinity)).toBeNull()
  })

  it('reject timestamps outside the representable range', () => {
    expect(getDate(MAX_TIME + 1)).toBeNull()
    expect(getDate(-MAX_TIME - 1)).toBeNull()
    expect(getDate(Number.MAX_SAFE_INTEGER)).toBeNull()
  })

  it('keep timestamps at the representable range boundaries', () => {
    expect(getDate(MAX_TIME)?.getTime()).toBe(MAX_TIME)
    expect(getDate(-MAX_TIME)?.getTime()).toBe(-MAX_TIME)
  })

  it('truncate fractional timestamps within the representable range', () => {
    expect(getDate(1679494007123.9)?.getTime()).toBe(1679494007123)
  })

  it('keep the milliseconds of Date instances', () => {
    const input = new Date(1679494007123)

    expect(getDate(input)).toBe(input)
    expect(getDate(input)?.getTime()).toBe(1679494007123)
  })

  it('return null for invalid strings and invalid dates', () => {
    expect(getDate('invalid')).toBeNull()
    expect(getDate('2020-13-45')).toBeNull()
    expect(getDate(new Date('invalid'))).toBeNull()
  })
})

describe(dateSorter, () => {
  it('sort date strings from latest to oldest', () => {
    const dates = ['2023-01-01', '2023-12-31', '2023-06-15']

    expect(dates.sort(dateSorter)).toStrictEqual([
      '2023-12-31',
      '2023-06-15',
      '2023-01-01',
    ])
  })

  it('sort by milliseconds for Date instances and timestamps', () => {
    const olderDate = new Date(1679494007000)
    const newerDate = new Date(1679494007123)

    expect([olderDate, newerDate].sort(dateSorter)).toStrictEqual([
      newerDate,
      olderDate,
    ])
    expect([1679494007000, 1679494007123].sort(dateSorter)).toStrictEqual([
      1679494007123, 1679494007000,
    ])
  })

  it('sort mixed values by time', () => {
    const earlier = new Date(1679494007000)
    const middle = 1679494007111
    const later = '2023-03-22T14:06:47.500Z'

    expect([middle, later, earlier].sort(dateSorter)).toStrictEqual([
      later,
      middle,
      earlier,
    ])
  })

  it('put missing values at the end', () => {
    expect([undefined, '2023-01-01'].sort(dateSorter)).toStrictEqual([
      '2023-01-01',
      undefined,
    ])
    expect(['2023-01-01', undefined].sort(dateSorter)).toStrictEqual([
      '2023-01-01',
      undefined,
    ])
    expect([undefined, undefined].sort(dateSorter)).toStrictEqual([
      undefined,
      undefined,
    ])
  })

  it('put out-of-range timestamps at the end', () => {
    const outOfRange = MAX_TIME + 1

    expect(dateSorter(outOfRange, MAX_TIME)).toBe(1)
    expect([outOfRange, MAX_TIME].sort(dateSorter)).toStrictEqual([
      MAX_TIME,
      outOfRange,
    ])
  })
})
