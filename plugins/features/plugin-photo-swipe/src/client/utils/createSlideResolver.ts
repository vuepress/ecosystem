import type PhotoSwipe from 'photoswipe'
import type { SlideData } from 'photoswipe'

import { createErrorPlaceholder } from './errorPlaceholder.js'

/**
 * Create a resolver that fills the slide data on demand
 *
 * PhotoSwipe asks for the data of a slide only when it is created, so resolving
 * lazily prevents every image on the page from being decoded at once.
 *
 * 创建按需填充幻灯片数据的解析器
 *
 * PhotoSwipe 仅在创建幻灯片时才会请求其数据，因此延迟解析可避免一次性解码页面上的所有图片。
 *
 * @param photoSwipe - PhotoSwipe instance / PhotoSwipe 实例
 * @param dataSource - Slide data to update / 待更新的幻灯片数据
 * @param isCurrent - Whether the instance is still the active one / 实例是否仍为当前实例
 * @param loadSlideData - Load the data of a slide index / 加载指定幻灯片索引的数据
 * @returns Resolve function for a slide index / 指定幻灯片索引的解析函数
 */
export const createSlideResolver = (
  photoSwipe: PhotoSwipe,
  dataSource: SlideData[],
  isCurrent: () => boolean,
  loadSlideData: (index: number) => Promise<SlideData> | null,
): ((index: number) => void) => {
  const resolvedIndices = new Set<number>()
  const resolvingIndices = new Set<number>()

  return (index: number): void => {
    const slideData = dataSource[index]

    if (!slideData || resolvedIndices.has(index) || resolvingIndices.has(index))
      return

    // the data source already contains the final data of a painted image
    if (!slideData.html) {
      resolvedIndices.add(index)
      return
    }

    resolvingIndices.add(index)

    const request = loadSlideData(index)

    if (!request) {
      resolvingIndices.delete(index)
      return
    }

    void (async (): Promise<void> => {
      try {
        const data = await request

        // the instance may have been replaced while the image was resolving
        if (!isCurrent()) return

        resolvedIndices.add(index)
        dataSource.splice(index, 1, data)
        photoSwipe.refreshSlideContent(index)
      } catch (err) {
        // oxlint-disable-next-line no-console
        console.warn(`[photo-swipe]: ${String(err)}`)

        // the instance may have been replaced while the image was resolving
        if (!isCurrent()) return

        resolvedIndices.add(index)
        dataSource.splice(
          index,
          1,
          createErrorPlaceholder(photoSwipe.options.errorMsg),
        )
        photoSwipe.refreshSlideContent(index)
      } finally {
        resolvingIndices.delete(index)
      }
    })()
  }
}
