import { describe, expect, it } from 'vitest'

import { encodeSVG } from '../../src/client/utils/encodeSVG.js'

const PREFIX = 'data:image/svg+xml;charset=utf8,'
const XMLNS = 'xmlns=%22http://www.w3.org/2000/svg%22'

describe(encodeSVG, () => {
  it('should add the SVG namespace before encoding', () => {
    expect(encodeSVG('<svg viewBox="0 0 10 10"></svg>')).toBe(
      `${PREFIX}%3Csvg ${XMLNS} viewBox=%220 0 10 10%22%3E%3C/svg%3E`,
    )
  })

  it('should not add the SVG namespace twice', () => {
    const result = encodeSVG(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"></svg>',
    )

    expect(result).toBe(
      `${PREFIX}%3Csvg ${XMLNS} viewBox=%220 0 10 10%22%3E%3C/svg%3E`,
    )
    expect(result.split('xmlns=')).toHaveLength(2)
  })

  it('should encode quotes', () => {
    const result = encodeSVG('<svg viewBox="0 0 10 10"></svg>')

    expect(result).toContain('%22')
    expect(result).not.toContain('"')
  })
})
