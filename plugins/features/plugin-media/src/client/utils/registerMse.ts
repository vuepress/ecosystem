declare const DASHJS_INSTALLED: boolean
declare const HLS_JS_INSTALLED: boolean
declare const MPEGTS_JS_INSTALLED: boolean

export const SUPPORTED_VIDEO_TYPES = ['mp4', 'mp3', 'webm', 'ogg']

if (typeof DASHJS_INSTALLED !== 'undefined' && DASHJS_INSTALLED)
  SUPPORTED_VIDEO_TYPES.push('mpd', 'dash')

if (typeof HLS_JS_INSTALLED !== 'undefined' && HLS_JS_INSTALLED)
  SUPPORTED_VIDEO_TYPES.push('m3u8', 'hls')

if (typeof MPEGTS_JS_INSTALLED !== 'undefined' && MPEGTS_JS_INSTALLED)
  SUPPORTED_VIDEO_TYPES.push('ts', 'flv')

/**
 * Get the media type from the file extension of a URL
 *
 * 从 URL 的文件扩展名获取媒体类型
 *
 * The query string and the hash are not part of the file name, so they are
 * removed before the extension is read.
 *
 * 查询字符串与哈希不属于文件名，因此在读取扩展名前会被移除。
 *
 * @param url - Media URL / 媒体地址
 * @returns The file extension, or the last path segment when the URL has no
 *   extension / 文件扩展名；URL 无扩展名时返回最后一段路径
 */
export const getTypeByUrl = (url: string): string =>
  url.split(/[?#]/u)[0].split('.').pop() ?? ''

export const registerMseDash = async (
  mediaElement: HTMLMediaElement,
  src: string,
  onDestroy: (destroy: () => void) => void,
  autoPlay = false,
  startTime = 0,
): Promise<void> => {
  if (typeof DASHJS_INSTALLED !== 'undefined' && DASHJS_INSTALLED) {
    const { MediaPlayer, supportsMediaSource } = await import(
      /* webpackChunkName: "dashjs" */ 'dashjs'
    )

    if (supportsMediaSource()) {
      // oxlint-disable-next-line new-cap
      const dashPlayer = MediaPlayer().create()

      dashPlayer.initialize(mediaElement, src, autoPlay, startTime)

      onDestroy(() => {
        dashPlayer.destroy()
      })
    }
  }
}

export const registerMseFlv = async (
  mediaElement: HTMLMediaElement,
  src: string,
  onDestroy: (destroy: () => void) => void,
): Promise<void> => {
  if (typeof MPEGTS_JS_INSTALLED !== 'undefined' && MPEGTS_JS_INSTALLED) {
    const mpegts = (
      await import(
        /* webpackChunkName: "mpegts.js" */ 'mpegts.js/dist/mpegts.js'
      )
    ).default

    if (mpegts.isSupported()) {
      const flvPlayer = mpegts.createPlayer({
        type: 'flv',
        url: src,
      })

      flvPlayer.attachMediaElement(mediaElement)
      flvPlayer.load()

      onDestroy(() => {
        flvPlayer.destroy()
      })
    }
  }
}

export const registerMseHls = async (
  mediaElement: HTMLMediaElement,
  src: string,
  onDestroy: (destroy: () => void) => void,
): Promise<void> => {
  if (
    mediaElement.canPlayType('application/x-mpegURL') ||
    mediaElement.canPlayType('application/vnd.apple.mpegURL')
  ) {
    mediaElement.src = src
  } else if (typeof HLS_JS_INSTALLED !== 'undefined' && HLS_JS_INSTALLED) {
    const HLS = (
      await import(/* webpackChunkName: "hls.js" */ 'hls.js/dist/hls.min.js')
    ).default

    if (HLS.isSupported()) {
      const hlsInstance = new HLS()

      hlsInstance.attachMedia(mediaElement)
      hlsInstance.on(HLS.Events.MEDIA_ATTACHED, () => {
        hlsInstance.loadSource(src)
      })

      onDestroy(() => {
        hlsInstance.destroy()
      })
    }
  }
}
