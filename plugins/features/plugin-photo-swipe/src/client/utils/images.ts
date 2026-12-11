import type { SlideData } from 'photoswipe'

/**
 * Resolve the slide data of an image element
 *
 * 解析图片元素的幻灯片数据
 *
 * @param imageElement - Image element / 图片元素
 * @returns Slide data of the image / 图片的幻灯片数据
 */
export const resolveImageInfoFromElement = async (
  imageElement: HTMLImageElement,
): Promise<SlideData> => {
  try {
    await imageElement.decode()
  } catch {
    throw new Error(`Image decoding failed: ${imageElement.src}`)
  }

  return {
    type: 'image',
    element: imageElement,
    src: imageElement.src,
    width: imageElement.naturalWidth,
    height: imageElement.naturalHeight,
    alt: imageElement.alt,
    msrc: imageElement.src,
  }
}

/**
 * Resolve the slide data of an image link
 *
 * 解析图片链接的幻灯片数据
 *
 * @param imageLink - Image link / 图片链接
 * @returns Slide data of the image / 图片的幻灯片数据
 */
export const resolveImageInfoFromLink = async (
  imageLink: string,
): Promise<SlideData> => {
  const el = new Image()

  el.src = imageLink

  return resolveImageInfoFromElement(el)
}
