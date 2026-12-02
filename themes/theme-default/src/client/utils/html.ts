const KNOWN_EXTENSIONS = new Set<string>()

/**
 * Check whether a link points to an HTML page rather than an asset
 *
 * The known asset extensions are collected once from a fixed list plus the
 * `VITE_EXTRA_EXTENSIONS` environment variable. Markdown and HTML are
 * intentionally omitted, as they are pages.
 *
 * 判断链接是否指向 HTML 页面而不是资源文件
 *
 * 已知资源扩展名由固定列表加上 `VITE_EXTRA_EXTENSIONS` 环境变量一次性收集。Markdown 与 HTML
 * 有意不在列表中，因为它们本身就是页面。
 *
 * @param filename - The file path to check / 要检查的文件路径
 * @returns Whether the path is a page / 路径是否指向页面
 */
export const treatAsHtml = (filename: string): boolean => {
  if (KNOWN_EXTENSIONS.size === 0) {
    const extraExts =
      (globalThis as any).process?.env?.VITE_EXTRA_EXTENSIONS ||
      (import.meta as any).env?.VITE_EXTRA_EXTENSIONS ||
      ''
    // md, html? are intentionally omitted
    ;(
      '3g2,3gp,aac,ai,apng,au,avif,bin,bmp,cer,class,conf,crl,css,csv,dll,' +
      'doc,eps,epub,exe,gif,gz,ics,ief,jar,jpe,jpeg,jpg,js,json,jsonld,m4a,' +
      'man,mid,midi,mjs,mov,mp2,mp3,mp4,mpe,mpeg,mpg,mpp,oga,ogg,ogv,ogx,' +
      'opus,otf,p10,p7c,p7m,p7s,pdf,png,ps,qt,roff,rtf,rtx,ser,svg,t,tif,' +
      'tiff,tr,ts,tsv,ttf,txt,vtt,wav,weba,webm,webp,woff,woff2,xhtml,xml,' +
      'yaml,yml,zip' +
      (extraExts && typeof extraExts === 'string' ? ',' + extraExts : '')
    )
      .split(',')
      .forEach((ext) => KNOWN_EXTENSIONS.add(ext))
  }
  const ext = filename.split('.').pop()

  return ext == null || !KNOWN_EXTENSIONS.has(ext.toLowerCase())
}
