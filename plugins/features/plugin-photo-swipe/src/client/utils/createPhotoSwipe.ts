import { useEventListener } from '@vueuse/core'
import type PhotoSwipe from 'photoswipe'
import type { SlideData } from 'photoswipe'

import type { PhotoSwipeOptions } from '../helpers/index.js'
import type { PhotoSwipeBehaviorOptions } from '../typings.js'
import { destroyPhotoSwipe } from './destroyPhotoSwipe.js'
import { createErrorPlaceholder } from './errorPlaceholder.js'
import { resolveImageInfoFromLink } from './images.js'
import { LOADING_ICON } from './loadingIcon.js'
import { setupPhotoSwipe } from './setupPhotoSwipe.js'

/**
 * PhotoSwipe state interface
 *
 * PhotoSwipe 状态接口
 */
export interface PhotoSwipeState {
  /**
   * Open PhotoSwipe at specific index
   *
   * A previously opened instance is destroyed first.
   *
   * 在指定索引打开 PhotoSwipe
   *
   * 之前打开的实例会先被销毁。
   *
   * @param index - Image index / 图片索引
   */
  open: (index: number) => void

  /**
   * Close PhotoSwipe
   *
   * 关闭 PhotoSwipe
   */
  close: () => void

  /**
   * Destroy PhotoSwipe instance
   *
   * 销毁 PhotoSwipe 实例
   */
  destroy: () => void
}

const getDataSource = (
  imageLinks: string[],
  photoswipe: PhotoSwipe,
  isCurrent: () => boolean,
): SlideData[] => {
  const dataSource = imageLinks.map<SlideData>((link) => ({
    html: LOADING_ICON,
    msrc: link,
  }))

  imageLinks.forEach((link, index) => {
    void (async (): Promise<void> => {
      try {
        const data = await resolveImageInfoFromLink(link)

        // the instance may have been replaced while the image was resolving
        if (!isCurrent()) return

        dataSource.splice(index, 1, data)
        photoswipe.refreshSlideContent(index)
      } catch (err) {
        // oxlint-disable-next-line no-console
        console.warn(`[photo-swipe]: ${String(err)}`)

        if (!isCurrent()) return

        dataSource.splice(
          index,
          1,
          createErrorPlaceholder(photoswipe.options.errorMsg),
        )
        photoswipe.refreshSlideContent(index)
      }
    })()
  })

  return dataSource
}

/**
 * Create PhotoSwipe instance
 *
 * 创建 PhotoSwipe 实例
 *
 * @example
 *   import { createPhotoSwipe } from '@vuepress/plugin-photo-swipe/client'
 *
 *   const state = await createPhotoSwipe(
 *     ['https://example.com/image1.jpg', 'https://example.com/image2.jpg'],
 *     {
 *       download: true,
 *       fullscreen: true,
 *     },
 *   )
 *
 *   // Open first image
 *   state.open(0)
 *
 * @param images - Image links / 图片链接
 * @param scrollToClose - Whether to close the current image when scrolling /
 *   是否在滚动时关闭当前图片
 * @param download - Whether to enable the download button / 是否启用下载按钮
 * @param fullscreen - Whether to enable the fullscreen button / 是否启用全屏按钮
 * @param photoSwipeOptions - Rest PhotoSwipe options / 其余 PhotoSwipe 选项
 * @returns PhotoSwipe state / 可操作的 PhotoSwipe 状态
 */
export const createPhotoSwipe = async (
  images: string[],
  {
    scrollToClose = true,
    download = true,
    fullscreen = true,
    ...photoSwipeOptions
  }: PhotoSwipeBehaviorOptions & PhotoSwipeOptions,
): Promise<PhotoSwipeState> => {
  const { default: PhotoSwipe } = await import(
    /* webpackChunkName: "photo-swipe" */ 'photoswipe'
  )
  let currentPhotoSwipe: PhotoSwipe | null = null

  // close the current image on scrolling, the same as the composable
  const stopScrollListener = useEventListener('wheel', () => {
    if (scrollToClose) currentPhotoSwipe?.close()
  })

  return {
    open: (index: number): void => {
      // a previous instance would otherwise stay alive and keep its listeners
      if (currentPhotoSwipe) destroyPhotoSwipe(currentPhotoSwipe)
      currentPhotoSwipe = null

      const photoSwipe = new PhotoSwipe({
        preloaderDelay: 0,
        showHideAnimationType: 'zoom',
        ...photoSwipeOptions,
        index,
        ...(scrollToClose
          ? { closeOnVerticalDrag: true, wheelToZoom: false }
          : {}),
      })

      currentPhotoSwipe = photoSwipe

      setupPhotoSwipe(photoSwipe, { download, fullscreen })

      photoSwipe.options.dataSource = getDataSource(
        images,
        photoSwipe,
        () => currentPhotoSwipe === photoSwipe,
      )

      // photoSwipe.addFilter('placeholderSrc', () => images[index])
      photoSwipe.init()

      photoSwipe.on('destroy', () => {
        // a newer instance may already have replaced this one
        if (currentPhotoSwipe !== photoSwipe) return

        currentPhotoSwipe = null
      })
    },

    close: (): void => {
      currentPhotoSwipe?.close()
    },

    destroy: (): void => {
      if (currentPhotoSwipe) destroyPhotoSwipe(currentPhotoSwipe)
      currentPhotoSwipe = null
      stopScrollListener()
    },
  }
}
