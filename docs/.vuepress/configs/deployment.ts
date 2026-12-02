import process from 'node:process'

/**
 * Base path the site is deployed to, with a leading and a trailing slash.
 *
 * Defaults to `/`. The GitHub Pages mirror is served from a sub path, and
 * passes `/ecosystem/` through the `BASE` environment variable.
 *
 * 站点部署的基础路径，以斜杠开头并结尾。
 *
 * 默认为 `/`。GitHub Pages 镜像部署在子路径下，通过 `BASE` 环境变量传入 `/ecosystem/`。
 */
export const base = (process.env.BASE as '/' | `/${string}/` | undefined) ?? '/'

/**
 * Origin the site is served from, without the base path or a trailing slash.
 *
 * Canonical URLs, `og:url`, sitemap entries and feeds are built by joining this
 * origin, the base path and the page path, so it must not contain the base. The
 * GitHub Pages mirror passes its own origin through `SITE_HOSTNAME`.
 *
 * 站点所在的源站，不含基础路径与末尾斜杠。
 *
 * Canonical、`og:url`、sitemap 与 feed 中的地址由源站、基础路径和页面路径拼接而成， 因此这里不能包含基础路径。GitHub
 * Pages 镜像通过 `SITE_HOSTNAME` 传入自己的源站。
 */
export const hostname = (
  process.env.SITE_HOSTNAME ?? 'https://ecosystem.vuejs.press'
).replace(/\/+$/u, '')
