import type { SlideData } from 'photoswipe'

import { LOADING_ICON } from './loadingIcon.js'

/**
 * Whether the image element is painted already
 *
 * 图片元素是否已经绘制完成
 *
 * @param imageElement - Image element / 图片元素
 * @returns Whether the image is loaded / 图片是否已加载
 */
const isImageLoaded = (imageElement: HTMLImageElement): boolean =>
  imageElement.complete && imageElement.naturalWidth > 0

/**
 * Get the slide data of the painted image element
 *
 * The image is already decoded by the browser, so its size is available
 * synchronously.
 *
 * 获取已绘制图片元素的幻灯片数据
 *
 * 图片已由浏览器解码，因此可同步获取其尺寸。
 *
 * @param imageElement - Image element / 图片元素
 * @returns Slide data / 幻灯片数据
 */
const getLoadedImageSlideData = (
  imageElement: HTMLImageElement,
): SlideData => ({
  type: 'image',
  element: imageElement,
  src: imageElement.src,
  width: imageElement.naturalWidth,
  height: imageElement.naturalHeight,
  alt: imageElement.alt,
  msrc: imageElement.src,
})

/**
 * Get the initial slide data of an image element
 *
 * A painted image gets its final data synchronously, which keeps the opening
 * zoom animation working. A pending image falls back to the loading
 * placeholder, and its data can be resolved later with
 * {@link resolveImageInfoFromElement}.
 *
 * 获取图片元素的初始幻灯片数据
 *
 * 已绘制的图片会同步获得最终数据，从而保证打开时的缩放动画正常工作。尚未绘制的图片则回退到加载占位，稍后可通过
 * {@link resolveImageInfoFromElement} 解析数据。
 *
 * @param imageElement - Image element / 图片元素
 * @returns Slide data / 幻灯片数据
 */
export const getImageSlideData = (imageElement: HTMLImageElement): SlideData =>
  isImageLoaded(imageElement)
    ? getLoadedImageSlideData(imageElement)
    : {
        html: LOADING_ICON,
        element: imageElement,
        msrc: imageElement.src,
      }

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
  // the image is painted already, so decoding it again is wasted work and
  // would delay the opening animation
  if (isImageLoaded(imageElement)) return getLoadedImageSlideData(imageElement)

  try {
    await imageElement.decode()
  } catch {
    // some browsers reject decode() for an image that is actually usable
    if (isImageLoaded(imageElement))
      return getLoadedImageSlideData(imageElement)

    throw new Error(`Image decoding failed: ${imageElement.src}`)
  }

  return getLoadedImageSlideData(imageElement)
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
