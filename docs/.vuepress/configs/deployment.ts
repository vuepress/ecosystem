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
 * Origin of the production site, without the base path or a trailing slash.
 *
 * It is the address of the site people are meant to find, so it is the
 * canonical URL of every page, no matter which deployment the page is read
 * from.
 *
 * 生产站点的源站，不含基础路径与末尾斜杠。
 *
 * 这是希望用户访问的地址，因此无论页面来自哪个部署，它都是页面的首选地址。
 */
export const productionHostname = 'https://ecosystem.vuepress.dev'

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
  process.env.SITE_HOSTNAME ?? productionHostname
).replace(/\/+$/u, '')

/**
 * Whether the current build is a copy of the production site.
 *
 * The GitHub Pages mirror is deployed from `main`, and search engines should
 * never index it: it serves the same content under another host, and a page
 * found there must point search engines at the production site instead.
 *
 * 当前构建是否为生产站点的副本。
 *
 * GitHub Pages 镜像随 `main` 部署，搜索引擎不应索引它：同样的内容挂在另一个域名下，在那里抓到的页面必须把搜索引擎指向生产站点。
 */
export const isMirror = hostname !== productionHostname
