import { isArray, isString, useLocale } from '@vuepress/helper/client'
import { useEventListener } from '@vueuse/core'
import type PhotoSwipe from 'photoswipe'
import type { SlideData } from 'photoswipe'
import { computed, onMounted, onUnmounted } from 'vue'
import { useFrontmatter } from 'vuepress/client'

import type { PhotoSwipePluginLocaleData } from '../../shared/index.js'
import { usePhotoSwipeOptions } from '../helpers/index.js'
import type { PhotoSwipeBehaviorOptions } from '../typings.js'
import {
  createErrorPlaceholder,
  destroyPhotoSwipe,
  LOADING_ICON,
  resolveImageInfoFromElement,
  setupPhotoSwipe,
} from '../utils/index.js'

import 'photoswipe/dist/photoswipe.css'
import '../styles/photo-swipe.scss'

/**
 * Options for usePhotoSwipe composable
 *
 * UsePhotoSwipe 组合式函数的选项
 */
export interface UsePhotoSwipeOptions extends PhotoSwipeBehaviorOptions {
  /**
   * Image selector
   *
   * 图片选择器
   */
  selector: string[] | string

  /**
   * Locale data
   *
   * 多语言数据
   */
  locales: Record<
    string,
    Record<`${keyof PhotoSwipePluginLocaleData}Title`, string>
  >
}

/**
 * Replace the loading placeholder of each image with the resolved image data
 *
 * 将每张图片的加载占位替换为解析后的图片数据
 *
 * @param photoSwipe - PhotoSwipe instance / PhotoSwipe 实例
 * @param images - Image elements to resolve / 待解析的图片元素
 * @param dataSource - Slide data to update / 待更新的幻灯片数据
 * @param isCurrent - Whether the instance is still the active one / 实例是否仍为当前实例
 */
const resolveSlideData = (
  photoSwipe: PhotoSwipe,
  images: HTMLImageElement[],
  dataSource: SlideData[],
  isCurrent: () => boolean,
): void => {
  void images.map((image, imageIndex) =>
    (async (): Promise<void> => {
      try {
        const data = await resolveImageInfoFromElement(image)

        if (!isCurrent()) return
        dataSource.splice(imageIndex, 1, data)
        photoSwipe.refreshSlideContent(imageIndex)
      } catch (err) {
        // oxlint-disable-next-line no-console
        console.warn(`[photo-swipe]: ${String(err)}`)

        if (!isCurrent()) return
        dataSource.splice(
          imageIndex,
          1,
          createErrorPlaceholder(photoSwipe.options.errorMsg),
        )
        photoSwipe.refreshSlideContent(imageIndex)
      }
    })(),
  )
}

/**
 * Use PhotoSwipe composable
 *
 * 使用 PhotoSwipe 组合式函数
 *
 * @example
 *   import { usePhotoSwipe } from '@vuepress/plugin-photo-swipe/client'
 *
 *   usePhotoSwipe({
 *     selector: 'img',
 *     locales: {
 *       '/': {
 *         closeTitle: 'Close',
 *         downloadTitle: 'Download',
 *       },
 *     },
 *     download: true,
 *     fullscreen: true,
 *   })
 *
 * @param selector - Image selector / 图片选择器
 * @param locales - Locale data / 多语言数据
 * @param download - Whether to enable the download button / 是否启用下载按钮
 * @param fullscreen - Whether to enable the fullscreen button / 是否启用全屏按钮
 * @param scrollToClose - Whether to close the current image when scrolling /
 *   是否在滚动时关闭当前图片
 */
export const usePhotoSwipe = ({
  selector,
  locales,
  download = true,
  fullscreen = true,
  scrollToClose = true,
}: UsePhotoSwipeOptions): void => {
  const photoSwipeOptions = usePhotoSwipeOptions()
  const locale = useLocale(locales)
  const frontmatter = useFrontmatter<{ photoSwipe: boolean | string }>()

  const imageSelector = computed(() => {
    const { photoSwipe } = frontmatter.value

    return photoSwipe === false
      ? null
      : isString(photoSwipe)
        ? photoSwipe
        : isArray(selector)
          ? selector.join(', ')
          : selector
  })

  const options = computed(() => ({
    ...photoSwipeOptions.value,
    ...locale.value,
    // fall back to the localized message when the user does not set one
    errorMsg: photoSwipeOptions.value.errorMsg ?? locale.value.errorMsgTitle,
    download,
    fullscreen,
    scrollToClose,
  }))

  let photoSwipeLoader: Promise<typeof PhotoSwipe> | null = null
  let photoSwipeRequestId = 0
  let photoSwipe: PhotoSwipe | null = null

  const initPhotoSwipe = async (event: MouseEvent): Promise<void> => {
    const el = event.target as HTMLImageElement

    if (
      // not enabled
      !imageSelector.value ||
      // Photoswipe is not being loaded
      !photoSwipeLoader ||
      // not an matched element
      !el.matches(imageSelector.value)
    )
      return

    // there is an active instance, replace it with the new one
    if (photoSwipe) destroyPhotoSwipe(photoSwipe)
    photoSwipe = null

    // claim the id before awaiting the loader, so that a second click during
    // the import does not create another instance
    photoSwipeRequestId += 1
    const id = photoSwipeRequestId
    const PhotoSwipeConstructor = await photoSwipeLoader

    // another click has taken over while the loader was resolving
    if (photoSwipeRequestId !== id) return

    const images = [
      ...document.querySelectorAll<HTMLImageElement>(imageSelector.value),
    ]
    const dataSource = images.map<SlideData>((image) => ({
      html: LOADING_ICON,
      element: image,
      msrc: image.src,
    }))

    const instance = new PhotoSwipeConstructor({
      preloaderDelay: 0,
      showHideAnimationType: 'zoom',
      ...options.value,
      dataSource,
      index: images.indexOf(el),
      ...(scrollToClose
        ? { closeOnVerticalDrag: true, wheelToZoom: false }
        : {}),
    })

    photoSwipe = instance

    setupPhotoSwipe(instance, { download, fullscreen })

    instance.init()

    instance.on('destroy', () => {
      // a newer instance may already have replaced this one
      if (photoSwipe !== instance) return

      photoSwipe = null
    })

    resolveSlideData(
      instance,
      images,
      dataSource,
      () => photoSwipe === instance,
    )
  }

  useEventListener('click', initPhotoSwipe, { passive: true })
  useEventListener('wheel', () => {
    if (options.value.scrollToClose) photoSwipe?.close()
  })

  onMounted(() => {
    if (__VUEPRESS_SSR__) return

    const rIC =
      'requestIdleCallback' in window ? window.requestIdleCallback : setTimeout

    rIC(() => {
      photoSwipeLoader = import(
        /* webpackChunkName: "photo-swipe" */ 'photoswipe'
      ).then(({ default: _PhotoSwipe }) => _PhotoSwipe)
    })
  })

  onUnmounted(() => {
    // invalidate a request that is still waiting for the loader
    photoSwipeRequestId += 1

    if (photoSwipe) destroyPhotoSwipe(photoSwipe)
  })
}
