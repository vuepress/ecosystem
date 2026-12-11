import { useFullscreen } from '@vueuse/core'
import type PhotoSwipe from 'photoswipe'

/**
 * Register the UI elements and the behaviors of a PhotoSwipe instance
 *
 * 为 PhotoSwipe 实例注册 UI 元素与行为
 *
 * @param photoSwipe - PhotoSwipe instance / PhotoSwipe 实例
 * @param download - Whether to register the download button / 是否注册下载按钮
 * @param fullscreen - Whether to register the fullscreen button / 是否注册全屏按钮
 */
export const setupPhotoSwipe = (
  photoSwipe: PhotoSwipe,
  {
    download = true,
    fullscreen = true,
  }: { download?: boolean; fullscreen?: boolean } = {},
): void => {
  photoSwipe.on('uiRegister', () => {
    // add bullets indicator
    photoSwipe.ui!.registerElement({
      name: 'bulletsIndicator',
      className: 'vp-photo-swipe-bullets-indicator',
      appendTo: 'wrapper',
      onInit: (el) => {
        const bullets: HTMLElement[] = []
        let prevIndex = -1

        for (let i = 0; i < photoSwipe.getNumItems(); i++) {
          const bullet = document.createElement('div')

          bullet.className = 'vp-photo-swipe-bullet'
          bullet.addEventListener('click', (event: Event) => {
            photoSwipe.goTo(bullets.indexOf(event.target as HTMLElement))
          })
          bullets.push(bullet)
          el.append(bullet)
        }

        photoSwipe.on('change', () => {
          if (prevIndex >= 0) bullets[prevIndex]?.classList.remove('active')

          // the image collection may be empty, e.g. before a slide is loaded
          bullets[photoSwipe.currIndex]?.classList.add('active')
          prevIndex = photoSwipe.currIndex
        })
      },
    })

    // add fullscreen button if supported
    if (fullscreen) {
      const { isSupported, toggle } = useFullscreen()

      if (isSupported.value) {
        photoSwipe.ui!.registerElement({
          name: 'fullscreen',
          order: 7,
          isButton: true,

          html: '<svg class="pswp__icn" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg"><path d="M249.5 270.833H437v-75H212a37.5 37.5 0 0 0-37.5 37.5v225h75v-187.5zm-37.5 600h225v-75H249.5v-187.5h-75v225a37.5 37.5 0 0 0 37.5 37.5zm637.5-37.5v-225h-75v187.5H587v75h225a37.5 37.5 0 0 0 37.5-37.5zM587 270.833h187.5v187.5h75v-225a37.5 37.5 0 0 0-37.5-37.5H587v75z"/></svg>',

          onClick: () => {
            void toggle()
          },
        })
      }
    }

    if (download) {
      // add download button
      photoSwipe.ui!.registerElement({
        name: 'download',
        order: 8,
        isButton: true,
        tagName: 'a',
        // keep the class given by PhotoSwipe, and add a class of our own to
        // style the disabled state
        className: 'pswp__button--download vp-photo-swipe-download',

        // SVG with outline
        html: {
          isCustomSVG: true,
          inner:
            '<path d="M20.5 14.3 17.1 18V10h-2.2v7.9l-3.4-3.6L10 16l6 6.1 6-6.1-1.5-1.6ZM23 23H9v2h14" id="pswp__icn-download"/>',
          outlineID: 'pswp__icn-download',
        },

        onInit: (el) => {
          el.setAttribute('download', '')
          el.setAttribute('target', '_blank')
          el.setAttribute('rel', 'noopener')

          photoSwipe.on('change', () => {
            const { src } = photoSwipe.currSlide!.data

            // the current slide may not have a source, e.g. the image failed
            // to load and an error placeholder is displayed instead
            if (src) {
              el.setAttribute('href', src)
              el.removeAttribute('aria-disabled')
            } else {
              el.removeAttribute('href')
              el.setAttribute('aria-disabled', 'true')
            }
          })
        },
      })
    }
  })
}
