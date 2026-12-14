// @vitest-environment happy-dom
import { describe, expect, it, vi } from 'vitest'

import {
  getImageSlideData,
  resolveImageInfoFromElement,
  resolveImageInfoFromLink,
} from '../../src/client/utils/images.js'
import { LOADING_ICON } from '../../src/client/utils/loadingIcon.js'

describe('resolve image info', () => {
  it('should resolve the source, the size and the alt text of an image element', async () => {
    const decode = vi
      .spyOn(HTMLImageElement.prototype, 'decode')
      .mockResolvedValue(undefined)

    const image = document.createElement('img')

    image.src = 'https://example.com/a.png'
    image.alt = 'An image'
    Object.defineProperty(image, 'naturalWidth', { value: 120 })
    Object.defineProperty(image, 'naturalHeight', { value: 80 })

    await expect(resolveImageInfoFromElement(image)).resolves.toStrictEqual({
      type: 'image',
      element: image,
      src: 'https://example.com/a.png',
      width: 120,
      height: 80,
      alt: 'An image',
      msrc: 'https://example.com/a.png',
    })

    // the image is painted already, so it is not decoded again
    expect(decode).not.toHaveBeenCalled()

    decode.mockRestore()
  })

  it('should return the final slide data of a painted image synchronously', () => {
    const image = document.createElement('img')

    image.src = 'https://example.com/loaded.png'
    image.alt = 'A loaded image'
    Object.defineProperty(image, 'naturalWidth', { value: 640 })
    Object.defineProperty(image, 'naturalHeight', { value: 480 })

    expect(getImageSlideData(image)).toStrictEqual({
      type: 'image',
      element: image,
      src: 'https://example.com/loaded.png',
      width: 640,
      height: 480,
      alt: 'A loaded image',
      msrc: 'https://example.com/loaded.png',
    })
  })

  it('should fall back to the loading placeholder for a pending image', () => {
    const image = document.createElement('img')

    image.src = 'https://example.com/pending.png'

    expect(getImageSlideData(image)).toStrictEqual({
      html: LOADING_ICON,
      element: image,
      msrc: 'https://example.com/pending.png',
    })
  })

  it('should reject when the image cannot be decoded', async () => {
    const decode = vi
      .spyOn(HTMLImageElement.prototype, 'decode')
      .mockRejectedValue(new Error('broken'))

    const image = document.createElement('img')

    image.src = 'https://example.com/broken.png'

    await expect(resolveImageInfoFromElement(image)).rejects.toThrow(
      'Image decoding failed: https://example.com/broken.png',
    )

    decode.mockRestore()
  })

  it('should resolve a painted image even when decoding is rejected', async () => {
    const image = document.createElement('img')

    image.src = 'https://example.com/loaded.png'

    const decode = vi
      .spyOn(HTMLImageElement.prototype, 'decode')
      .mockImplementation(() => {
        // the image has finished painting while decode() was pending, which
        // some browsers still reject
        Object.defineProperty(image, 'naturalWidth', {
          configurable: true,
          value: 640,
        })
        Object.defineProperty(image, 'naturalHeight', {
          configurable: true,
          value: 480,
        })

        return Promise.reject(new Error('broken'))
      })

    await expect(resolveImageInfoFromElement(image)).resolves.toMatchObject({
      type: 'image',
      src: 'https://example.com/loaded.png',
      width: 640,
      height: 480,
    })

    expect(decode).toHaveBeenCalledTimes(1)

    decode.mockRestore()
  })

  it('should load a linked image without forcing a CORS request', async () => {
    const decode = vi
      .spyOn(HTMLImageElement.prototype, 'decode')
      .mockResolvedValue(undefined)

    const info = await resolveImageInfoFromLink(
      'https://example.com/linked.png',
    )

    expect(info).toMatchObject({
      type: 'image',
      src: 'https://example.com/linked.png',
      msrc: 'https://example.com/linked.png',
      alt: '',
    })

    // a cross-origin image without CORS headers must still load, so the
    // element must not be requested anonymously
    const image = info.element as HTMLImageElement

    expect(image.crossOrigin).not.toBe('anonymous')
    expect(image.src).toBe('https://example.com/linked.png')

    decode.mockRestore()
  })
})
