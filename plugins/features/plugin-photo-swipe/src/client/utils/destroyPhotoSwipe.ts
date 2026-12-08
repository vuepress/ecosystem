import type PhotoSwipe from 'photoswipe'

/**
 * Destroy a PhotoSwipe instance
 *
 * PhotoSwipe ignores `destroy()` while the opening animation is running, so the
 * call is retried when the animation ends. Otherwise a replaced instance stays
 * open without any reference to it, and nothing can close it anymore.
 *
 * 销毁 PhotoSwipe 实例
 *
 * PhotoSwipe 在打开动画运行期间会忽略
 * `destroy()`，因此在动画结束时重试。否则被替换的实例会在无人引用的情况下保持打开，且无法再被关闭。
 *
 * @param photoSwipe - PhotoSwipe instance / PhotoSwipe 实例
 */
export const destroyPhotoSwipe = (photoSwipe: PhotoSwipe): void => {
  photoSwipe.destroy()

  // the destroy went through, no retry is needed
  if (photoSwipe.isDestroying) return

  photoSwipe.on('openingAnimationEnd', () => {
    photoSwipe.destroy()
  })
}
