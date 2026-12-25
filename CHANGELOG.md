# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.145](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.144...v2.0.0-rc.145) (2026-12-16)

### ⚠ BREAKING CHANGES

- **helper:** `#message-container` is now `#vp-message-container` and `.message-item` is now `.vp-message-item`. Custom styles must use the new selectors; no compatibility alias is provided.
- **highlighter-helper:** prefix code block CSS classes and color variables ([#1602](https://github.com/vuepress/ecosystem/issues/1602))
- **plugin-share:** services now defines the available services instead of
  the default buttons. Use defaultServices for the default buttons.
- **plugin-toc:** the default class names of the TOC are renamed:
  `vuepress-toc` -> `vp-toc`, `vuepress-toc-list` -> `vp-toc-list`,
  `vuepress-toc-item` -> `vp-toc-item`, `vuepress-toc-link` -> `vp-toc-link`.
  Styles that target the old default class names must be updated, or the
  names must be passed explicitly through `renderOptions`.

### ✨ Features

- **helper:** add a composable for guarded async initialization ([#1561](https://github.com/vuepress/ecosystem/issues/1561)) ([645c09b](https://github.com/vuepress/ecosystem/commit/645c09be87653d2fa86dbfb8a2637c1f8f51c1e3))
- **helper:** add createLimiter concurrency utility ([#1660](https://github.com/vuepress/ecosystem/issues/1660)) ([0b6bb66](https://github.com/vuepress/ecosystem/commit/0b6bb66c37af8ed64ac1decc1c816a96ef402112))
- **highlighter-helper:** prefix code block CSS classes and color variables ([#1602](https://github.com/vuepress/ecosystem/issues/1602)) ([cc1c26b](https://github.com/vuepress/ecosystem/commit/cc1c26bc90b608b1a30f5a676b96436104b52560))
- **plugin-copyright:** support the copyright frontmatter key ([#1721](https://github.com/vuepress/ecosystem/issues/1721)) ([efc41cd](https://github.com/vuepress/ecosystem/commit/efc41cdf60b612c87569735bd53da1ed16761eec))
- **plugin-reading-time:** rename the `wordPerMinute` option to `wordsPerMinute` ([#1694](https://github.com/vuepress/ecosystem/issues/1694)) ([fc0909c](https://github.com/vuepress/ecosystem/commit/fc0909cf0fe0db5d9f773c6516e5f7ff2ca87040))
- **plugin-share:** treat services as available services ([#1760](https://github.com/vuepress/ecosystem/issues/1760)) ([cad9d57](https://github.com/vuepress/ecosystem/commit/cad9d57556ee00e1d6c2e7803bdfa0b6b73c97a0))

### 🐛 Bug Fixes

- add uk-UA to built-in locales ([#1758](https://github.com/vuepress/ecosystem/issues/1758)) ([d026962](https://github.com/vuepress/ecosystem/commit/d02696261759ace541bab597aa958583affae3f6))
- **create-vuepress:** stop depending on corepack ([#1566](https://github.com/vuepress/ecosystem/issues/1566)) ([94914bc](https://github.com/vuepress/ecosystem/commit/94914bc0722c92e4de0d551f878ee04c77b9f7d6))
- **create-vuepress:** validate the target directory before theme delegation ([#1576](https://github.com/vuepress/ecosystem/issues/1576)) ([60238b8](https://github.com/vuepress/ecosystem/commit/60238b87cc445c616612eca41255f9e049c517d9))
- escape markdown field and hint locale text ([#1794](https://github.com/vuepress/ecosystem/issues/1794)) ([13bf17c](https://github.com/vuepress/ecosystem/commit/13bf17c277eac75bc4e06a5c845b99e80bf30b16))
- **helper:** avoid header mutation, bare logger prefix and locale typo ([#1582](https://github.com/vuepress/ecosystem/issues/1582)) ([b64cdfd](https://github.com/vuepress/ecosystem/commit/b64cdfdd7e83b84d89e608f683d031bc36c22cca))
- **helper:** fix loading icon variable and transition styles ([#1578](https://github.com/vuepress/ecosystem/issues/1578)) ([3adb84b](https://github.com/vuepress/ecosystem/commit/3adb84bfacd782082df063a8e024c3c364111317))
- **helper:** guard dark mode subscription by scope ([#1586](https://github.com/vuepress/ecosystem/issues/1586)) ([83bd943](https://github.com/vuepress/ecosystem/commit/83bd943bf596b827df66d0afb84807d60d3fcee5))
- **helper:** key package manager cache by depth ([#1567](https://github.com/vuepress/ecosystem/issues/1567)) ([7b75370](https://github.com/vuepress/ecosystem/commit/7b753700a8cfc50eeb526b1202ebaf6367a5c87b))
- **helper:** match page DOM by class tokens and separate block text ([#1572](https://github.com/vuepress/ecosystem/issues/1572)) ([51699c8](https://github.com/vuepress/ecosystem/commit/51699c8311456de9b14e7107bc792768674bb18d))
- **helper:** normalize a bare README path to index.html ([#1573](https://github.com/vuepress/ecosystem/issues/1573)) ([7961238](https://github.com/vuepress/ecosystem/commit/796123816b28dbb6d010bd4d541d0b285c9992d8))
- **helper:** prefix message classes with vp ([#1588](https://github.com/vuepress/ecosystem/issues/1588)) ([2ed310e](https://github.com/vuepress/ecosystem/commit/2ed310e185183e115b4aff4e275409c931ff0b60))
- **helper:** skip excerpt parsing when separator is absent ([#1591](https://github.com/vuepress/ecosystem/issues/1591)) ([7ffa02c](https://github.com/vuepress/ecosystem/commit/7ffa02c4e5105fb6e2be3ba1e6903a9f533470f2))
- **helper:** unblock page clicks and harden toast close ([#1575](https://github.com/vuepress/ecosystem/issues/1575)) ([e74e2d3](https://github.com/vuepress/ecosystem/commit/e74e2d3d55abb4edcf6ba4551cb6f8801ad26112))
- **highlighter-helper, search-helper, shiki-twoslash:** correct style declarations ([#1585](https://github.com/vuepress/ecosystem/issues/1585)) ([a48f574](https://github.com/vuepress/ecosystem/commit/a48f574f588c29f82e15375b3e18fb8baa6e1ffe))
- **highlighter-helper:** guard collapsed lines event targets ([#1565](https://github.com/vuepress/ecosystem/issues/1565)) ([57af19f](https://github.com/vuepress/ecosystem/commit/57af19ff9787ef7ca79041e26593cf40d182b477))
- **highlighter-helper:** resolve empty fence attributes ([#1579](https://github.com/vuepress/ecosystem/issues/1579)) ([fe8e11c](https://github.com/vuepress/ecosystem/commit/fe8e11cb79252ac072d9ce80ec33dcc7f5402fe8))
- honor reduced motion and restore printed details ([#1786](https://github.com/vuepress/ecosystem/issues/1786)) ([97f94c3](https://github.com/vuepress/ecosystem/commit/97f94c34efbb4cd2b787fbb73e44e0070d4c959b))
- make markdown plugin options optional and merge markdown config ([#1802](https://github.com/vuepress/ecosystem/issues/1802)) ([6db80eb](https://github.com/vuepress/ecosystem/commit/6db80eb6149b6ec3fd47e501807cd4df193a888f))
- pass markdown env to inline renderers ([#1768](https://github.com/vuepress/ecosystem/issues/1768)) ([3472a85](https://github.com/vuepress/ecosystem/commit/3472a8530ca67724030719d1fb2be41cf88d9891))
- pass the app to hasGlobalComponent ([#1624](https://github.com/vuepress/ecosystem/issues/1624)) ([de0030d](https://github.com/vuepress/ecosystem/commit/de0030d3601d9d8daed9a3b97f8b8bb1132376ae))
- **plugin-active-header-links:** skip redundant hash clear at page top ([#1650](https://github.com/vuepress/ecosystem/issues/1650)) ([2f648b2](https://github.com/vuepress/ecosystem/commit/2f648b20d394f08ef577a29714dde585040ec0c3))
- **plugin-append-date:** only prepend to a closed frontmatter block ([#1778](https://github.com/vuepress/ecosystem/issues/1778)) ([a3602f6](https://github.com/vuepress/ecosystem/commit/a3602f6354191b96dcfc6a6b686d8004919b7151))
- **plugin-auto-frontmatter:** bound git processes and fix date lookup ([#1642](https://github.com/vuepress/ecosystem/issues/1642)) ([abca79f](https://github.com/vuepress/ecosystem/commit/abca79fc9dba8096ec2f13068be2150e6b1d5c9d))
- **plugin-auto-frontmatter:** keep CRLF in generated frontmatter ([#1644](https://github.com/vuepress/ecosystem/issues/1644)) ([1f31215](https://github.com/vuepress/ecosystem/commit/1f31215b466894782d64c511eef119d4a163e898))
- **plugin-back-to-top:** fix the overlay z-index and the RTL alignment ([#1733](https://github.com/vuepress/ecosystem/issues/1733)) ([50ac357](https://github.com/vuepress/ecosystem/commit/50ac357920090189faf911b9ec35392709b7f347))
- **plugin-back-to-top:** initialize the listeners only when needed ([#1731](https://github.com/vuepress/ecosystem/issues/1731)) ([70fc033](https://github.com/vuepress/ecosystem/commit/70fc033b0831676c675b5a8b2c2f796e7da5855c))
- **plugin-back-to-top:** support uk-UA in the built-in locale codes ([#1717](https://github.com/vuepress/ecosystem/issues/1717)) ([88c694f](https://github.com/vuepress/ecosystem/commit/88c694f0c00d1c7064689948d349df9f3f4b3e63))
- **plugin-cache:** create the render cache during build ([#1639](https://github.com/vuepress/ecosystem/issues/1639)) ([55ab229](https://github.com/vuepress/ecosystem/commit/55ab229dd459281b1ff4b6dc5fa7fdf71fbee1c4))
- **plugin-cache:** keep highlight results for long pages ([#1641](https://github.com/vuepress/ecosystem/issues/1641)) ([a292093](https://github.com/vuepress/ecosystem/commit/a2920938a77c1997658c4e761c86ad2aa3d056ab))
- **plugin-cache:** warn when the deprecated enableInCi option is used ([#1659](https://github.com/vuepress/ecosystem/issues/1659)) ([3c18203](https://github.com/vuepress/ecosystem/commit/3c182034ebae5f8aa2b33d5caa586bfb463921bc))
- **plugin-catalog:** index the catalog paths once ([#1719](https://github.com/vuepress/ecosystem/issues/1719)) ([f0ef5d2](https://github.com/vuepress/ecosystem/commit/f0ef5d238feb094767e71e0dcf39f91de7f5d2ed))
- **plugin-copy-code:** harden inline copy and escape the hint ([#1734](https://github.com/vuepress/ecosystem/issues/1734)) ([0db11b6](https://github.com/vuepress/ecosystem/commit/0db11b6c22128deaf5c9f51cd21f4a78410ad6e5))
- **plugin-copy-code:** prefix the icon variables with the plugin name ([#1744](https://github.com/vuepress/ecosystem/issues/1744)) ([2fc4cdf](https://github.com/vuepress/ecosystem/commit/2fc4cdf9da4491d293da2e02ceab6db4bf1ca3e7))
- **plugin-copyright:** resolve the copy text once and guard the app element ([#1720](https://github.com/vuepress/ecosystem/issues/1720)) ([1ba5005](https://github.com/vuepress/ecosystem/commit/1ba5005d9a5d977affb6d423ba2bed60bf1a99f2))
- **plugin-feed:** keep empty attribute values in encoded xml ([#1560](https://github.com/vuepress/ecosystem/issues/1560)) ([4aa3a28](https://github.com/vuepress/ecosystem/commit/4aa3a28fe447baaca6bab8eaa4bc3ef894dcea52))
- **plugin-git:** complete locales, exports and vars ([#1631](https://github.com/vuepress/ecosystem/issues/1631)) ([c19046f](https://github.com/vuepress/ecosystem/commit/c19046f9e5fd315159d4d2327ff5bc59b8e59f70))
- **plugin-git:** harden changelog parsing and rendering ([#1629](https://github.com/vuepress/ecosystem/issues/1629)) ([943b0f0](https://github.com/vuepress/ecosystem/commit/943b0f074929b8dcfaf742ec38de4fd6fdfc393f))
- **plugin-git:** respect frontmatter feature flags ([#1627](https://github.com/vuepress/ecosystem/issues/1627)) ([0cf5aea](https://github.com/vuepress/ecosystem/commit/0cf5aea93273c9457f0f3d12b978273359efe7c9))
- **plugin-git:** warn when transformContributors is used ([#1655](https://github.com/vuepress/ecosystem/issues/1655)) ([752c040](https://github.com/vuepress/ecosystem/commit/752c040aad8bc4bdb972324d849627a77b5f8d5a))
- **plugin-icon:** escape the icon name in the generated component ([#1759](https://github.com/vuepress/ecosystem/issues/1759)) ([c95db52](https://github.com/vuepress/ecosystem/commit/c95db52524583bf7510b3ff7a7f20044ae0be394))
- **plugin-icon:** escape the names and links embedded into the generated client config ([#1735](https://github.com/vuepress/ecosystem/issues/1735)) ([373e040](https://github.com/vuepress/ecosystem/commit/373e0404bf001cb47da519b5058d6760665c0167))
- **plugin-icon:** filter the scanned elements and cache the icon probing ([#1738](https://github.com/vuepress/ecosystem/issues/1738)) ([431fa66](https://github.com/vuepress/ecosystem/commit/431fa66986307616286c2dd709f60423fe30798a))
- **plugin-links-check:** recognize single-quoted raw html ids ([#1785](https://github.com/vuepress/ecosystem/issues/1785)) ([2a84c33](https://github.com/vuepress/ecosystem/commit/2a84c336ce00405aa795f46f5985cfef604b5ae1))
- **plugin-markdown-chart:** encode Chart.js config and theme options ([#1773](https://github.com/vuepress/ecosystem/issues/1773)) ([53fd30e](https://github.com/vuepress/ecosystem/commit/53fd30ef383e325ab0c793c06d34dc192dc87ac8))
- **plugin-markdown-chart:** harden Mermaid rendering ([#1774](https://github.com/vuepress/ecosystem/issues/1774)) ([48ba8b0](https://github.com/vuepress/ecosystem/commit/48ba8b0bb1bcc7118193977a398d72d9519da090))
- **plugin-markdown-chart:** render ECharts with the active color mode ([#1772](https://github.com/vuepress/ecosystem/issues/1772)) ([3db3915](https://github.com/vuepress/ecosystem/commit/3db3915b230bbf79d77f9d79e36cbacab88f3859))
- **plugin-markdown-chart:** scope Mermaid preview styles and variables ([#1776](https://github.com/vuepress/ecosystem/issues/1776)) ([a47fb57](https://github.com/vuepress/ecosystem/commit/a47fb5717081de34ab3e92cbf8068511e74476d2))
- **plugin-markdown-chart:** use scoped logger ([#1804](https://github.com/vuepress/ecosystem/issues/1804)) ([c6dc604](https://github.com/vuepress/ecosystem/commit/c6dc6042cbe268673395c4654f228c2baa7dd1c5))
- **plugin-markdown-ext:** align client config styles and skip empty configs ([#1798](https://github.com/vuepress/ecosystem/issues/1798)) ([64fe4a8](https://github.com/vuepress/ecosystem/commit/64fe4a88b78e2df22acfdf284f2d8d276dd3a4de))
- **plugin-markdown-file-tree:** avoid extra trailing line and preserve nested code tree selection ([#1799](https://github.com/vuepress/ecosystem/issues/1799)) ([c541cd9](https://github.com/vuepress/ecosystem/commit/c541cd9d225678d6769cf4e919c4e50bdd7be67d))
- **plugin-markdown-file-tree:** keep file tree state in sync ([#1770](https://github.com/vuepress/ecosystem/issues/1770)) ([7662031](https://github.com/vuepress/ecosystem/commit/7662031e962ec980915ca3126dc7cf588e42f86a))
- **plugin-markdown-file-tree:** mark active code blocks reliably ([#1763](https://github.com/vuepress/ecosystem/issues/1763)) ([938aec9](https://github.com/vuepress/ecosystem/commit/938aec966c705f39a8dc9e86c5fb7461929ee069))
- **plugin-markdown-file-tree:** mirror collapsed folder arrow in RTL and dedupe SCSS imports ([#1800](https://github.com/vuepress/ecosystem/issues/1800)) ([5b18c24](https://github.com/vuepress/ecosystem/commit/5b18c242fb73a751ad6ff16b66776e309894ab46))
- **plugin-markdown-file-tree:** skip unrelated iconify scans ([#1781](https://github.com/vuepress/ecosystem/issues/1781)) ([cb5ae32](https://github.com/vuepress/ecosystem/commit/cb5ae32ba67b1a29306f6e8da51fb4f3c515c843))
- **plugin-markdown-hint:** clean up hint styles and consolidate icon masks ([#1796](https://github.com/vuepress/ecosystem/issues/1796)) ([a34fa65](https://github.com/vuepress/ecosystem/commit/a34fa659fa14c700871fbb84c9f4443d26e30ff8))
- **plugin-markdown-include:** avoid duplicate included dependencies ([#1780](https://github.com/vuepress/ecosystem/issues/1780)) ([9e987f5](https://github.com/vuepress/ecosystem/commit/9e987f5fd269c044cb185488b97694e2195897ce))
- **plugin-markdown-math:** resolve client imports ([#1789](https://github.com/vuepress/ecosystem/issues/1789)) ([e5ecba8](https://github.com/vuepress/ecosystem/commit/e5ecba88ec7ddab1432ef6d2938377080461ac61))
- **plugin-markdown-math:** use scoped logger ([#1803](https://github.com/vuepress/ecosystem/issues/1803)) ([1530688](https://github.com/vuepress/ecosystem/commit/1530688c4c0276d068f2daedbeb1fad339f3a0e9))
- **plugin-markdown-preview:** fix preview code block styles ([#1807](https://github.com/vuepress/ecosystem/issues/1807)) ([5933f03](https://github.com/vuepress/ecosystem/commit/5933f03d86ac843816067006d2f95a18ab5a3cfe))
- **plugin-markdown-preview:** restore shared collapse state ([#1775](https://github.com/vuepress/ecosystem/issues/1775)) ([ae6ca80](https://github.com/vuepress/ecosystem/commit/ae6ca80fa9289b1536855b2db196653db0b1c7b6))
- **plugin-markdown-raw:** harden postcss style isolation ([#1793](https://github.com/vuepress/ecosystem/issues/1793)) ([2912e63](https://github.com/vuepress/ecosystem/commit/2912e63e7e4df0c52fe8012db6112b77f2508bdc))
- **plugin-markdown-stylize:** handle unclosed quotes in window attributes ([#1791](https://github.com/vuepress/ecosystem/issues/1791)) ([5c492a0](https://github.com/vuepress/ecosystem/commit/5c492a0777633e0a016583579ff99e65909d2ba9))
- **plugin-markdown-tab:** keep tab_open tokens intact in code tabs ([#1792](https://github.com/vuepress/ecosystem/issues/1792)) ([e899fcd](https://github.com/vuepress/ecosystem/commit/e899fcd659b2da10d460553eeebb5fe4065a65b5))
- **plugin-markdown-tab:** keep tabs reactive to prop changes ([#1784](https://github.com/vuepress/ecosystem/issues/1784)) ([3fad742](https://github.com/vuepress/ecosystem/commit/3fad7424ee237efd22359dccb821078fd9ea489e))
- **plugin-markdown-tab:** scale code tab corner gradients and add color fallback ([#1801](https://github.com/vuepress/ecosystem/issues/1801)) ([1acb8c8](https://github.com/vuepress/ecosystem/commit/1acb8c88263a469a2da2c535856f076ef903bf0a))
- **plugin-media:** keep the Video.js entry resolvable ([#1726](https://github.com/vuepress/ecosystem/issues/1726)) ([ed91f89](https://github.com/vuepress/ecosystem/commit/ed91f89204c114354c8e637506a4602546476bec))
- **plugin-notice:** resolve the content files from the source directory ([#1736](https://github.com/vuepress/ecosystem/issues/1736)) ([9ef60d2](https://github.com/vuepress/ecosystem/commit/9ef60d26101f6d46041f3e02e790005d42adc197))
- **plugin-nprogress:** align the bar and rename the color variable ([#1745](https://github.com/vuepress/ecosystem/issues/1745)) ([f2ac1e2](https://github.com/vuepress/ecosystem/commit/f2ac1e26b84254a6ee762eeff4907011eaf9ddbf))
- **plugin-nprogress:** bundle the helper in SSR ([#1756](https://github.com/vuepress/ecosystem/issues/1756)) ([58414ae](https://github.com/vuepress/ecosystem/commit/58414ae1fd1e323acb4a7d14485cdeda7ce8069c))
- **plugin-nprogress:** restart the trickle loop and clean up the router hooks ([#1730](https://github.com/vuepress/ecosystem/issues/1730)) ([9aefb54](https://github.com/vuepress/ecosystem/commit/9aefb540f2759f032b9c4927ec3b8c76d929dbd3))
- **plugin-photo-swipe:** keep the wheel listener passive ([#1729](https://github.com/vuepress/ecosystem/issues/1729)) ([7efabde](https://github.com/vuepress/ecosystem/commit/7efabde0db3884f4b8a732514b2f0bdb538150c4))
- **plugin-photo-swipe:** resolve the slide data lazily ([#1728](https://github.com/vuepress/ecosystem/issues/1728)) ([c103ece](https://github.com/vuepress/ecosystem/commit/c103ecef99b612dfa36b4f93fbbfb74678234b80))
- **plugin-photo-swipe:** transition the bullet background ([#1746](https://github.com/vuepress/ecosystem/issues/1746)) ([36d942c](https://github.com/vuepress/ecosystem/commit/36d942cbe3e7a2943e0eec693def65875d449b71))
- **plugin-prismjs:** read highlighter options from markdown.code ([#1765](https://github.com/vuepress/ecosystem/issues/1765)) ([1f1357a](https://github.com/vuepress/ecosystem/commit/1f1357a4a659776e3d164d2e46df8b6a04a04a90))
- **plugin-prismjs:** support SQL comments for word highlight notation ([#1788](https://github.com/vuepress/ecosystem/issues/1788)) ([fa237ce](https://github.com/vuepress/ecosystem/commit/fa237cea90ff63236acc2b4db6821355549ff6cc))
- **plugin-prismjs:** treat meta highlight words literally ([#1777](https://github.com/vuepress/ecosystem/issues/1777)) ([a16dca5](https://github.com/vuepress/ecosystem/commit/a16dca52b747d85a1b477884973a40b9c9fc96aa))
- **plugin-reading-time:** add uk-UA locale and fix the Ukrainian wording ([#1677](https://github.com/vuepress/ecosystem/issues/1677)) ([1cdfcab](https://github.com/vuepress/ecosystem/commit/1cdfcab3699815f5c82055c460536ae37c3b6ab7))
- **plugin-reading-time:** guard invalid reading speed ([#1683](https://github.com/vuepress/ecosystem/issues/1683)) ([844855c](https://github.com/vuepress/ecosystem/commit/844855cbb7d9d7eea1f44254f8b0cceed08d7c59))
- **plugin-redirect:** load switch styles and locales only when needed ([#1637](https://github.com/vuepress/ecosystem/issues/1637)) ([d916030](https://github.com/vuepress/ecosystem/commit/d9160300cbfbc688cc92dae34564dddac4a0deba))
- **plugin-redirect:** polish locales, RTL styles and public exports ([#1638](https://github.com/vuepress/ecosystem/issues/1638)) ([d20f7ca](https://github.com/vuepress/ecosystem/commit/d20f7caaed5e4be2a7dda5103b95b7eb213b794a))
- **plugin-redirect:** preserve query and hash on redirects ([#1632](https://github.com/vuepress/ecosystem/issues/1632)) ([b4c213e](https://github.com/vuepress/ecosystem/commit/b4c213e4fa15c149cb88c23ced73ff363fe7dd05))
- **plugin-redirect:** skip locale redirect files for existing root pages ([#1628](https://github.com/vuepress/ecosystem/issues/1628)) ([cda635f](https://github.com/vuepress/ecosystem/commit/cda635fb69155b59ef6384085f0775c1056ddf0f))
- **plugin-register-components:** fix hash, matcher and glob order ([#1645](https://github.com/vuepress/ecosystem/issues/1645)) ([d3f72e7](https://github.com/vuepress/ecosystem/commit/d3f72e7c7f5a1acfa4072623bcd5a3b20ab7fd25))
- **plugin-replace-assets:** export factory options and scope asset scan ([#1636](https://github.com/vuepress/ecosystem/issues/1636)) ([66d0dfc](https://github.com/vuepress/ecosystem/commit/66d0dfc7dd21043f457b0603e0e0d051e7bbd29a))
- **plugin-replace-assets:** keep asset matches within string literals ([#1634](https://github.com/vuepress/ecosystem/issues/1634)) ([e7a29f0](https://github.com/vuepress/ecosystem/commit/e7a29f02355d3fcf1825de1cecc071fa7ecd5eb9))
- **plugin-replace-assets:** preserve quote delimiters when replacing assets ([#1626](https://github.com/vuepress/ecosystem/issues/1626)) ([5ceb543](https://github.com/vuepress/ecosystem/commit/5ceb543d8cb155d26af1ed9e7b8966e6886848ed))
- **plugin-revealjs:** drop duplicate Lato font faces ([#1769](https://github.com/vuepress/ecosystem/issues/1769)) ([3b016a6](https://github.com/vuepress/ecosystem/commit/3b016a60d7c6477a056db092cc303d323b9dfba4))
- **plugin-revealjs:** load Source Sans 3 for bundled themes ([#1764](https://github.com/vuepress/ecosystem/issues/1764)) ([ff84af8](https://github.com/vuepress/ecosystem/commit/ff84af8973651f2b97d7cadf0d734b1592d75614))
- **plugin-revealjs:** localize slide navigation labels ([#1766](https://github.com/vuepress/ecosystem/issues/1766)) ([b34a5a8](https://github.com/vuepress/ecosystem/commit/b34a5a86c03e1ae62088063e539fb4485df86f5d))
- **plugin-revealjs:** stop emitting normalize partial as a theme ([#1771](https://github.com/vuepress/ecosystem/issues/1771)) ([e9077d0](https://github.com/vuepress/ecosystem/commit/e9077d03acb023ebc60e09519391d85dbbb24649))
- **plugin-rtl:** export getElement from the client entry ([#1674](https://github.com/vuepress/ecosystem/issues/1674)) ([0ce5de4](https://github.com/vuepress/ecosystem/commit/0ce5de43deed0287556209354bbbeac67f37f4a4))
- **plugin-rtl:** support space-separated classes and parse originals once ([#1665](https://github.com/vuepress/ecosystem/issues/1665)) ([889fd57](https://github.com/vuepress/ecosystem/commit/889fd574b74c6c16d8a2751ede485142919f4ee8))
- **plugin-sass-palette:** correct sass config handling ([#1652](https://github.com/vuepress/ecosystem/issues/1652)) ([f34c818](https://github.com/vuepress/ecosystem/commit/f34c818385470b41f1fbb9c0f9b2cf2c6b52eacd))
- **plugin-sass-palette:** reuse computed dark color ([#1658](https://github.com/vuepress/ecosystem/issues/1658)) ([a13aaf2](https://github.com/vuepress/ecosystem/commit/a13aaf2559105f4e0f5edfdadd075a3c2e694272))
- **plugin-share:** close the popup when the button unmounts ([#1761](https://github.com/vuepress/ecosystem/issues/1761)) ([ed51c68](https://github.com/vuepress/ecosystem/commit/ed51c688e361c508bd445fdcc8c38c8095b1e501))
- **plugin-share:** resolve the share services once ([#1732](https://github.com/vuepress/ecosystem/issues/1732)) ([59c91b1](https://github.com/vuepress/ecosystem/commit/59c91b135b64ecf350d98a81b4c88d140f992d4c))
- **plugin-share:** track the popup nodes and the leave class ([#1737](https://github.com/vuepress/ecosystem/issues/1737)) ([cf3284f](https://github.com/vuepress/ecosystem/commit/cf3284f88a9dc2518e780ddd34708f5e147d6278))
- **plugin-shiki:** cache failed language lookups ([#1779](https://github.com/vuepress/ecosystem/issues/1779)) ([549e155](https://github.com/vuepress/ecosystem/commit/549e1554957eb69005b6c15062cc8f6f25b2b00b))
- **plugin-shiki:** keep v-pre for blocks twoslash skips ([#1574](https://github.com/vuepress/ecosystem/issues/1574)) ([6ddf46a](https://github.com/vuepress/ecosystem/commit/6ddf46abca0ffef23c0e90b661a2e8e030a17ffa))
- **plugin-shiki:** read line highlight attributes anywhere ([#1783](https://github.com/vuepress/ecosystem/issues/1783)) ([c4837fd](https://github.com/vuepress/ecosystem/commit/c4837fd4dc4bf83854401632d7ebc8df1a6ef1ab))
- **plugin-theme-data:** create the devtools inspector state section ([#1643](https://github.com/vuepress/ecosystem/issues/1643)) ([5b59286](https://github.com/vuepress/ecosystem/commit/5b59286bf6aba7740324762f85eba3cb992bc1a3))
- **plugin-toc:** skip header query when headers are passed ([#1646](https://github.com/vuepress/ecosystem/issues/1646)) ([42c4fbf](https://github.com/vuepress/ecosystem/commit/42c4fbf3a80df2e9a07a06e0a127703f9354cd50))
- **plugin-toc:** use vp- prefix for default class names ([#1651](https://github.com/vuepress/ecosystem/issues/1651)) ([61f27ce](https://github.com/vuepress/ecosystem/commit/61f27ce794084b51c7fd566afa1a9c8e8081f958))
- **plugin-toc:** warn when deprecated options are used ([#1662](https://github.com/vuepress/ecosystem/issues/1662)) ([4876a23](https://github.com/vuepress/ecosystem/commit/4876a2350c6d5ca5e8ab331406fc5f826b76d088))
- **plugin-watermark:** keep the enabled flag in the options log ([#1723](https://github.com/vuepress/ecosystem/issues/1723)) ([81135bc](https://github.com/vuepress/ecosystem/commit/81135bc48ddb8a08eca404998c1f87043b2a9a0b))
- **plugin-watermark:** serialize option updates ([#1762](https://github.com/vuepress/ecosystem/issues/1762)) ([f7e5452](https://github.com/vuepress/ecosystem/commit/f7e545265c2f1272324e6839112087e1f0e09dc5))
- prefix home card links with the route locale ([#1622](https://github.com/vuepress/ecosystem/issues/1622)) ([c0b5122](https://github.com/vuepress/ecosystem/commit/c0b51222580512d28bb2cbe03b5646219a9684b5))
- **search-helper:** decouple debounce delays ([#1597](https://github.com/vuepress/ecosystem/issues/1597)) ([2ebfadd](https://github.com/vuepress/ecosystem/commit/2ebfadd813b7621fe209f9a10630191a68936663))
- **search-helper:** dedupe search history entries ([#1603](https://github.com/vuepress/ecosystem/issues/1603)) ([6047944](https://github.com/vuepress/ecosystem/commit/60479440038406405d75a663b554014332c48f34))
- **search-helper:** ignore stale async search results ([#1577](https://github.com/vuepress/ecosystem/issues/1577)) ([95a477f](https://github.com/vuepress/ecosystem/commit/95a477fe95b51e38c0071b22ae32abd0abdfce23))
- **search-helper:** index excerpt content and markers ([#1568](https://github.com/vuepress/ecosystem/issues/1568)) ([7695146](https://github.com/vuepress/ecosystem/commit/7695146b5f3be9192911bdfb21d3717045e42e8d))
- **test-utils:** remove generated files when restoring stubs ([#1569](https://github.com/vuepress/ecosystem/issues/1569)) ([fb35caf](https://github.com/vuepress/ecosystem/commit/fb35caf0ec84ebb5a7106473ed4c7aac4b588432))
- **theme-classic:** align page meta class names with its styles ([#1618](https://github.com/vuepress/ecosystem/issues/1618)) ([3587af1](https://github.com/vuepress/ecosystem/commit/3587af18d6a9ea6e694e4b5d535505740df03967))
- **theme-classic:** keep nested style modules out of tree-shaking ([#1607](https://github.com/vuepress/ecosystem/issues/1607)) ([e0c6b18](https://github.com/vuepress/ecosystem/commit/e0c6b1806a0e457a9e1c6f63cc94ee6b6e0f9e09))
- **theme-classic:** pass the app to hasGlobalComponent ([#1606](https://github.com/vuepress/ecosystem/issues/1606)) ([d8d6d4b](https://github.com/vuepress/ecosystem/commit/d8d6d4b64295407039d1a82f661b4773cd0e8c03))
- **theme-classic:** repair transitions and toggle a11y ([#1617](https://github.com/vuepress/ecosystem/issues/1617)) ([bd2be41](https://github.com/vuepress/ecosystem/commit/bd2be412c50f86475aeaed7e930df0868cbd5c8b))
- **theme-classic:** resolve client aliases lazily and from sources ([#1611](https://github.com/vuepress/ecosystem/issues/1611)) ([13e6cbf](https://github.com/vuepress/ecosystem/commit/13e6cbf7dabd81ec36b50e2edaad66462bda5f65))
- **theme-classic:** resolve locale-relative navbar and sidebar links ([#1619](https://github.com/vuepress/ecosystem/issues/1619)) ([eb72b62](https://github.com/vuepress/ecosystem/commit/eb72b6251a8197bcce3ee0b72b1e3400fbe7c863))
- **theme-classic:** respect git plugin data options and skip changelog ([#1605](https://github.com/vuepress/ecosystem/issues/1605)) ([933c1a2](https://github.com/vuepress/ecosystem/commit/933c1a29e6e0e714f1e86cada814b6edd6554fee))
- **theme-default:** add missing v-for keys, fix dropdown a11y ([#1615](https://github.com/vuepress/ecosystem/issues/1615)) ([d52b401](https://github.com/vuepress/ecosystem/commit/d52b40156fa7629f68655f233db6d35128f72883))
- **theme-default:** align deprecation removal wording ([#1664](https://github.com/vuepress/ecosystem/issues/1664)) ([325a73a](https://github.com/vuepress/ecosystem/commit/325a73a82cf56f38afa93419e648e142f135b70e))
- **theme-default:** inherit root site-wide options ([#1610](https://github.com/vuepress/ecosystem/issues/1610)) ([6e4abeb](https://github.com/vuepress/ecosystem/commit/6e4abeb5575391aeebb79ab0e8006b523500f385))
- **theme-default:** keep 404 page links unmodified and route internal ones ([#1613](https://github.com/vuepress/ecosystem/issues/1613)) ([0624d7f](https://github.com/vuepress/ecosystem/commit/0624d7ff9af125939e52c6ace43fdcbef961b9ef))
- **theme-default:** normalize locale configs once ([#1612](https://github.com/vuepress/ecosystem/issues/1612)) ([71523a1](https://github.com/vuepress/ecosystem/commit/71523a117c4a80752f366eb4d8791a83609e13e0))
- **theme-default:** only blur flyout when focus leaves it ([#1616](https://github.com/vuepress/ecosystem/issues/1616)) ([ec79d39](https://github.com/vuepress/ecosystem/commit/ec79d3977962895bea6aaea8229f2d7d4c3acdf6))
- **theme-default:** pass group icons and render HTML text ([#1625](https://github.com/vuepress/ecosystem/issues/1625)) ([4d7c1e4](https://github.com/vuepress/ecosystem/commit/4d7c1e4644f6548797b7ff18ff1b33c8e70ff4a7))
- **theme-default:** render inline SVG feature icons correctly ([#1608](https://github.com/vuepress/ecosystem/issues/1608)) ([c57a70a](https://github.com/vuepress/ecosystem/commit/c57a70a7d5195d0e0fed60fdd419eb9fa1171624))
- **theme-default:** sync active outline link when aside appears ([#1614](https://github.com/vuepress/ecosystem/issues/1614)) ([64c6a0a](https://github.com/vuepress/ecosystem/commit/64c6a0a984e17c14c8c3d18167d0e2d54562e2db))
- **theme-default:** warn about unsupported structure sidebar in frontmatter ([#1609](https://github.com/vuepress/ecosystem/issues/1609)) ([67f6f8b](https://github.com/vuepress/ecosystem/commit/67f6f8b13b2da5a2eb6ae6309bd49c89c35c6330))
- **theme-helper:** allow a custom edit link pattern without a repository ([#1564](https://github.com/vuepress/ecosystem/issues/1564)) ([146dea1](https://github.com/vuepress/ecosystem/commit/146dea1153b5a0b2ab9b9b970ec181c8935e2d37))
- **vp-update:** correct the deprecated package warning message ([#1587](https://github.com/vuepress/ecosystem/issues/1587)) ([4b3d074](https://github.com/vuepress/ecosystem/commit/4b3d07476ee98404104d778910a2fdde61fd6180))
- **vp-update:** update official tool packages ([#1570](https://github.com/vuepress/ecosystem/issues/1570)) ([6cffb0f](https://github.com/vuepress/ecosystem/commit/6cffb0f013f73b8e8982fb627eff94f9d5dcb692))

### 🚀 Performance Improvements

- **create-vuepress:** detect installed package managers lazily ([#1589](https://github.com/vuepress/ecosystem/issues/1589)) ([404c511](https://github.com/vuepress/ecosystem/commit/404c5112484ee7e4e941982539464633aeb91088))
- **helper:** use a set for removed tags in page text ([#1593](https://github.com/vuepress/ecosystem/issues/1593)) ([3398cfb](https://github.com/vuepress/ecosystem/commit/3398cfb048401689cd4719b42c301ef37b5e6d69))
- **highlighter-helper:** skip unneeded code parsing for disabled line numbers ([#1604](https://github.com/vuepress/ecosystem/issues/1604)) ([66312e1](https://github.com/vuepress/ecosystem/commit/66312e1d3eae6d65ef244e5d3f2df3160f406b1b))
- **plugin-git:** avoid full git history for update time only ([#1630](https://github.com/vuepress/ecosystem/issues/1630)) ([9172829](https://github.com/vuepress/ecosystem/commit/9172829750f93f0a6c1481afc13eed070c900791))
- **search-helper:** use segments.containing for matches ([#1601](https://github.com/vuepress/ecosystem/issues/1601)) ([cc4dc81](https://github.com/vuepress/ecosystem/commit/cc4dc811c0725bfa855a8c03b2f28c13d6e454f4))
- **search-helper:** use sets for tag tables ([#1598](https://github.com/vuepress/ecosystem/issues/1598)) ([561db31](https://github.com/vuepress/ecosystem/commit/561db31f67ef22f64961b019a58f735bc19799d3))

### Documentation

- add missing JSDoc comments to tool packages ([#1584](https://github.com/vuepress/ecosystem/issues/1584)) ([64143c4](https://github.com/vuepress/ecosystem/commit/64143c46e07c0b722c2c782bfded6ed82b4d1e56))
- **analytics:** complete bilingual JSDoc for public APIs ([#1702](https://github.com/vuepress/ecosystem/issues/1702)) ([563d12c](https://github.com/vuepress/ecosystem/commit/563d12cf60e2fee80df3152ba7d24a4b757a406b))
- **blog:** complete bilingual JSDoc for public APIs ([#1709](https://github.com/vuepress/ecosystem/issues/1709)) ([e769d28](https://github.com/vuepress/ecosystem/commit/e769d2803820966f3263ad9e7cb4962fddeb68e5))
- complete bilingual JSDoc for plugin-rtl, plugin-sass-palette and plugin-toc ([#1700](https://github.com/vuepress/ecosystem/issues/1700)) ([217a2ee](https://github.com/vuepress/ecosystem/commit/217a2ee0870010317122b226882066c91f94872a))
- complete markdown plugin JSDoc and export public types ([#1797](https://github.com/vuepress/ecosystem/issues/1797)) ([ccdf4d1](https://github.com/vuepress/ecosystem/commit/ccdf4d124845530f2e67a3073397347553cec1c3))
- complete the bilingual JSDoc of the affected exports ([#1716](https://github.com/vuepress/ecosystem/issues/1716)) ([ec1c8fa](https://github.com/vuepress/ecosystem/commit/ec1c8fa88dcc8d9c9a39b5f7d8fa8d1a65e59b9c))
- **features:** complete bilingual JSDoc for public APIs ([#1713](https://github.com/vuepress/ecosystem/issues/1713)) ([b0b8523](https://github.com/vuepress/ecosystem/commit/b0b8523e7ff62ef2da0b13da2d22605502bd1e23))
- **helper:** complete bilingual JSDoc for public APIs ([#1703](https://github.com/vuepress/ecosystem/issues/1703)) ([3691248](https://github.com/vuepress/ecosystem/commit/36912481d83cb3ee0fd6e2886f359aaa0fc496a5))
- **helper:** complete bilingual JSDoc for public exports ([#1580](https://github.com/vuepress/ecosystem/issues/1580)) ([88e0c85](https://github.com/vuepress/ecosystem/commit/88e0c8586cce37e054a2fd0f99dfd7d8002732be))
- **plugin-active-header-links:** complete bilingual JSDoc ([#1675](https://github.com/vuepress/ecosystem/issues/1675)) ([c583c50](https://github.com/vuepress/ecosystem/commit/c583c50f32ddd5e86b5f3d53f4fd9cf359e38e45))
- **plugin-auto-frontmatter:** complete bilingual JSDoc for public API ([#1698](https://github.com/vuepress/ecosystem/issues/1698)) ([25cf0de](https://github.com/vuepress/ecosystem/commit/25cf0de0868ffbfc7cbdcaccb7bf2ed0bd2bebcf))
- **plugin-cache:** complete bilingual JSDoc ([#1676](https://github.com/vuepress/ecosystem/issues/1676)) ([758e0db](https://github.com/vuepress/ecosystem/commit/758e0dbb646211d11e84e5019390c3e0cb8da89f))
- **plugin-git:** complete bilingual JSDoc ([#1681](https://github.com/vuepress/ecosystem/issues/1681)) ([02e6d20](https://github.com/vuepress/ecosystem/commit/02e6d2023cd68d3ea9d43b3c1708fc1a7eec7c34))
- **plugin-google-tag-manager:** document the plugin factory with bilingual JSDoc ([#1666](https://github.com/vuepress/ecosystem/issues/1666)) ([81653b4](https://github.com/vuepress/ecosystem/commit/81653b463b44bace0224370e90cd3afe269420cc))
- **plugin-llms:** complete bilingual JSDoc for public APIs ([#1708](https://github.com/vuepress/ecosystem/issues/1708)) ([eb98983](https://github.com/vuepress/ecosystem/commit/eb989830b7de14e2fae2afb6a5dde446f56a14ac))
- **plugin-markdown-chart:** document client helpers and Mermaid types ([#1688](https://github.com/vuepress/ecosystem/issues/1688)) ([f10967a](https://github.com/vuepress/ecosystem/commit/f10967ac742dc337ba3b04170d75753a1050a6c8))
- **plugin-markdown-file-tree:** document tree node types and parsers ([#1685](https://github.com/vuepress/ecosystem/issues/1685)) ([dd75842](https://github.com/vuepress/ecosystem/commit/dd75842cbc22a7f34fec417c2f7f4c014b1f6f08))
- **plugin-markdown-hint:** add missing JSDoc for public exports ([#1668](https://github.com/vuepress/ecosystem/issues/1668)) ([e8017f0](https://github.com/vuepress/ecosystem/commit/e8017f0a06c14fcb131634ea4b019524db324556))
- **plugin-markdown-math:** document renderer type option ([#1669](https://github.com/vuepress/ecosystem/issues/1669)) ([f4447e3](https://github.com/vuepress/ecosystem/commit/f4447e383036cc7dadb43709350297191f05f110))
- **plugin-markdown-tab:** add missing JSDoc for public exports ([#1667](https://github.com/vuepress/ecosystem/issues/1667)) ([69dda7b](https://github.com/vuepress/ecosystem/commit/69dda7bf6dc85278cd1584c79f7d2b6d0b3b784e))
- **plugin-palette:** complete bilingual JSDoc for options and helper ([#1678](https://github.com/vuepress/ecosystem/issues/1678)) ([5e94056](https://github.com/vuepress/ecosystem/commit/5e94056dad1d7b766f1cf4b078b8113910bf1484))
- **plugin-prismjs:** add bilingual JSDoc for public API ([#1673](https://github.com/vuepress/ecosystem/issues/1673)) ([21e5dc8](https://github.com/vuepress/ecosystem/commit/21e5dc85a95a440cee10ba91bf980fdfd830c76c))
- **plugin-prismjs:** fix metaWhitespace typo ([#1806](https://github.com/vuepress/ecosystem/issues/1806)) ([ed83907](https://github.com/vuepress/ecosystem/commit/ed839072ddd335298a35d2b4b60ca1247b0a2fcf))
- **plugin-reading-time:** complete bilingual JSDoc ([#1684](https://github.com/vuepress/ecosystem/issues/1684)) ([fade1ed](https://github.com/vuepress/ecosystem/commit/fade1ed5437ae31c617e3a3ed09257d655089c1c))
- **plugin-redirect:** complete bilingual JSDoc for public API ([#1691](https://github.com/vuepress/ecosystem/issues/1691)) ([015ec21](https://github.com/vuepress/ecosystem/commit/015ec21636bbd04fae0b8ad55c883a45e3883559))
- **plugin-register-components:** complete bilingual JSDoc for public API ([#1699](https://github.com/vuepress/ecosystem/issues/1699)) ([39fccda](https://github.com/vuepress/ecosystem/commit/39fccdad5bf01910cb0cfeb81db2659c2983c2e3))
- **plugin-replace-assets:** complete bilingual JSDoc for node exports ([#1696](https://github.com/vuepress/ecosystem/issues/1696)) ([6154475](https://github.com/vuepress/ecosystem/commit/615447559be48ae261c8ffa78d70b2a554855479))
- **plugin-revealjs:** add missing JSDoc for public exports ([#1679](https://github.com/vuepress/ecosystem/issues/1679)) ([4c1bbf0](https://github.com/vuepress/ecosystem/commit/4c1bbf0afb408406fb4f7e9a1fa3f2b6724ebdbc))
- **plugin-shiki:** complete bilingual JSDoc for public types ([#1671](https://github.com/vuepress/ecosystem/issues/1671)) ([6b77458](https://github.com/vuepress/ecosystem/commit/6b77458a0fdb6977e8ec1dce18183569eb1713e9))
- **plugin-theme-data:** complete bilingual JSDoc for client exports ([#1686](https://github.com/vuepress/ecosystem/issues/1686)) ([23842e9](https://github.com/vuepress/ecosystem/commit/23842e9822bb8067c6cbad17bfe0d0627942f0f2))
- **plugins:** complete JSDoc for small markdown plugins ([#1701](https://github.com/vuepress/ecosystem/issues/1701)) ([1e2349f](https://github.com/vuepress/ecosystem/commit/1e2349f61e957b12d289aaa250ada792a5c6359c))
- **pwa:** complete bilingual JSDoc for public APIs ([#1710](https://github.com/vuepress/ecosystem/issues/1710)) ([2057a76](https://github.com/vuepress/ecosystem/commit/2057a763c1020f574ed48322c730b2bf377f8487))
- remove inaccurate package export step ([#1757](https://github.com/vuepress/ecosystem/issues/1757)) ([89dba1a](https://github.com/vuepress/ecosystem/commit/89dba1a53508497c5d3d10caaa82254796aeda95))
- **search-helper:** complete bilingual JSDoc for public APIs ([#1707](https://github.com/vuepress/ecosystem/issues/1707)) ([b7bb94b](https://github.com/vuepress/ecosystem/commit/b7bb94bc23a61489b39728df7976c5ba56d5cd39))
- **search:** complete bilingual JSDoc for public APIs ([#1712](https://github.com/vuepress/ecosystem/issues/1712)) ([405fd1a](https://github.com/vuepress/ecosystem/commit/405fd1a1fd54db0558c6ee19c9c6b264d8e02632))
- **seo:** complete bilingual JSDoc for public APIs ([#1711](https://github.com/vuepress/ecosystem/issues/1711)) ([21b9090](https://github.com/vuepress/ecosystem/commit/21b909059ae73e8afe7745392f7ffe385f390ec6))
- **shiki-twoslash:** document renamed CSS variables ([#1621](https://github.com/vuepress/ecosystem/issues/1621)) ([bc6aee5](https://github.com/vuepress/ecosystem/commit/bc6aee522b5b605744f8e3229bf5c0938ba02c19))
- **test-utils:** unify Chinese translation of stub ([#1594](https://github.com/vuepress/ecosystem/issues/1594)) ([5559cf5](https://github.com/vuepress/ecosystem/commit/5559cf5661d6cfdfd4dad8ec6950c96e36c3edda))
- **theme-classic:** document public API in JSDoc ([#1623](https://github.com/vuepress/ecosystem/issues/1623)) ([b48e9ab](https://github.com/vuepress/ecosystem/commit/b48e9abddf82f8f363589a5a1b6f05ae78a35259))
- **theme-default:** document option defaults in JSDoc ([#1620](https://github.com/vuepress/ecosystem/issues/1620)) ([e689ad2](https://github.com/vuepress/ecosystem/commit/e689ad225f2eb0af69beae176e5bd40d48bbd07e))
- **themes:** complete bilingual JSDoc for public theme APIs ([#1705](https://github.com/vuepress/ecosystem/issues/1705)) ([8a754b2](https://github.com/vuepress/ecosystem/commit/8a754b20e3595a573534c2e6a9f3a737dc3e1452))
- **tools:** complete bilingual JSDoc for public APIs ([#1706](https://github.com/vuepress/ecosystem/issues/1706)) ([964caad](https://github.com/vuepress/ecosystem/commit/964caad061c1a04a068ed9a283a1c1f72b8c348b))
- **vp-update:** explain how official packages are upgraded ([#1599](https://github.com/vuepress/ecosystem/issues/1599)) ([d032798](https://github.com/vuepress/ecosystem/commit/d0327980895428bcfd0539fd04a3d80c012671d1))

### Styles

- **plugin-git:** fix formatting ([#1782](https://github.com/vuepress/ecosystem/issues/1782)) ([10c7fb5](https://github.com/vuepress/ecosystem/commit/10c7fb51346912ab6aa8e46f8e2cd9d0343d54da))

### Miscellaneous Chores

- add missing markdown package entries ([#1805](https://github.com/vuepress/ecosystem/issues/1805)) ([106e1b2](https://github.com/vuepress/ecosystem/commit/106e1b29756c3b1ebcd823e559eb8c4e438f085c))
- align markdown plugin package metadata ([#1790](https://github.com/vuepress/ecosystem/issues/1790)) ([f571e61](https://github.com/vuepress/ecosystem/commit/f571e61cac024cfbaa7979a979a84da625b0ad63))
- **deps:** update lockfile ([#1740](https://github.com/vuepress/ecosystem/issues/1740)) ([6399f8e](https://github.com/vuepress/ecosystem/commit/6399f8edb721373344ddf547fc0c6d6ef511a096))
- **plugin-active-header-links:** move vue to dev dependencies ([#1656](https://github.com/vuepress/ecosystem/issues/1656)) ([5fa8909](https://github.com/vuepress/ecosystem/commit/5fa89094068099ab34073ffda7d3358e44d58338))
- **plugin-media:** drop the unused locales entry and the zoom keyword ([#1743](https://github.com/vuepress/ecosystem/issues/1743)) ([03c5c32](https://github.com/vuepress/ecosystem/commit/03c5c326c5c4ef84a0f336b4c6af3b4271ecb8c1))
- **plugin-revealjs:** remove unused logger ([#1767](https://github.com/vuepress/ecosystem/issues/1767)) ([d207f32](https://github.com/vuepress/ecosystem/commit/d207f320ac283eb02555ba332e7c9ed8da0a75b1))
- **plugin-share:** drop the unused entry file ([#1739](https://github.com/vuepress/ecosystem/issues/1739)) ([5a2b7ea](https://github.com/vuepress/ecosystem/commit/5a2b7eaba029e7bae0d77e35c23ab5855ea7b220))
- **plugin-theme-data:** rename setupDevtools file to match its export ([#1648](https://github.com/vuepress/ecosystem/issues/1648)) ([edd8fc4](https://github.com/vuepress/ecosystem/commit/edd8fc4e247e3697594e21e24c0af8f83cefa252))
- **search-helper:** drop unused client config entry ([#1581](https://github.com/vuepress/ecosystem/issues/1581)) ([a5ee5c3](https://github.com/vuepress/ecosystem/commit/a5ee5c3b695cf24bae6c94fd8f17ec664e1783cb))
- update pnpm settings ([#1750](https://github.com/vuepress/ecosystem/issues/1750)) ([42ccf2a](https://github.com/vuepress/ecosystem/commit/42ccf2a029066e0834477d9b9e18db6aa707ae52))
- upgrade dependencies ([#1747](https://github.com/vuepress/ecosystem/issues/1747)) ([3a87613](https://github.com/vuepress/ecosystem/commit/3a87613a2d1d5c5b9326699037c48559eee0bf9a))

### Code Refactoring

- **create-vuepress:** copy files with node:fs ([#1590](https://github.com/vuepress/ecosystem/issues/1590)) ([2c39d1a](https://github.com/vuepress/ecosystem/commit/2c39d1a4cb3073a1d4e2c426200c7ba21c22aa31))
- **create-vuepress:** reuse helper package manager utils ([#1600](https://github.com/vuepress/ecosystem/issues/1600)) ([7cad623](https://github.com/vuepress/ecosystem/commit/7cad623b84da8b7caaaef6bd1899f738a93063d6))
- **plugin-auto-frontmatter:** reuse helper createLimiter ([#1714](https://github.com/vuepress/ecosystem/issues/1714)) ([78c8bc3](https://github.com/vuepress/ecosystem/commit/78c8bc3bcdbaadc7c7c91642af598ffba8c2905a))
- **plugin-comment:** reuse the guarded async init composable ([#1563](https://github.com/vuepress/ecosystem/issues/1563)) ([f5f9884](https://github.com/vuepress/ecosystem/commit/f5f988426bfcab5565005ffbbed67fe52803f4fc))
- **plugin-git:** remove unused digestSHA256 helper ([#1657](https://github.com/vuepress/ecosystem/issues/1657)) ([e23cdce](https://github.com/vuepress/ecosystem/commit/e23cdcee6bba2655b51f3395caaef5ce57e4b8a7))
- **plugin-git:** rename useGitLocale composable file ([#1633](https://github.com/vuepress/ecosystem/issues/1633)) ([3167b64](https://github.com/vuepress/ecosystem/commit/3167b64345a0d49964a85e569e90bc3bd96e8bff))
- **plugin-git:** reuse createLimiter from helper ([#1663](https://github.com/vuepress/ecosystem/issues/1663)) ([6453a10](https://github.com/vuepress/ecosystem/commit/6453a10ef425618ca1176874cb8862e2cea10832))
- **plugin-icon:** resolve the options inside the plugin function ([#1752](https://github.com/vuepress/ecosystem/issues/1752)) ([971c05d](https://github.com/vuepress/ecosystem/commit/971c05d98def9da0801978fff039d54894d17976))
- **plugin-links-check:** simplify page link check ([#1808](https://github.com/vuepress/ecosystem/issues/1808)) ([76010c3](https://github.com/vuepress/ecosystem/commit/76010c313b1beed7d3190d9153fccbee15db26a1))
- **plugin-markdown-file-tree:** move @iconify/types to devDependencies and avoid eager icon map cloning ([#1795](https://github.com/vuepress/ecosystem/issues/1795)) ([a3bac13](https://github.com/vuepress/ecosystem/commit/a3bac13b424f79f992deda28a46b59bea0b86a57))
- **plugin-media:** resolve the options inside the plugin function ([#1753](https://github.com/vuepress/ecosystem/issues/1753)) ([e877b7f](https://github.com/vuepress/ecosystem/commit/e877b7ffde0429dbf6cc00c69326a17a2e2bfac5))
- **plugin-medium-zoom:** resolve the options inside the plugin function ([#1754](https://github.com/vuepress/ecosystem/issues/1754)) ([be49b96](https://github.com/vuepress/ecosystem/commit/be49b9649a1fdea7dbb6aac91d6ae2965adad854))
- **plugin-watermark:** rename the client helper folder ([#1722](https://github.com/vuepress/ecosystem/issues/1722)) ([1ae1805](https://github.com/vuepress/ecosystem/commit/1ae1805225425ebea37226eb93fabf24cdb42cf0))
- **test-utils:** import shared page types from vuepress/shared ([#1583](https://github.com/vuepress/ecosystem/issues/1583)) ([eded734](https://github.com/vuepress/ecosystem/commit/eded7344a102dd55f302db4d39d706c9bc44a74e))
- **theme-helper:** tidy imports ([#1596](https://github.com/vuepress/ecosystem/issues/1596)) ([1376d93](https://github.com/vuepress/ecosystem/commit/1376d937c697b63c5605de418482e7dd84acf564))

### Tests

- **plugin-back-to-top:** verify the locale tables ([#1718](https://github.com/vuepress/ecosystem/issues/1718)) ([af2acaf](https://github.com/vuepress/ecosystem/commit/af2acaf3fb988dca8e9eb7ba96c4e5fde5e9a45c))
- **plugin-media:** cover the Video.js entry and the define ([#1727](https://github.com/vuepress/ecosystem/issues/1727)) ([f64e070](https://github.com/vuepress/ecosystem/commit/f64e0705ba43be672c04165af9e2fdd4248aa64f))
- **plugin-palette:** cover palette plugin lifecycle ([#1661](https://github.com/vuepress/ecosystem/issues/1661)) ([6edbcd4](https://github.com/vuepress/ecosystem/commit/6edbcd4e5c91accbeb01e1cc95bd8567337d6800))
- **plugin-redirect:** put the vitest environment directive first ([#1640](https://github.com/vuepress/ecosystem/issues/1640)) ([fd15d7c](https://github.com/vuepress/ecosystem/commit/fd15d7cc7b4c726c6ce14d19abc41828c4a43b7a))
- **plugin-register-components:** cover plugin entry and clean temp ([#1654](https://github.com/vuepress/ecosystem/issues/1654)) ([11c53da](https://github.com/vuepress/ecosystem/commit/11c53da3f9644390269e5d7a1e8647a62e3122b6))

### Build System

- **plugin-git:** enable isolated declarations ([#1635](https://github.com/vuepress/ecosystem/issues/1635)) ([9b9a304](https://github.com/vuepress/ecosystem/commit/9b9a3042035c02f0a93d33fe37f0365ec1f2a6b2))
- **plugin-redirect:** enable isolated declarations ([#1704](https://github.com/vuepress/ecosystem/issues/1704)) ([a34a7ab](https://github.com/vuepress/ecosystem/commit/a34a7abb6a86a1aa32f6a48eabfa0e6ac04c2018))
- **plugin-theme-data:** copy themeData.d.ts instead of compiling it ([#1649](https://github.com/vuepress/ecosystem/issues/1649)) ([6a6df38](https://github.com/vuepress/ecosystem/commit/6a6df38914d453044f81af810896009c42445839))
- **plugin-toc:** enable isolated declarations ([#1653](https://github.com/vuepress/ecosystem/issues/1653)) ([62407df](https://github.com/vuepress/ecosystem/commit/62407df00485d1f8518bc9c765fc9ddcbd5ec1b0))
- skip private packages when syncing the npm mirror ([#1571](https://github.com/vuepress/ecosystem/issues/1571)) ([84f1116](https://github.com/vuepress/ecosystem/commit/84f1116bb9cb24e41b95381a749d7f232c5c8536))

### Continuous Integration

- cover Node 24 in the release matrix ([#1562](https://github.com/vuepress/ecosystem/issues/1562)) ([e43f976](https://github.com/vuepress/ecosystem/commit/e43f976c667c13ea7bc7ceb46824947469f1034c))

## [2.0.0-rc.144](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.143...v2.0.0-rc.144) (2026-12-08)

### ⚠ BREAKING CHANGES

- **theme-helper:** `decodePath` is renamed to `tryDecodePath` in `@vuepress/theme-helper/shared`, with no deprecated alias.
- **helper:** remove unused base parameter and duplicate tag ([#1369](https://github.com/vuepress/ecosystem/issues/1369))
- **theme-default:** the deprecated `lang` option of the theme `locales` is removed. Declare the language in the `locales` of the VuePress site instead.

  - docs(theme-default): document the site locale language source

  - docs(theme-default): format the updated docs tables

  - chore(theme-default): fix the merged locale changes

  - fix(theme-default): warn about the deprecated locale options
  * drop a deprecated `lang` of a locale with a warning, like `link`
  * close the `fields` container of the locale docs and restore the key paragraph
  * cover the locale key normalization and the deprecated types in tests
  - fix(theme-default): warn about the default locale link

  resolveThemeData pre-normalizes each locale config before the outer pass, so the deprecated link of the default locale was dropped silently; pass the locale flag when pre-normalizing and cover it with a test.

### ✨ Features

- **helper:** add tolerant decode helpers ([#1411](https://github.com/vuepress/ecosystem/issues/1411)) ([fd67936](https://github.com/vuepress/ecosystem/commit/fd67936f67b9162aacf90ea5d54bedf1d57b01fe))
- **search-helper:** add idle timeout for the shared search worker ([#1398](https://github.com/vuepress/ecosystem/issues/1398)) ([5fb346c](https://github.com/vuepress/ecosystem/commit/5fb346c006a7e876be4f1c3f4d9b7a5bb602d22b))

### 🐛 Bug Fixes

- **create-vuepress:** accept multi-digit prerelease versions ([#1324](https://github.com/vuepress/ecosystem/issues/1324)) ([ac6eddf](https://github.com/vuepress/ecosystem/commit/ac6eddfd1981908746f7f7f1d8d4fa329077df43))
- **create-vuepress:** resolve pnpm protocols of the templated versions ([#1322](https://github.com/vuepress/ecosystem/issues/1322)) ([3a9df94](https://github.com/vuepress/ecosystem/commit/3a9df94a262b1426b349172c35d69e7131da457a))
- **helper:** add a path containment check that survives windows volumes ([#1551](https://github.com/vuepress/ecosystem/issues/1551)) ([e441448](https://github.com/vuepress/ecosystem/commit/e441448decda5baaeb5338502f639e46fd41d8c0))
- **helper:** cache a negative package manager detection ([#1321](https://github.com/vuepress/ecosystem/issues/1321)) ([da64b28](https://github.com/vuepress/ecosystem/commit/da64b28bc6e18664ea01972b2104ef6e66f37543))
- **helper:** collapse horizontal transitions along the width ([#1335](https://github.com/vuepress/ecosystem/issues/1335)) ([c19bb01](https://github.com/vuepress/ecosystem/commit/c19bb014be5061992423e160152faaacb2ed01b4))
- **helper:** deep clone new objects in deepAssign ([#1327](https://github.com/vuepress/ecosystem/issues/1327)) ([1e9f3af](https://github.com/vuepress/ecosystem/commit/1e9f3afc0e19007bf80d368a86c3d78574e980fb))
- **helper:** detect editable regions in isFocusingTextControl ([#1342](https://github.com/vuepress/ecosystem/issues/1342)) ([047b730](https://github.com/vuepress/ecosystem/commit/047b7303353dabfa68427604d30d9df320a767eb))
- **helper:** detect the Bun text lock file as well ([#1323](https://github.com/vuepress/ecosystem/issues/1323)) ([225d58c](https://github.com/vuepress/ecosystem/commit/225d58c9faa00e095e88ea0009c154d015129dbc))
- **helper:** handle date boundaries in getDate and dateSorter ([#1328](https://github.com/vuepress/ecosystem/issues/1328)) ([733ab23](https://github.com/vuepress/ecosystem/commit/733ab2325d0be5a9447f4921274c6779abc3cac7))
- **helper:** keep query and hash in normalizePath ([#1330](https://github.com/vuepress/ecosystem/issues/1330)) ([9a7e6e4](https://github.com/vuepress/ecosystem/commit/9a7e6e473573791a7071c7e19bbd62413d2da339))
- **helper:** observe dark mode lazily with consumers ([#1368](https://github.com/vuepress/ecosystem/issues/1368)) ([ed1b953](https://github.com/vuepress/ecosystem/commit/ed1b953441aa6be9f9c2afd9715c28d8c3b6bbcd))
- **helper:** prefer maintained package managers when detecting from lock files ([#1395](https://github.com/vuepress/ecosystem/issues/1395)) ([bb00349](https://github.com/vuepress/ecosystem/commit/bb00349fdf3479abd3b6f9048614109dc081ab76))
- **helper:** preserve heading content and strip code fence markers in excerpts ([#1326](https://github.com/vuepress/ecosystem/issues/1326)) ([c11ca5f](https://github.com/vuepress/ecosystem/commit/c11ca5f008ef8a1dc836eeefe60b87c81d9e456d))
- **helper:** reject out-of-range dates instead of returning invalid ones ([#1553](https://github.com/vuepress/ecosystem/issues/1553)) ([827e1b9](https://github.com/vuepress/ecosystem/commit/827e1b99b2f65bde17be784c43af0c0dd673d27c))
- **helper:** remove messages without a close animation ([#1354](https://github.com/vuepress/ecosystem/issues/1354)) ([712bc41](https://github.com/vuepress/ecosystem/commit/712bc41a0d7e74cd3f984f786f415966f5dae7aa))
- **helper:** treat an empty module name as unavailable ([#1341](https://github.com/vuepress/ecosystem/issues/1341)) ([95ef4a6](https://github.com/vuepress/ecosystem/commit/95ef4a6e2827824f629dcb6fd0cf7421ede1cf67))
- **helper:** use the config returned by bundler hooks ([#1343](https://github.com/vuepress/ecosystem/issues/1343)) ([d5970a4](https://github.com/vuepress/ecosystem/commit/d5970a43fb71529ee5ac48fb4e11ebc2e4204d9b))
- **highlighter-helper:** locate rendered code lines by element ([#1344](https://github.com/vuepress/ecosystem/issues/1344)) ([335992e](https://github.com/vuepress/ecosystem/commit/335992e1a798f24715aceddd6ddf1eeec45f80d8))
- **highlighter-helper:** make collapsed lines toggle keyboard accessible ([#1337](https://github.com/vuepress/ecosystem/issues/1337)) ([c46f676](https://github.com/vuepress/ecosystem/commit/c46f676c3310e8e3f5fa683c12d11c7562038e5b))
- **highlighter-helper:** match attr names literally ([#1338](https://github.com/vuepress/ecosystem/issues/1338)) ([7bd529b](https://github.com/vuepress/ecosystem/commit/7bd529bafd4e98a4e4c77c2c9f5210b8645ede2b))
- **highlighter-helper:** use logical properties for rtl ([#1340](https://github.com/vuepress/ecosystem/issues/1340)) ([fe9ff8a](https://github.com/vuepress/ecosystem/commit/fe9ff8a0797d8306645adf357db7b8181890cf75))
- keep code content LTR on RTL pages ([#1353](https://github.com/vuepress/ecosystem/issues/1353)) ([df64585](https://github.com/vuepress/ecosystem/commit/df64585448f62ade3231819c095c8803b309f48c))
- **plugin-active-header-links:** make the scroll tracking robust ([#1461](https://github.com/vuepress/ecosystem/issues/1461)) ([ce4e5c0](https://github.com/vuepress/ecosystem/commit/ce4e5c0415ee090ce2637f5f4f10d2019461f633))
- **plugin-append-date:** preserve CRLF when adding a new frontmatter block ([#1437](https://github.com/vuepress/ecosystem/issues/1437)) ([41a99a9](https://github.com/vuepress/ecosystem/commit/41a99a90b63119aa746c306e24ed08d4d8cbdc08))
- **plugin-auto-frontmatter:** match watcher paths relative to the source directory ([#1543](https://github.com/vuepress/ecosystem/issues/1543)) ([4fbe526](https://github.com/vuepress/ecosystem/commit/4fbe5265823dfd17cf82f09fb83afd19c610cf9d))
- **plugin-auto-frontmatter:** read the git creation date from multi-line output ([#1523](https://github.com/vuepress/ecosystem/issues/1523)) ([90b6d76](https://github.com/vuepress/ecosystem/commit/90b6d7647659ecc3318d2313d78f0cfb31188dfa))
- **plugin-back-to-top:** clamp the scroll progress to 0-100 ([#1415](https://github.com/vuepress/ecosystem/issues/1415)) ([8d4ed55](https://github.com/vuepress/ecosystem/commit/8d4ed55b7a2b1e1f10d23cac8bff63320cd65f94))
- **plugin-back-to-top:** log through the plugin logger ([#1486](https://github.com/vuepress/ecosystem/issues/1486)) ([1c9b366](https://github.com/vuepress/ecosystem/commit/1c9b366cde1039109116a65655eeff68aad296a5))
- **plugin-back-to-top:** prefix the icon class and hide the decorative ring ([#1458](https://github.com/vuepress/ecosystem/issues/1458)) ([8c1abb5](https://github.com/vuepress/ecosystem/commit/8c1abb5b5622c51a46f914060f072a195106185c))
- **plugin-blog:** merge categories that resolve to the same path ([#1519](https://github.com/vuepress/ecosystem/issues/1519)) ([ac95a60](https://github.com/vuepress/ecosystem/commit/ac95a602b1f3c203e67c5834643747db5741cde6))
- **plugin-cache:** key highlighted code by structured arguments ([#1527](https://github.com/vuepress/ecosystem/issues/1527)) ([3a88c09](https://github.com/vuepress/ecosystem/commit/3a88c090eb03e6e60ab9ca6e2ffc5aa7188534ce))
- **plugin-cache:** snapshot the markdown env before writing to disk ([#1524](https://github.com/vuepress/ecosystem/issues/1524)) ([bf6dec7](https://github.com/vuepress/ecosystem/commit/bf6dec7805fad2bbf82ed871fff62d8c37e4a8e1))
- **plugin-catalog:** keep catalog data stable and make anchors unique ([#1473](https://github.com/vuepress/ecosystem/issues/1473)) ([4227d08](https://github.com/vuepress/ecosystem/commit/4227d080305c509f8d2589cc903de25fae00071d))
- **plugin-catalog:** stop catalog generation from looping on locale paths ([#1482](https://github.com/vuepress/ecosystem/issues/1482)) ([a8f34c5](https://github.com/vuepress/ecosystem/commit/a8f34c51dff3db617bdb50310925f554dbb51457))
- **plugin-comment:** give each comment provider a unique element id ([#1538](https://github.com/vuepress/ecosystem/issues/1538)) ([e39b7a2](https://github.com/vuepress/ecosystem/commit/e39b7a2dff65fe5373f699e8e595b3ef8f5168cb))
- **plugin-comment:** guard async init against unmount and races ([#1516](https://github.com/vuepress/ecosystem/issues/1516)) ([c263986](https://github.com/vuepress/ecosystem/commit/c263986205d7993e0fdfd4db7e1728f86723551d))
- **plugin-comment:** keep waline mounted across re-renders ([#1517](https://github.com/vuepress/ecosystem/issues/1517)) ([8ea10f2](https://github.com/vuepress/ecosystem/commit/8ea10f296bbe8f7d59a53666de33c30a4296f5b8))
- **plugin-comment:** map Chinese language variants for Giscus and Twikoo ([#1536](https://github.com/vuepress/ecosystem/issues/1536)) ([6df8d54](https://github.com/vuepress/ecosystem/commit/6df8d54cb78157e9ea010cb48f7add004c710612))
- **plugin-copy-code:** disable the inline copied hint when duration is 0 ([#1410](https://github.com/vuepress/ecosystem/issues/1410)) ([01c41d9](https://github.com/vuepress/ecosystem/commit/01c41d9f00ccb916ad9ff4514f8d779be64d5639))
- **plugin-copyright:** honor canonical, clearable getters and escaped clipboard text ([#1403](https://github.com/vuepress/ecosystem/issues/1403)) ([1cf0c6a](https://github.com/vuepress/ecosystem/commit/1cf0c6abca6fb2d0f83d6b6fbd1300a282fc5fcb))
- **plugin-feed:** derive copyright from a string channel author ([#1522](https://github.com/vuepress/ecosystem/issues/1522)) ([116efaf](https://github.com/vuepress/ecosystem/commit/116efaf8fd784d2518ebed9380d8f7941c85c51e))
- **plugin-feed:** derive enclosure type from the image url ([#1534](https://github.com/vuepress/ecosystem/issues/1534)) ([70ebe08](https://github.com/vuepress/ecosystem/commit/70ebe08c311888d0e65e2f29dfecc465577470c0))
- **plugin-feed:** drop the self-referential RSS source element ([#1518](https://github.com/vuepress/ecosystem/issues/1518)) ([155e703](https://github.com/vuepress/ecosystem/commit/155e703b7a4bd7a6ff2bdf08c8f2cd46e3543cc1))
- **plugin-feed:** generate dev server feeds on request ([#1514](https://github.com/vuepress/ecosystem/issues/1514)) ([aeb5487](https://github.com/vuepress/ecosystem/commit/aeb5487cedcec007bc75d1a69e230a637833a2dc))
- **plugin-feed:** parse frontmatter dates in feed items ([#1526](https://github.com/vuepress/ecosystem/issues/1526)) ([41b8726](https://github.com/vuepress/ecosystem/commit/41b8726cdae4fccfab13e48a6d71f39496138864))
- **plugin-git:** align changelog item icons with the text direction ([#1470](https://github.com/vuepress/ecosystem/issues/1470)) ([8eff8ca](https://github.com/vuepress/ecosystem/commit/8eff8ca3be6d11567dac4e4f85eb11793e352c35))
- **plugin-git:** avoid mutating the contributors options ([#1475](https://github.com/vuepress/ecosystem/issues/1475)) ([a8d8caf](https://github.com/vuepress/ecosystem/commit/a8d8cafeabf2ad7ced4595c5ffe589251c1513fd))
- **plugin-git:** correct contributor resolution and noreply merging ([#1476](https://github.com/vuepress/ecosystem/issues/1476)) ([38c4c6e](https://github.com/vuepress/ecosystem/commit/38c4c6ed7a54499a88f921ac59c1674a5962a578))
- **plugin-git:** keep code spans out of issue links ([#1471](https://github.com/vuepress/ecosystem/issues/1471)) ([a4eb253](https://github.com/vuepress/ecosystem/commit/a4eb253139521083bb62319fad770d87fc293547))
- **plugin-git:** use the md5 gravatar hash of the email ([#1490](https://github.com/vuepress/ecosystem/issues/1490)) ([3e26858](https://github.com/vuepress/ecosystem/commit/3e268587b76d5ed8a50e09cf9d132e91835125b7))
- **plugin-google-tag-manager:** validate container id before injecting script ([#1510](https://github.com/vuepress/ecosystem/issues/1510)) ([e9a20cc](https://github.com/vuepress/ecosystem/commit/e9a20ccdb7acf72aaedca4ea8413af026ae2a60e))
- **plugin-icon:** keep single letter icons in the node parser ([#1487](https://github.com/vuepress/ecosystem/issues/1487)) ([911db60](https://github.com/vuepress/ecosystem/commit/911db603776859ad42a9d6f0f0e8c707f1279d03))
- **plugin-icon:** parse fontawesome icon classes ([#1468](https://github.com/vuepress/ecosystem/issues/1468)) ([4695e70](https://github.com/vuepress/ecosystem/commit/4695e70a397086d1367cf40ad0f63f5668f4d57e))
- **plugin-icon:** set a valid aria-hidden on image icons ([#1484](https://github.com/vuepress/ecosystem/issues/1484)) ([8dfba76](https://github.com/vuepress/ecosystem/commit/8dfba76d3969fc7b02a02f0e454a7875380a759f))
- **plugin-links-check:** avoid throwing on malformed URI sequences ([#1436](https://github.com/vuepress/ecosystem/issues/1436)) ([1ec66ab](https://github.com/vuepress/ecosystem/commit/1ec66ab7928b302919efa3a60b80ea044544fd2c))
- **plugin-llms:** expand every block directive in a paragraph ([#1429](https://github.com/vuepress/ecosystem/issues/1429)) ([75d254a](https://github.com/vuepress/ecosystem/commit/75d254a2a2bf5af41477334b13e3b46f24d06388))
- **plugin-llms:** keep llm-only content from being stripped ([#1424](https://github.com/vuepress/ecosystem/issues/1424)) ([af537e4](https://github.com/vuepress/ecosystem/commit/af537e49e5fae93a1ba72d1cd3758bcdcecb6191))
- **plugin-llms:** remove LLM-only tags from human-facing pages ([#1431](https://github.com/vuepress/ecosystem/issues/1431)) ([e1c59dc](https://github.com/vuepress/ecosystem/commit/e1c59dc8e6663c22ae33f8d8d982678c86774e26))
- **plugin-llms:** resolve relative links from the page directory ([#1419](https://github.com/vuepress/ecosystem/issues/1419)) ([aad837a](https://github.com/vuepress/ecosystem/commit/aad837a981c7355494149e188a3758913c78409a))
- **plugin-markdown-chart:** guard flowchart and mermaid renders ([#1435](https://github.com/vuepress/ecosystem/issues/1435)) ([d2e0b23](https://github.com/vuepress/ecosystem/commit/d2e0b238b0d7789d645ac90b5f45221b5c2d93f1))
- **plugin-markdown-chart:** hide chart container body tokens ([#1491](https://github.com/vuepress/ecosystem/issues/1491)) ([5ecd594](https://github.com/vuepress/ecosystem/commit/5ecd5948396a844ba1abe4269fff609f160380ec))
- **plugin-markdown-chart:** keep colons in the echarts fence title ([#1494](https://github.com/vuepress/ecosystem/issues/1494)) ([5cf4959](https://github.com/vuepress/ecosystem/commit/5cf4959f0c3e9852b1a101f5a9049fe905a8036c))
- **plugin-markdown-chart:** quote mermaid titles in the diagram frontmatter ([#1438](https://github.com/vuepress/ecosystem/issues/1438)) ([b7cab71](https://github.com/vuepress/ecosystem/commit/b7cab71c2aa8d18cc802cd9ebdc7f9b95c6d431b))
- **plugin-markdown-chart:** run the echarts setup once per config ([#1441](https://github.com/vuepress/ecosystem/issues/1441)) ([5077c01](https://github.com/vuepress/ecosystem/commit/5077c01092b4982beb09a77e788fc474f9ef41ee))
- **plugin-markdown-container:** escape container type and render titles as inline markdown ([#1440](https://github.com/vuepress/ecosystem/issues/1440)) ([629f342](https://github.com/vuepress/ecosystem/commit/629f3426d790cbeabcdd49e81e9b2ca103af4293))
- **plugin-markdown-ext:** escape component props and reject invalid fences ([#1448](https://github.com/vuepress/ecosystem/issues/1448)) ([6a228b7](https://github.com/vuepress/ecosystem/commit/6a228b73cac8ae8dd26637d4165ffceb4637a5bd))
- **plugin-markdown-field:** render default values as inline markdown ([#1444](https://github.com/vuepress/ecosystem/issues/1444)) ([6e4e5ec](https://github.com/vuepress/ecosystem/commit/6e4e5ec2053df51b8605171e642a8f9a44a0143b))
- **plugin-markdown-file-tree:** keep comments and container names intact ([#1446](https://github.com/vuepress/ecosystem/issues/1446)) ([5c5f034](https://github.com/vuepress/ecosystem/commit/5c5f034603a312d19f4c19103f5a8d412a2cbff5))
- **plugin-markdown-file-tree:** make file tree nodes keyboard accessible ([#1450](https://github.com/vuepress/ecosystem/issues/1450)) ([64aa5bd](https://github.com/vuepress/ecosystem/commit/64aa5bde2c3af5e1d5a1a0c9e5f7db4ce4e17b92))
- **plugin-markdown-tab:** escape tab group ids in the tab-id attribute ([#1439](https://github.com/vuepress/ecosystem/issues/1439)) ([4581748](https://github.com/vuepress/ecosystem/commit/458174899a4ef73cc32e1883e2bc5b3cdc3d3379))
- **plugin-markdown-tab:** only persist handled keys and focus the active tab ([#1488](https://github.com/vuepress/ecosystem/issues/1488)) ([049daba](https://github.com/vuepress/ecosystem/commit/049daba313dced7d12438415bc7dbb198292c903))
- **plugin-media:** make useSize reactive with a static height ([#1495](https://github.com/vuepress/ecosystem/issues/1495)) ([290ede7](https://github.com/vuepress/ecosystem/commit/290ede761214a1354e497d970512f10f4fac7805))
- **plugin-media:** mark resize listeners as passive ([#1492](https://github.com/vuepress/ecosystem/issues/1492)) ([d4016a5](https://github.com/vuepress/ecosystem/commit/d4016a51416e9156e1a7d4758f9c5bf91b143736))
- **plugin-media:** parse numeric player sizes as pixels ([#1460](https://github.com/vuepress/ecosystem/issues/1460)) ([1bd6986](https://github.com/vuepress/ecosystem/commit/1bd698687e84c4b5546f97b8cee35219a69a96f3))
- **plugin-media:** parse string ratios in useSize ([#1493](https://github.com/vuepress/ecosystem/issues/1493)) ([8e7911d](https://github.com/vuepress/ecosystem/commit/8e7911d943707fca9e97dbcb11002c23658342f9))
- **plugin-media:** wrap BiliBiliEmbed in a container ([#1451](https://github.com/vuepress/ecosystem/issues/1451)) ([57894f8](https://github.com/vuepress/ecosystem/commit/57894f8b781d8b6fe35c156040e10a0d0fc3ef5b))
- **plugin-medium-zoom:** skip client setup when the selector is empty ([#1455](https://github.com/vuepress/ecosystem/issues/1455)) ([c8ab571](https://github.com/vuepress/ecosystem/commit/c8ab571dfdc7a1d82262b1c2e07a6b2e1b35017a))
- **plugin-meilisearch:** escape the search button template ([#1528](https://github.com/vuepress/ecosystem/issues/1528)) ([c0506b3](https://github.com/vuepress/ecosystem/commit/c0506b3b441761a9db62287228c8314bc3b6e7b1))
- **plugin-meilisearch:** guard the docsearch lifecycle ([#1532](https://github.com/vuepress/ecosystem/issues/1532)) ([8ec55db](https://github.com/vuepress/ecosystem/commit/8ec55db798d1d56e65c8252547c51dbac9b91ed4))
- **plugin-notice:** cache only the rendered content file ([#1469](https://github.com/vuepress/ecosystem/issues/1469)) ([1b57ea8](https://github.com/vuepress/ecosystem/commit/1b57ea80d5f12b2aa7e76341600e4a84fb9b1436))
- **plugin-notice:** guard the client storage access ([#1485](https://github.com/vuepress/ecosystem/issues/1485)) ([f092563](https://github.com/vuepress/ecosystem/commit/f0925636e59dc61afb08b072351d14e163fcbfa1))
- **plugin-nprogress:** keep the bar of a new navigation during a fade-out ([#1413](https://github.com/vuepress/ecosystem/issues/1413)) ([0eb3b78](https://github.com/vuepress/ecosystem/commit/0eb3b78e82d12e542e80ae74fc98bdfe724abd6e))
- **plugin-nprogress:** record loaded pages on success only ([#1457](https://github.com/vuepress/ecosystem/issues/1457)) ([e18f3f6](https://github.com/vuepress/ecosystem/commit/e18f3f6e48287b0f5542b5b1af1e1aa2b12904ac))
- **plugin-nprogress:** skip superseded navigations in afterEach ([#1483](https://github.com/vuepress/ecosystem/issues/1483)) ([7747d92](https://github.com/vuepress/ecosystem/commit/7747d92913f50eb84413fc1ac568f94d9dee721d))
- **plugin-photo-swipe:** clean up and dedupe PhotoSwipe instances ([#1478](https://github.com/vuepress/ecosystem/issues/1478)) ([9393b12](https://github.com/vuepress/ecosystem/commit/9393b127f88612aa6d9e690b53381d738f949203))
- **plugin-prismjs:** ignore inherited properties when resolving languages ([#1421](https://github.com/vuepress/ecosystem/issues/1421)) ([ebd6566](https://github.com/vuepress/ecosystem/commit/ebd65669a98440d3ae9a432d798afe1d834e2e1d))
- **plugin-prismjs:** only treat ASCII spaces and tabs as whitespace ([#1420](https://github.com/vuepress/ecosystem/issues/1420)) ([ad0cce4](https://github.com/vuepress/ecosystem/commit/ad0cce4ae32e73f9e85a2ce8e94165b8da18962e))
- **plugin-prismjs:** target correct lines for multiple notation markers ([#1427](https://github.com/vuepress/ecosystem/issues/1427)) ([98bb7f0](https://github.com/vuepress/ecosystem/commit/98bb7f0feb986c5015d711ee4c274ae63128def7))
- **plugin-pwa:** apply the base to every manifest url ([#1555](https://github.com/vuepress/ecosystem/issues/1555)) ([8bc9dd4](https://github.com/vuepress/ecosystem/commit/8bc9dd484bdf31bca6426eaa8c4ea01d9a0fc9de))
- **plugin-pwa:** harden the install modal manifest cache ([#1537](https://github.com/vuepress/ecosystem/issues/1537)) ([b1c6f5f](https://github.com/vuepress/ecosystem/commit/b1c6f5f244406b329c92d294478cb0a76180c842))
- **plugin-pwa:** remove the popup event listeners on unmount ([#1539](https://github.com/vuepress/ecosystem/issues/1539)) ([4cf8e3c](https://github.com/vuepress/ecosystem/commit/4cf8e3c3743d13e85323baa298cf21992c81fc36))
- **plugin-redirect:** clear the popup timers on unmount ([#1541](https://github.com/vuepress/ecosystem/issues/1541)) ([6785a1d](https://github.com/vuepress/ecosystem/commit/6785a1d77ab7dfafec452524a3cacb1ebbb83e88))
- **plugin-redirect:** contain redirect file paths ([#1512](https://github.com/vuepress/ecosystem/issues/1512)) ([9c6f3fe](https://github.com/vuepress/ecosystem/commit/9c6f3fe1a323566ae884d4e0da04dcac508614e7))
- **plugin-redirect:** correct dev server locale redirect ([#1513](https://github.com/vuepress/ecosystem/issues/1513)) ([8112ba4](https://github.com/vuepress/ecosystem/commit/8112ba40f243251be4d1a664383876892141ed8b))
- **plugin-redirect:** escape redirect targets in generated HTML ([#1511](https://github.com/vuepress/ecosystem/issues/1511)) ([211dfdb](https://github.com/vuepress/ecosystem/commit/211dfdb5dd608856eb2ca984d3acfb21a25b099b))
- **plugin-redirect:** keep query string in auto locale redirect ([#1506](https://github.com/vuepress/ecosystem/issues/1506)) ([ff2bee1](https://github.com/vuepress/ecosystem/commit/ff2bee199da4b791c54e42f632f039e45d2cbdf9))
- **plugin-redirect:** serialize locale redirect values safely ([#1525](https://github.com/vuepress/ecosystem/issues/1525)) ([e5557ce](https://github.com/vuepress/ecosystem/commit/e5557ce748f3bcdf9ffdb4d1d8a1d3ad257ed519))
- **plugin-redirect:** validate the target locale on every redirect path ([#1554](https://github.com/vuepress/ecosystem/issues/1554)) ([4e92eaf](https://github.com/vuepress/ecosystem/commit/4e92eaf585350f6c1914577c5d7eee98fbcf9da0))
- **plugin-remove-pwa:** create the parent directory of the service worker ([#1515](https://github.com/vuepress/ecosystem/issues/1515)) ([cbfa77a](https://github.com/vuepress/ecosystem/commit/cbfa77ae383710feb57512ffdf1d5c84801e9bb4))
- **plugin-replace-assets:** scope the url cache by rules ([#1520](https://github.com/vuepress/ecosystem/issues/1520)) ([59a3fca](https://github.com/vuepress/ecosystem/commit/59a3fcab7d401b5a8435dfc529f5626599bd4f01))
- **plugin-replace-assets:** stop global regexes from skipping matches ([#1531](https://github.com/vuepress/ecosystem/issues/1531)) ([09dd906](https://github.com/vuepress/ecosystem/commit/09dd90638dd582460c496be63d89aff94e651553))
- **plugin-revealjs:** escape the markdown template and theme attribute ([#1443](https://github.com/vuepress/ecosystem/issues/1443)) ([8e7e1fd](https://github.com/vuepress/ecosystem/commit/8e7e1fd27f5fe3c83721909a07a506eac4ebda47))
- **plugin-rtl:** keep the original dir and apply RTL before paint ([#1480](https://github.com/vuepress/ecosystem/issues/1480)) ([0b13fc0](https://github.com/vuepress/ecosystem/commit/0b13fc0d1e15bdc0eb7b61a893f4aa760d0d9928))
- **plugin-sass-palette:** detect scss module usages precisely ([#1466](https://github.com/vuepress/ecosystem/issues/1466)) ([53b3874](https://github.com/vuepress/ecosystem/commit/53b3874b12208b69fddc26651ebfa9e5668aa647))
- **plugin-sass-palette:** remove the palette plugin at its real index ([#1453](https://github.com/vuepress/ecosystem/issues/1453)) ([0d983bb](https://github.com/vuepress/ecosystem/commit/0d983bb682ca2cefdd56821b8a6e81008b904479))
- **plugin-search:** expose the suggestion list to assistive tech ([#1540](https://github.com/vuepress/ecosystem/issues/1540)) ([f6c1389](https://github.com/vuepress/ecosystem/commit/f6c13893ccd55e142f7f10f9ab6fb7ff3d0cd98e))
- **plugin-seo:** correct generated SEO metadata ([#1433](https://github.com/vuepress/ecosystem/issues/1433)) ([e2170e8](https://github.com/vuepress/ecosystem/commit/e2170e8ccb509f00afb38214b3935bd305bf2559))
- **plugin-seo:** keep existing robots.txt rules when generating ([#1434](https://github.com/vuepress/ecosystem/issues/1434)) ([13e9c6e](https://github.com/vuepress/ecosystem/commit/13e9c6ef3a65fff36eb176a16151595792263bad))
- **plugin-share:** read Open Graph meta tags from the property attribute ([#1456](https://github.com/vuepress/ecosystem/issues/1456)) ([d5b0e6f](https://github.com/vuepress/ecosystem/commit/d5b0e6f21f6be49a1b3b6438aaab61b861f9cb57))
- **plugin-shiki:** anchor line number attribute detection ([#1422](https://github.com/vuepress/ecosystem/issues/1422)) ([a3f9d53](https://github.com/vuepress/ecosystem/commit/a3f9d538ac47b3ad8fe018d63df8c2f686284744))
- **plugin-shiki:** dedupe style import and fix twoslash cleanup transformer ([#1402](https://github.com/vuepress/ecosystem/issues/1402)) ([23162b6](https://github.com/vuepress/ecosystem/commit/23162b61262567d7b1a6b8271fd6595e94dc7ed0))
- **plugin-shiki:** escape mustache in code blocks ([#1425](https://github.com/vuepress/ecosystem/issues/1425)) ([7bee081](https://github.com/vuepress/ecosystem/commit/7bee0814187212e5906e688ffa9406d809e35057))
- **plugin-shiki:** scope warned languages per markdown instance ([#1423](https://github.com/vuepress/ecosystem/issues/1423)) ([3e18aa7](https://github.com/vuepress/ecosystem/commit/3e18aa75bc7c4648b272b1389dee0c2bf99e2c85))
- **plugin-sitemap:** refresh dev sitemap and create output directories ([#1428](https://github.com/vuepress/ecosystem/issues/1428)) ([5d1fd7b](https://github.com/vuepress/ecosystem/commit/5d1fd7b31eb3414d0477f5ec09251d6f4dbb8a55))
- **plugin-sitemap:** scope missing locale warnings to each app ([#1432](https://github.com/vuepress/ecosystem/issues/1432)) ([dabccce](https://github.com/vuepress/ecosystem/commit/dabcccea4ff37cf8a5c93959dc799a77fc831a1c))
- **plugin-theme-data:** serialize method shorthand that contains an arrow function ([#1467](https://github.com/vuepress/ecosystem/issues/1467)) ([32102b6](https://github.com/vuepress/ecosystem/commit/32102b69b27911f0a134e5803534c01791cf5ddd))
- **plugin-toc:** declare props of the registered TOC component ([#1472](https://github.com/vuepress/ecosystem/issues/1472)) ([e838eef](https://github.com/vuepress/ecosystem/commit/e838eef3167ab96bafd74d4b6cb6b48f3d73962f))
- **plugin-umami-analytics:** harden the analytics composables ([#1459](https://github.com/vuepress/ecosystem/issues/1459)) ([147d78c](https://github.com/vuepress/ecosystem/commit/147d78c93b44a421e90ae40dfbc0d4b0c95b0288))
- **plugin-watermark:** destroy the layer on dispose and keep protocol-relative urls ([#1412](https://github.com/vuepress/ecosystem/issues/1412)) ([7ea3c9e](https://github.com/vuepress/ecosystem/commit/7ea3c9e5d2326d6e442c33a70c766f52216dfcbc))
- prefix plugin CSS classes with vp- ([#1535](https://github.com/vuepress/ecosystem/issues/1535)) ([51e58d1](https://github.com/vuepress/ecosystem/commit/51e58d1785594ec13535ec3f94fc218a434c73f5))
- **search-helper:** add the uk-UA search locale ([#1345](https://github.com/vuepress/ecosystem/issues/1345)) ([0a70316](https://github.com/vuepress/ecosystem/commit/0a70316bf3f7384fc634cae649032676a3c09546))
- **search-helper:** create history storages lazily ([#1407](https://github.com/vuepress/ecosystem/issues/1407)) ([4fa1d5a](https://github.com/vuepress/ecosystem/commit/4fa1d5abad1cae10a3019fc2a03f74ee626c979b))
- **search-helper:** fix the search modal styles and result list a11y ([#1325](https://github.com/vuepress/ecosystem/issues/1325)) ([ba7b26f](https://github.com/vuepress/ecosystem/commit/ba7b26f085f3d23d5cd1903c09645f62e4b9644d))
- **search-helper:** restore the search modal scroll lock ([#1319](https://github.com/vuepress/ecosystem/issues/1319)) ([4f3d2f3](https://github.com/vuepress/ecosystem/commit/4f3d2f34495ca13d371751dd27ddeb4ebc1d6866))
- **search-helper:** skip custom field items without matched content ([#1336](https://github.com/vuepress/ecosystem/issues/1336)) ([9e27e08](https://github.com/vuepress/ecosystem/commit/9e27e0826d54f4b885d2ab42a1b4217f4cc8e937))
- **shiki-twoslash:** key types cache by language and options ([#1331](https://github.com/vuepress/ecosystem/issues/1331)) ([1b0bdad](https://github.com/vuepress/ecosystem/commit/1b0bdaded3e0baf2ad838150da85e4f64ec99a55))
- **shiki-twoslash:** let user paths override tsconfig paths ([#1329](https://github.com/vuepress/ecosystem/issues/1329)) ([8863ef0](https://github.com/vuepress/ecosystem/commit/8863ef03ea45ea2244699a69fe7233880ef94561))
- **shiki-twoslash:** support jsonc and extends in tsconfig ([#1334](https://github.com/vuepress/ecosystem/issues/1334)) ([64402ae](https://github.com/vuepress/ecosystem/commit/64402ae748ce8ed4e33bfc6bdc04bfafb872b824))
- **theme-classic:** apply the color mode before the first paint ([#1387](https://github.com/vuepress/ecosystem/issues/1387)) ([e8898ef](https://github.com/vuepress/ecosystem/commit/e8898efb8640a309ea7bb44ea78c43d01fa19aaa))
- **theme-classic:** decode sidebar paths safely ([#1400](https://github.com/vuepress/ecosystem/issues/1400)) ([9af686c](https://github.com/vuepress/ecosystem/commit/9af686cae1af96403bf8af6ebe6f1bbdda815f96))
- **theme-classic:** handle site-wide options in locale configs ([#1394](https://github.com/vuepress/ecosystem/issues/1394)) ([5086b3f](https://github.com/vuepress/ecosystem/commit/5086b3f1f0125bab8eec3b94fdcdc93f85792a7d))
- **theme-classic:** honor root-level hint container titles ([#1406](https://github.com/vuepress/ecosystem/issues/1406)) ([c3a0923](https://github.com/vuepress/ecosystem/commit/c3a09239125d8181065d7c11042eb1ccb9a563a3))
- **theme-classic:** honor the expanded state of sidebar groups ([#1404](https://github.com/vuepress/ecosystem/issues/1404)) ([d09b472](https://github.com/vuepress/ecosystem/commit/d09b47254bb49e8ece9d1684dd728421eb73fe09))
- **theme-classic:** match the sidebar auto-scroll target safely ([#1408](https://github.com/vuepress/ecosystem/issues/1408)) ([a3c5114](https://github.com/vuepress/ecosystem/commit/a3c51145e4abf16a5952aa8ab9667ba5ab73fe08))
- **theme-classic:** render an accessible toggle sidebar button ([#1383](https://github.com/vuepress/ecosystem/issues/1383)) ([c694fd8](https://github.com/vuepress/ecosystem/commit/c694fd842a049a5365597e63e6b97a955081644c))
- **theme-default:** derive the locale page link from the route ([#1381](https://github.com/vuepress/ecosystem/issues/1381)) ([f467e7d](https://github.com/vuepress/ecosystem/commit/f467e7dab4ecc5c9d37019eac30c8131a81e4975))
- **theme-default:** derive the locale route path and language from the site locales ([#1375](https://github.com/vuepress/ecosystem/issues/1375)) ([fb16eb4](https://github.com/vuepress/ecosystem/commit/fb16eb4a737e474537b8a7bf149c807993f8474b))
- **theme-default:** expand classic edit link pattern at build time ([#1500](https://github.com/vuepress/ecosystem/issues/1500)) ([056e56d](https://github.com/vuepress/ecosystem/commit/056e56dd78f25b60fb4d3f37475206ac81db5bfa))
- **theme-default:** expand the active sidebar group on the server ([#1373](https://github.com/vuepress/ecosystem/issues/1373)) ([2328020](https://github.com/vuepress/ecosystem/commit/2328020d3816bc9848b7c2872cd64effa4d53509))
- **theme-default:** follow the page sidebar in the pager ([#1384](https://github.com/vuepress/ecosystem/issues/1384)) ([e25f6b7](https://github.com/vuepress/ecosystem/commit/e25f6b772b93ae2611801c472724cf0c932b4a5f))
- **theme-default:** forward link attributes of the routed links ([#1378](https://github.com/vuepress/ecosystem/issues/1378)) ([5429c74](https://github.com/vuepress/ecosystem/commit/5429c74ff2127e3f7390624dd5b2a5703ee3fb57))
- **theme-default:** hide the closed mobile sidebar from focus ([#1374](https://github.com/vuepress/ecosystem/issues/1374)) ([1e1988a](https://github.com/vuepress/ecosystem/commit/1e1988a668920233a35664be0624f6081f1844bb))
- **theme-default:** keep a registered Badge component ([#1388](https://github.com/vuepress/ecosystem/issues/1388)) ([51e5ced](https://github.com/vuepress/ecosystem/commit/51e5ced7f9c0b7aa859cbb846cc28f69d963cc71))
- **theme-default:** keep menu and sponsor lists semantically valid ([#1377](https://github.com/vuepress/ecosystem/issues/1377)) ([bbba3cf](https://github.com/vuepress/ecosystem/commit/bbba3cf1a41568cffca578ddb7f79f34db32af00))
- **theme-default:** keep the dark focused line opacity ([#1391](https://github.com/vuepress/ecosystem/issues/1391)) ([85f814f](https://github.com/vuepress/ecosystem/commit/85f814f69b0faf90ddcf4d84121b7ba4743b0cce))
- **theme-default:** match the outline link of the active hash exactly ([#1372](https://github.com/vuepress/ecosystem/issues/1372)) ([8c124ee](https://github.com/vuepress/ecosystem/commit/8c124ee5c95a8c9a300640f44bc8a8971f8ba0e6))
- **theme-default:** name icon-only controls for screen readers ([#1385](https://github.com/vuepress/ecosystem/issues/1385)) ([60d3581](https://github.com/vuepress/ecosystem/commit/60d3581ea8724fb610ceb972c1ca53eefda72dc7))
- **theme-default:** narrow the page outline type and correct the outline docs ([#1382](https://github.com/vuepress/ecosystem/issues/1382)) ([43496c6](https://github.com/vuepress/ecosystem/commit/43496c68afec0f298c115006cf4d620d52e8f5f9))
- **theme-default:** remove the blocking Google Fonts import ([#1370](https://github.com/vuepress/ecosystem/issues/1370)) ([5104635](https://github.com/vuepress/ecosystem/commit/510463509f39ab2c16e541cd099f8dfe69bafc21))
- **theme-default:** render each sidebar child as its own list item ([#1371](https://github.com/vuepress/ecosystem/issues/1371)) ([2417b7f](https://github.com/vuepress/ecosystem/commit/2417b7fd5e50facd4d61e662b1aae28b1fdd18db))
- **theme-default:** render the appearance switch title on the server ([#1379](https://github.com/vuepress/ecosystem/issues/1379)) ([481c6cf](https://github.com/vuepress/ecosystem/commit/481c6cfdc5d7903a5cc03617d0f415d9fca6187b))
- **theme-default:** scope the menu group separator ([#1390](https://github.com/vuepress/ecosystem/issues/1390)) ([db3d8a4](https://github.com/vuepress/ecosystem/commit/db3d8a41987a317f614e752a529d8667a384e35e))
- **theme-default:** stop VPImage leaking wrap and dropping image attributes ([#1501](https://github.com/vuepress/ecosystem/issues/1501)) ([ae7f8c6](https://github.com/vuepress/ecosystem/commit/ae7f8c60df9c77aa38b2321945677b1f2f5f5767))
- **theme-default:** track theme icon changes reactively ([#1389](https://github.com/vuepress/ecosystem/issues/1389)) ([a073418](https://github.com/vuepress/ecosystem/commit/a0734180b11a2a07de1a453a2ab3e8d8a75e2695))
- **theme-default:** use the sidebar shadow variable ([#1392](https://github.com/vuepress/ecosystem/issues/1392)) ([d8bc842](https://github.com/vuepress/ecosystem/commit/d8bc842c234fa22f01b886e1d64cb6556ef098a0))
- **theme-helper:** match active links on a path segment boundary ([#1348](https://github.com/vuepress/ecosystem/issues/1348)) ([2e3c6b2](https://github.com/vuepress/ecosystem/commit/2e3c6b2624f18a7423cdda04d23e426e5881472c))
- **theme-helper:** normalize the trailing slash of the edit link repo ([#1350](https://github.com/vuepress/ecosystem/issues/1350)) ([322d706](https://github.com/vuepress/ecosystem/commit/322d7065e92abcd306ad9d76dbf54d36ccbfab2f))
- **vp-update:** fall back when the next registry tag is missing ([#1318](https://github.com/vuepress/ecosystem/issues/1318)) ([b23d26e](https://github.com/vuepress/ecosystem/commit/b23d26ee3eeec4d6fca7c15b7eef1131d7fd9374))
- **vp-update:** request registry versions with a timeout ([#1339](https://github.com/vuepress/ecosystem/issues/1339)) ([0a6599c](https://github.com/vuepress/ecosystem/commit/0a6599c2def5d5f7026081052a02b1fae8735c16))

### 🚀 Performance Improvements

- **plugin-auto-frontmatter:** parse each file once ([#1550](https://github.com/vuepress/ecosystem/issues/1550)) ([26ce131](https://github.com/vuepress/ecosystem/commit/26ce1314d110ee280a6b4c83236cb183e4691c65))
- **plugin-auto-frontmatter:** read the git date asynchronously ([#1548](https://github.com/vuepress/ecosystem/issues/1548)) ([4892f90](https://github.com/vuepress/ecosystem/commit/4892f904457f2039a3a27ab0348db8c72d9f4d4e))
- **plugin-cache:** compute the config fingerprint once ([#1545](https://github.com/vuepress/ecosystem/issues/1545)) ([49a6727](https://github.com/vuepress/ecosystem/commit/49a67271b81de482bfaabac3797f8be8407829ca))
- **plugin-feed:** memoize the derived item fields ([#1542](https://github.com/vuepress/ecosystem/issues/1542)) ([d48ee1f](https://github.com/vuepress/ecosystem/commit/d48ee1f51482e3e864138ab919dff4ca5d0c3cb2))
- **plugin-git:** reduce git process overhead during build ([#1474](https://github.com/vuepress/ecosystem/issues/1474)) ([190993e](https://github.com/vuepress/ecosystem/commit/190993e01c9a86c3428a81366ef7912b5757736f))
- **plugin-icon:** parse each page content once in the offline mode ([#1465](https://github.com/vuepress/ecosystem/issues/1465)) ([fbe0378](https://github.com/vuepress/ecosystem/commit/fbe037885f752eed6e3eaa698d7a834a9c4a5140))
- **plugin-links-check:** reuse page index across link checks ([#1445](https://github.com/vuepress/ecosystem/issues/1445)) ([a5974fd](https://github.com/vuepress/ecosystem/commit/a5974fd802035a865c587ebdc2222b4457f16046))
- **plugin-llms:** resolve pages once for all locales ([#1426](https://github.com/vuepress/ecosystem/issues/1426)) ([d5d2838](https://github.com/vuepress/ecosystem/commit/d5d2838891b038ca37558c76417bef57c12183b7))
- **plugin-markdown-file-tree:** avoid repeated path resolution and regex compilation ([#1447](https://github.com/vuepress/ecosystem/issues/1447)) ([3580d29](https://github.com/vuepress/ecosystem/commit/3580d295030d6dd95a1e6a70bed3f63b747c1429))
- **plugin-replace-assets:** only build a magic string when replacing ([#1544](https://github.com/vuepress/ecosystem/issues/1544)) ([417247f](https://github.com/vuepress/ecosystem/commit/417247fc07e55a0c7be5cb759749f99cff177155))
- **plugin-seo:** compute per-page SEO inputs only once ([#1430](https://github.com/vuepress/ecosystem/issues/1430)) ([f463252](https://github.com/vuepress/ecosystem/commit/f4632521cea99f17a3795b660581c002ab1f7b08))
- **search-helper:** lazily share a single search worker ([#1352](https://github.com/vuepress/ecosystem/issues/1352)) ([31f2508](https://github.com/vuepress/ecosystem/commit/31f25087bbfd00ed8e6caab52de504cc19f694c2))
- **theme-default:** avoid sidebar rebuild and per-item hash rechecks ([#1502](https://github.com/vuepress/ecosystem/issues/1502)) ([ddf1b7d](https://github.com/vuepress/ecosystem/commit/ddf1b7de395ca6df0b82bd9c4d60c3b0b752f00a))
- **theme-default:** share media query and window scroll listeners ([#1503](https://github.com/vuepress/ecosystem/issues/1503)) ([c978713](https://github.com/vuepress/ecosystem/commit/c978713cc65fe7956de5dc280dd83b9952dc0add))
- **theme-helper:** cache the sidebar page map for the whole site ([#1351](https://github.com/vuepress/ecosystem/issues/1351)) ([5a5429f](https://github.com/vuepress/ecosystem/commit/5a5429fb19ae91d452e76fe22a334a1cd81681c2))
- **vp-update:** memoize the registry probe ([#1320](https://github.com/vuepress/ecosystem/issues/1320)) ([543036f](https://github.com/vuepress/ecosystem/commit/543036fd54c58c99bd84f6738c68ca3e561f51eb))

### Documentation

- correct the theme slot descriptions ([#1552](https://github.com/vuepress/ecosystem/issues/1552)) ([62b7cb0](https://github.com/vuepress/ecosystem/commit/62b7cb0c64e14fd0dc708a6d9f1261a22559d9d3))
- **plugin-media:** document PDF viewer mount-time config ([#1498](https://github.com/vuepress/ecosystem/issues/1498)) ([b434bf1](https://github.com/vuepress/ecosystem/commit/b434bf195048de3afe14e4993196b046348ce07f))
- **plugin-toc:** correct prop and plugin option precedence ([#1477](https://github.com/vuepress/ecosystem/issues/1477)) ([427f0dd](https://github.com/vuepress/ecosystem/commit/427f0dd55e87ff2c793339d677cb9b69a7a70d85))
- render the comment service on doc pages ([#1509](https://github.com/vuepress/ecosystem/issues/1509)) ([afd212a](https://github.com/vuepress/ecosystem/commit/afd212abd9774296ccaadb0aa67f984cbbc519fe))
- **theme-default:** complete JSDoc of exported helpers ([#1499](https://github.com/vuepress/ecosystem/issues/1499)) ([86f4761](https://github.com/vuepress/ecosystem/commit/86f476103921bfb47dac2d5ac6875e50187cf277))
- **theme-helper:** align the default theme sidebar item fields ([#1349](https://github.com/vuepress/ecosystem/issues/1349)) ([cd28285](https://github.com/vuepress/ecosystem/commit/cd282855cee8342fec9dc564aefd7256aa401b6d))

### Miscellaneous Chores

- **deps:** refresh dependency and lockfile versions ([#1399](https://github.com/vuepress/ecosystem/issues/1399)) ([316ebf8](https://github.com/vuepress/ecosystem/commit/316ebf83f0c0c81065d508d5fc597707b61deff7))
- **deps:** update dependency @playwright/test to v1.65.2 ([#1358](https://github.com/vuepress/ecosystem/issues/1358)) ([edc2278](https://github.com/vuepress/ecosystem/commit/edc227876bfa2626e53f2decc08d54ce0085eb81))
- **deps:** update dependency cssnano to v10 ([#1367](https://github.com/vuepress/ecosystem/issues/1367)) ([bf10917](https://github.com/vuepress/ecosystem/commit/bf10917f7b4dfe42260fd9fb06f382dbf0b0d5de))
- **deps:** update dependency stylelint to v18.2.0 ([#1365](https://github.com/vuepress/ecosystem/issues/1365)) ([4515b30](https://github.com/vuepress/ecosystem/commit/4515b30c1da5fd52e6ebb143fa66fa889ac3c391))
- **deps:** update lockfile ([#1418](https://github.com/vuepress/ecosystem/issues/1418)) ([49d17ab](https://github.com/vuepress/ecosystem/commit/49d17ab12284480a4efe30ee2f5b76c2afd6a0e1))
- **deps:** update pnpm to v12.26.0 ([#1366](https://github.com/vuepress/ecosystem/issues/1366)) ([0b186b7](https://github.com/vuepress/ecosystem/commit/0b186b7b518ed958650fdb016963259fb135e4d7))
- **docs:** drop the unused theme-classic aliases ([#1533](https://github.com/vuepress/ecosystem/issues/1533)) ([7792dc5](https://github.com/vuepress/ecosystem/commit/7792dc59d8fd938cfe706b204d8423a616888a8e))
- **helper:** bump lodash in package manager fixtures ([#1417](https://github.com/vuepress/ecosystem/issues/1417)) ([22ce17e](https://github.com/vuepress/ecosystem/commit/22ce17e48926b53e59daa3cd192ad3a7c739c08e))
- **plugin-notice:** correct the package description ([#1401](https://github.com/vuepress/ecosystem/issues/1401)) ([0ab1a15](https://github.com/vuepress/ecosystem/commit/0ab1a15e69cf1f5173f60f40b0dd121083441709))
- **shiki-twoslash:** remove duplicate vue dev dependency ([#1347](https://github.com/vuepress/ecosystem/issues/1347)) ([e78b3e7](https://github.com/vuepress/ecosystem/commit/e78b3e792a664214a8a3734e4a276c683c98aae2))
- **theme-default:** add the Inter font subset generator ([#1396](https://github.com/vuepress/ecosystem/issues/1396)) ([fd60723](https://github.com/vuepress/ecosystem/commit/fd60723320466ac3119ff59ded2fbb343195f878))
- **theme-default:** remove unused code and duplicate declarations ([#1386](https://github.com/vuepress/ecosystem/issues/1386)) ([dce4af5](https://github.com/vuepress/ecosystem/commit/dce4af5a5f1977fbd100096445f61d44a3962ecb))

### Code Refactoring

- **helper:** deduplicate package manager utilities ([#1355](https://github.com/vuepress/ecosystem/issues/1355)) ([cfc38c0](https://github.com/vuepress/ecosystem/commit/cfc38c0533df6d212eb555077e1c2d73a9dd8a7a))
- **helper:** remove unused base parameter and duplicate tag ([#1369](https://github.com/vuepress/ecosystem/issues/1369)) ([55dc9ca](https://github.com/vuepress/ecosystem/commit/55dc9cae4e797ca899ae225f577d6ee3d4bc4de1))
- **helper:** share HTML escaping utilities ([#1521](https://github.com/vuepress/ecosystem/issues/1521)) ([02bfdb9](https://github.com/vuepress/ecosystem/commit/02bfdb945e99e4e195ccd8bd544eff72d7ed7e1f))
- **plugin-google-analytics:** use Logger from @vuepress/helper ([#1462](https://github.com/vuepress/ecosystem/issues/1462)) ([9dba9ca](https://github.com/vuepress/ecosystem/commit/9dba9ca56451fe5788bc7b0fb08fabfb7a1b24ad))
- **plugin-markdown-chart:** extract the async render lifecycle ([#1464](https://github.com/vuepress/ecosystem/issues/1464)) ([0add67b](https://github.com/vuepress/ecosystem/commit/0add67b25ee0c4e23913b8c9670fc5a0fd7447fa))
- **plugin-markdown-tab:** share the tabs component implementation ([#1489](https://github.com/vuepress/ecosystem/issues/1489)) ([8bd24df](https://github.com/vuepress/ecosystem/commit/8bd24df8ea5c8bce6a89dbc06aab84e4413d49bd))
- **plugin-meilisearch:** reuse the helper escaping utilities ([#1557](https://github.com/vuepress/ecosystem/issues/1557)) ([668dffe](https://github.com/vuepress/ecosystem/commit/668dffe598c7813265c33f737576865607c70eae))
- **theme-helper:** rename decodePath to tryDecodePath ([#1414](https://github.com/vuepress/ecosystem/issues/1414)) ([f0c7a9d](https://github.com/vuepress/ecosystem/commit/f0c7a9d2c3eac6620d54f6bda699da74b8a38881))

### Tests

- **create-vuepress:** drop literal-string assertions ([#1332](https://github.com/vuepress/ecosystem/issues/1332)) ([20e5951](https://github.com/vuepress/ecosystem/commit/20e59513fc4d489380a63d7051747c7f734da9a8))
- **plugin-feed:** update the RSS snapshot ([#1559](https://github.com/vuepress/ecosystem/issues/1559)) ([520c360](https://github.com/vuepress/ecosystem/commit/520c360f04d732c81d7dec762050e34fd87f55d0))
- **plugin-redirect:** use the prefixed popup class in assertions ([#1556](https://github.com/vuepress/ecosystem/issues/1556)) ([6ca7c80](https://github.com/vuepress/ecosystem/commit/6ca7c805355871473eddc5bdc87468fb55b68cda))
- **search-helper:** drop source-text stylesheet assertions ([#1333](https://github.com/vuepress/ecosystem/issues/1333)) ([b0c2a33](https://github.com/vuepress/ecosystem/commit/b0c2a33ac2bf9f976b0846891b8d9fac14855c97))

### Build System

- fix stale [@internal](https://github.com/internal) path mappings in root tsconfig ([#1508](https://github.com/vuepress/ecosystem/issues/1508)) ([cab2a6f](https://github.com/vuepress/ecosystem/commit/cab2a6f50eed0e366fda8a275166126c4cc15ace))

### Continuous Integration

- enforce coverage thresholds ([#1549](https://github.com/vuepress/ecosystem/issues/1549)) ([76cd365](https://github.com/vuepress/ecosystem/commit/76cd36575e6a97b5eb71e3fa3d9ddb6fd231bd4c))
- **release:** guard docs deployment and publish-only branch ([#1507](https://github.com/vuepress/ecosystem/issues/1507)) ([d1ef7f2](https://github.com/vuepress/ecosystem/commit/d1ef7f2ae5d6c77d5e481816452243ffb580a7c7))
- run the unit tests with coverage in the check workflow ([#1558](https://github.com/vuepress/ecosystem/issues/1558)) ([f8f5d82](https://github.com/vuepress/ecosystem/commit/f8f5d82feab58467b031197361cf53eef798d631))
- skip docs deployment when the main tip cannot be verified ([#1505](https://github.com/vuepress/ecosystem/issues/1505)) ([c4fe48d](https://github.com/vuepress/ecosystem/commit/c4fe48d44f169a1b75e1b62be298b6a8c2423da6))

## [2.0.0-rc.143](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.142...v2.0.0-rc.143) (2026-12-04)

### ⚠ BREAKING CHANGES

- **theme-helper:** `getSidebarStructure` and `sidebarData` are exported from
  `@vuepress/theme-helper/client/sidebar` instead of `@vuepress/theme-helper/client`,
  so that importing the client entry no longer requires the generated module.
- **theme-helper:** `useData()` and the `ThemeDataRefs` type are removed. Use
  `useData()` from `vuepress/client` instead, and `useThemeLocaleData()` from
  `@vuepress/plugin-theme-data/client` when the theme data of the current locale
  is needed.

  - fix(theme-default): resolve the current page from its route path

  The theme passed `page.filePathRelative` into `isActive()` and
  `isLinkActive()`, which then guessed the route of a page from its file path.
  The guess is lossy: `README.md` is published at the path of its directory, and
  a page can carry a `permalink`, so the file path does not determine the route.

  The active sidebar item, `aria-current`, the active nav item and the previous
  and the next pages of a `README.md` page were therefore wrong, while the
  classic theme, which compares route paths, was not affected.

  Use `route.path` everywhere, which is the only source of truth for the route
  of the current page:

  - `useSidebarControl`, `useNav` and `VPNavMenuGroup` pass the route path.
  - `useLayout` and `usePrevNext` select the sidebar of the route.
  - `isActive` and `isLinkActive` accept a route path and keep the `.html` and
    the `index` handling, so that both themes no longer need a `README.md`
    specific regular expression.

  The scope helpers of `@vuepress/theme-helper` replace the duplicated
  `resolveItemScope`, `ensureStartingSlash` and the inline scope normalization
  of the theme.

- **theme-default:** sites that override the VitePress font family variables must switch to the new names.

### ✨ Features

- **create-vuepress:** default the scaffold to @vuepress/theme-default ([#1299](https://github.com/vuepress/ecosystem/issues/1299)) ([ffd630a](https://github.com/vuepress/ecosystem/commit/ffd630a0844f9b3126ca3e69a1288d456cd56568))
- **create-vuepress:** offer the blog preset on both themes ([#1301](https://github.com/vuepress/ecosystem/issues/1301)) ([637175a](https://github.com/vuepress/ecosystem/commit/637175af3556de91421f2d932d4de59f93937e92))
- **e2e:** cover the default theme ([#1181](https://github.com/vuepress/ecosystem/issues/1181)) ([edbc9fb](https://github.com/vuepress/ecosystem/commit/edbc9fbb6aeb4e37d49f8c932bf22d17e553c9f6))
- **plugin-markdown-file-tree:** add configurable ignore list for code trees ([#1279](https://github.com/vuepress/ecosystem/issues/1279)) ([f20068a](https://github.com/vuepress/ecosystem/commit/f20068a4d2624553246125dc399cb30380943a86))
- **shiki-twoslash:** style warning-level diagnostics ([#1313](https://github.com/vuepress/ecosystem/issues/1313)) ([b26c134](https://github.com/vuepress/ecosystem/commit/b26c134689fa87e94d3e225c58606797b41950ef))
- **theme-default:** accept the classic navbar and sidebar syntax ([#1158](https://github.com/vuepress/ecosystem/issues/1158)) ([c31463d](https://github.com/vuepress/ecosystem/commit/c31463d740f518902c07293e810d1d21c9a2bd03))
- **theme-default:** support the rest of the classic options ([#1160](https://github.com/vuepress/ecosystem/issues/1160)) ([ae38949](https://github.com/vuepress/ecosystem/commit/ae38949ac5b101911bc4bdaa89c9004bc3db4ea1))

### 🐛 Bug Fixes

- add noopener and noreferrer to opened links ([#1230](https://github.com/vuepress/ecosystem/issues/1230)) ([ea884d4](https://github.com/vuepress/ecosystem/commit/ea884d4f8080e2594f317e586519e45e7d0ce2d9))
- **create-vuepress:** keep the template versions in the published manifest ([#1170](https://github.com/vuepress/ecosystem/issues/1170)) ([1ad6ad0](https://github.com/vuepress/ecosystem/commit/1ad6ad0d5fb03ea1fd552c423858e6185cc3e4e3))
- **create-vuepress:** repair the broken CLI flows ([#1296](https://github.com/vuepress/ecosystem/issues/1296)) ([f8a946b](https://github.com/vuepress/ecosystem/commit/f8a946b4de0b18284e37934dbf0aa657c20b9acf))
- **helper:** add SVG namespace before percent-encoding ([#1263](https://github.com/vuepress/ecosystem/issues/1263)) ([9388d4e](https://github.com/vuepress/ecosystem/commit/9388d4e5a60289391c00ecbb48d73e88a4f19608))
- **helper:** preserve readonly arrays in DeepRequired ([#1267](https://github.com/vuepress/ecosystem/issues/1267)) ([985ffdd](https://github.com/vuepress/ecosystem/commit/985ffdd8eb101fbe432267d7c4f72facd5d5f9e3))
- **helper:** prevent message id collisions and unsafe close ([#1264](https://github.com/vuepress/ecosystem/issues/1264)) ([787c6b4](https://github.com/vuepress/ecosystem/commit/787c6b4f977f0666efedbe81179adf753166226c))
- **helper:** search parent directories for the package manager ([#1194](https://github.com/vuepress/ecosystem/issues/1194)) ([20d6846](https://github.com/vuepress/ecosystem/commit/20d68467996e9958f1bedf2d5502a90684c0f55d))
- **helper:** stop page text at the resolved length ([#1298](https://github.com/vuepress/ecosystem/issues/1298)) ([b60d446](https://github.com/vuepress/ecosystem/commit/b60d4468abe8310943d870fadf671589b6500240))
- **plugin-append-date:** correct the plugin name ([#1225](https://github.com/vuepress/ecosystem/issues/1225)) ([8654532](https://github.com/vuepress/ecosystem/commit/8654532310dc31cf2d5b4d0640f1e764801788ff))
- **plugin-append-date:** handle BOM/CRLF frontmatter ([#1184](https://github.com/vuepress/ecosystem/issues/1184)) ([4a911bd](https://github.com/vuepress/ecosystem/commit/4a911bd6f5a1c1cec6892bf2b79dd4a218319021))
- **plugin-append-date:** keep page date valid in time format ([#1278](https://github.com/vuepress/ecosystem/issues/1278)) ([9949ca1](https://github.com/vuepress/ecosystem/commit/9949ca120bc2da07de3b64cdb56885995672f9ec))
- **plugin-auto-frontmatter:** read the git creation date correctly ([#1171](https://github.com/vuepress/ecosystem/issues/1171)) ([63c6416](https://github.com/vuepress/ecosystem/commit/63c6416adccded9a54c06f1d8c0b586ff4228aeb))
- **plugin-cache:** key the cache by the config ([#1210](https://github.com/vuepress/ecosystem/issues/1210)) ([f4a7a12](https://github.com/vuepress/ecosystem/commit/f4a7a127286662f7ffd010446d00e55ce51f82a8))
- **plugin-cache:** write cache atomically and clean stale entries ([#1269](https://github.com/vuepress/ecosystem/issues/1269)) ([cf95da0](https://github.com/vuepress/ecosystem/commit/cf95da0b77c75cb65d9ceb8dec90e55d4fbd909a))
- **plugin-catalog:** exclude exact string paths ([#1282](https://github.com/vuepress/ecosystem/issues/1282)) ([de981ac](https://github.com/vuepress/ecosystem/commit/de981ac8f5c68bfdca08b02d2a9829059957b6a7))
- **plugin-catalog:** unique anchor ids for items ([#1283](https://github.com/vuepress/ecosystem/issues/1283)) ([4cfdcb4](https://github.com/vuepress/ecosystem/commit/4cfdcb4d46d203663925132f81618cefd8d2eafd))
- **plugin-comment:** stop deleting user locales in define ([#1174](https://github.com/vuepress/ecosystem/issues/1174)) ([a6aafd8](https://github.com/vuepress/ecosystem/commit/a6aafd83ab059c7bf621bd62ca7782d9a17f4258))
- **plugin-docsearch:** guard slash hotkey and bound modal polling ([#1251](https://github.com/vuepress/ecosystem/issues/1251)) ([1fcfcc6](https://github.com/vuepress/ecosystem/commit/1fcfcc61b39edb586097496ecff0c6d6195a9083))
- **plugin-feed:** stop double-escaping feed text ([#1169](https://github.com/vuepress/ecosystem/issues/1169)) ([0124a58](https://github.com/vuepress/ecosystem/commit/0124a58f2453e34e538ae2d530e3ba651a46f015))
- **plugin-flexsearch:** keep the path of a page edited in place ([#1246](https://github.com/vuepress/ecosystem/issues/1246)) ([5939a6a](https://github.com/vuepress/ecosystem/commit/5939a6ab5a197fa497ca2a6dead5167301d363b2))
- **plugin-git:** keep existing links and make header accessible ([#1284](https://github.com/vuepress/ecosystem/issues/1284)) ([453e8aa](https://github.com/vuepress/ecosystem/commit/453e8aaa63b123799f303db695ce51470fb317da))
- **plugin-links-check:** allow calling the plugin without options ([#1256](https://github.com/vuepress/ecosystem/issues/1256)) ([ca82489](https://github.com/vuepress/ecosystem/commit/ca824895b266cdaa847eba1675d11566e45a5b28))
- **plugin-llms:** correct alternate links and generation logging ([#1249](https://github.com/vuepress/ecosystem/issues/1249)) ([47c85b3](https://github.com/vuepress/ecosystem/commit/47c85b3c167b1483881ea206b85e590e71b049c8))
- **plugin-markdown-chart:** drop the removed ref from the render guard ([#1253](https://github.com/vuepress/ecosystem/issues/1253)) ([1d89a8c](https://github.com/vuepress/ecosystem/commit/1d89a8cb46872f897420fb1961f73856c1fad6af))
- **plugin-markdown-chart:** skip the render after unmount ([#1222](https://github.com/vuepress/ecosystem/issues/1222)) ([cb1a771](https://github.com/vuepress/ecosystem/commit/cb1a771d6ec5f72c425ad9d1ccbc406364c77993))
- **plugin-markdown-file-tree:** mark the entry code block during rendering ([#1280](https://github.com/vuepress/ecosystem/issues/1280)) ([ddd7802](https://github.com/vuepress/ecosystem/commit/ddd7802e1e2e91009dad29e3ae7f1b3cd442ef80))
- **plugin-markdown-file-tree:** nest items by nesting depth ([#1276](https://github.com/vuepress/ecosystem/issues/1276)) ([b6ffdd2](https://github.com/vuepress/ecosystem/commit/b6ffdd2e6410e7c969f2375787bd1a54e9f925bc))
- **plugin-markdown-include:** support pages without a file path ([#1224](https://github.com/vuepress/ecosystem/issues/1224)) ([0dffe75](https://github.com/vuepress/ecosystem/commit/0dffe7519f9bbc8b8d4a287cf74206315a57eefb))
- **plugin-markdown-preview:** stop decoding the title ([#1209](https://github.com/vuepress/ecosystem/issues/1209)) ([12189f6](https://github.com/vuepress/ecosystem/commit/12189f6c52d06b3c0e26d439e3b9e9029fe99e7e))
- **plugin-markdown-tab:** correct tab notches in RTL ([#1237](https://github.com/vuepress/ecosystem/issues/1237)) ([c20510a](https://github.com/vuepress/ecosystem/commit/c20510a6d2c02a8eee5c297d6faf3d070b89089c))
- **plugin-markdown-tab:** derive the tab ids from a single useId call ([#1231](https://github.com/vuepress/ecosystem/issues/1231)) ([51bf43f](https://github.com/vuepress/ecosystem/commit/51bf43f9c7b9c5682f1a3bfcc14dcfc11647c12d))
- **plugin-markdown-tab:** escape quoted tab ids ([#1185](https://github.com/vuepress/ecosystem/issues/1185)) ([1cba8ce](https://github.com/vuepress/ecosystem/commit/1cba8ce3183b4444f995f508872f121c9d09c30a))
- **plugin-media:** handle padded and exponential size values ([#1305](https://github.com/vuepress/ecosystem/issues/1305)) ([13b7be0](https://github.com/vuepress/ecosystem/commit/13b7be0ebace4bfc69acbf809e9905711ba2f1da))
- **plugin-media:** ignore URL query and hash in the ArtPlayer type ([#1287](https://github.com/vuepress/ecosystem/issues/1287)) ([af74517](https://github.com/vuepress/ecosystem/commit/af74517a3212f2137366eab115e25134240d8fe7))
- **plugin-media:** keep CSS size values in useSize ([#1285](https://github.com/vuepress/ecosystem/issues/1285)) ([4166b72](https://github.com/vuepress/ecosystem/commit/4166b72870a50f12557b14f39c2a30bc7a15be58))
- **plugin-media:** keep URLs with a protocol unchanged ([#1306](https://github.com/vuepress/ecosystem/issues/1306)) ([c9c1e9c](https://github.com/vuepress/ecosystem/commit/c9c1e9c8db509f993b3633bbfa44d9d79b584e14))
- **plugin-media:** resolve every ArtPlayer poster against the base ([#1294](https://github.com/vuepress/ecosystem/issues/1294)) ([18acd59](https://github.com/vuepress/ecosystem/commit/18acd598387dfe770f29f3666b91ff0eb5d4cf11))
- **plugin-media:** resolve the ArtPlayer poster from the site base ([#1286](https://github.com/vuepress/ecosystem/issues/1286)) ([cc484fc](https://github.com/vuepress/ecosystem/commit/cc484fc537f16f310cbf825d1c3f2578f5dfef1c))
- **plugin-meilisearch:** translations-only locales and CLI path fixes ([#1252](https://github.com/vuepress/ecosystem/issues/1252)) ([390eb8d](https://github.com/vuepress/ecosystem/commit/390eb8d6ca669661fc75d9d8021330d34e7e3459))
- **plugin-notice:** make notices keyboard accessible ([#1235](https://github.com/vuepress/ecosystem/issues/1235)) ([56e5e42](https://github.com/vuepress/ecosystem/commit/56e5e4223bfd0074d635cf984349a61b0de46d30))
- **plugin-pwa:** activate pending service worker before reload ([#1207](https://github.com/vuepress/ecosystem/issues/1207)) ([28167a0](https://github.com/vuepress/ecosystem/commit/28167a05231359ad38e17b646f12a8fc30a8cf94))
- **plugin-pwa:** show the install entry by default ([#1216](https://github.com/vuepress/ecosystem/issues/1216)) ([46859f7](https://github.com/vuepress/ecosystem/commit/46859f79558ad8564a7cfe2698c1cc247d55a8e8))
- **plugin-reading-time:** count Japanese kana and Korean Hangul ([#1266](https://github.com/vuepress/ecosystem/issues/1266)) ([a258829](https://github.com/vuepress/ecosystem/commit/a258829d11c50d9b05bda4b17d5a6b7d92f3a5f7))
- **plugin-reading-time:** improve multilingual word counting ([#1275](https://github.com/vuepress/ecosystem/issues/1275)) ([c2d985e](https://github.com/vuepress/ecosystem/commit/c2d985ef5d1ca770687404a3974f5b2274ceaf5a))
- **plugin-redirect:** refuse to clear the source or working directory ([#1172](https://github.com/vuepress/ecosystem/issues/1172)) ([5f931d5](https://github.com/vuepress/ecosystem/commit/5f931d5e2f926f7afcdda49ec382410ea5cccc0e))
- **plugin-register-components:** throw on duplicate component names ([#1265](https://github.com/vuepress/ecosystem/issues/1265)) ([13fafbd](https://github.com/vuepress/ecosystem/commit/13fafbd35762fec7c5e4d1f9341f2db4c3207dba))
- **plugin-revealjs:** destroy previous instance on reinit ([#1261](https://github.com/vuepress/ecosystem/issues/1261)) ([e2f0473](https://github.com/vuepress/ecosystem/commit/e2f0473f708ee242c34e4c904a34021d45ada850))
- **plugin-revealjs:** render the theme with the presentation container ([#1234](https://github.com/vuepress/ecosystem/issues/1234)) ([f074508](https://github.com/vuepress/ecosystem/commit/f07450827399df8fb0d1f2be05a72ab0f61a74cf))
- **plugin-search:** include base in search suggestion links ([#1268](https://github.com/vuepress/ecosystem/issues/1268)) ([63c77dd](https://github.com/vuepress/ecosystem/commit/63c77dd92e8487e89c30cc41f799c1cfdd669d08))
- **plugin-search:** stop escaping hyphens in search queries ([#1187](https://github.com/vuepress/ecosystem/issues/1187)) ([85760a3](https://github.com/vuepress/ecosystem/commit/85760a3714c6d44148eebf51df8831e99adf4cb0))
- **plugin-seo:** avoid duplicate robots.txt content ([#1247](https://github.com/vuepress/ecosystem/issues/1247)) ([05b2d1c](https://github.com/vuepress/ecosystem/commit/05b2d1c82f093e874c6991d1fb85eb39ab52ec4e))
- **plugin-seo:** escape JSON-LD in inline script ([#1206](https://github.com/vuepress/ecosystem/issues/1206)) ([59f06af](https://github.com/vuepress/ecosystem/commit/59f06af0f150d3048249682c61a680cf96e12d3f))
- **plugin-shiki:** escape fence info in attributes ([#1190](https://github.com/vuepress/ecosystem/issues/1190)) ([29d682f](https://github.com/vuepress/ecosystem/commit/29d682f454ee2d08c98a94798cfa33647d73a4dc))
- **plugin-shiki:** keep pre attributes with v-pre ([#1186](https://github.com/vuepress/ecosystem/issues/1186)) ([a30c99e](https://github.com/vuepress/ecosystem/commit/a30c99e0af2d0792dbffd21acd8a5e569b58828d))
- **plugin-sitemap:** exclude excluded translations from hreflang links ([#1245](https://github.com/vuepress/ecosystem/issues/1245)) ([9c9bb0a](https://github.com/vuepress/ecosystem/commit/9c9bb0ace8d7c5af06e250c37a236c6c1cfb85b5))
- **plugin-slimsearch:** use the locale tokenizer in the worker ([#1215](https://github.com/vuepress/ecosystem/issues/1215)) ([62cff49](https://github.com/vuepress/ecosystem/commit/62cff49e8acd615d46953d79a799a43488cc26b8))
- **plugin-theme-data:** keep theme data functions ([#1211](https://github.com/vuepress/ecosystem/issues/1211)) ([9bc3aff](https://github.com/vuepress/ecosystem/commit/9bc3affb6b1c4da033ef39ee875dfec686b29596))
- **plugin-toc:** render a valid aria-label on toc links ([#1227](https://github.com/vuepress/ecosystem/issues/1227)) ([23592c6](https://github.com/vuepress/ecosystem/commit/23592c62b0fb01c06da72d5d36bfde00ac899f92))
- **plugin-watermark:** sync default content with site locale ([#1281](https://github.com/vuepress/ecosystem/issues/1281)) ([33b43c0](https://github.com/vuepress/ecosystem/commit/33b43c0eae7684d04b117206dff8c432077ac888))
- point package homepages at existing docs pages ([#1197](https://github.com/vuepress/ecosystem/issues/1197)) ([cb15afc](https://github.com/vuepress/ecosystem/commit/cb15afc8968df5e48e0b8e385d25fe85b41d6c26))
- prefix plugin CSS classes with vp- ([#1232](https://github.com/vuepress/ecosystem/issues/1232)) ([64ee290](https://github.com/vuepress/ecosystem/commit/64ee290ec435d8d2583f9abd93771e5672a9013d))
- **release:** build after the version bump ([#1177](https://github.com/vuepress/ecosystem/issues/1177)) ([50bb050](https://github.com/vuepress/ecosystem/commit/50bb05015724b057cb1699a94af5c8e506e4bd9f))
- **release:** derive the dist-tag from the published versions ([#1180](https://github.com/vuepress/ecosystem/issues/1180)) ([457ac46](https://github.com/vuepress/ecosystem/commit/457ac468550be4039fc64b762cc680b2fcea0f1d))
- **release:** keep coverage reports out of lint ([#1219](https://github.com/vuepress/ecosystem/issues/1219)) ([ebb65de](https://github.com/vuepress/ecosystem/commit/ebb65de6e59a31f5fbfc1f4723945bb538e8a82b))
- **search-helper:** avoid repeated matches and keep heading text ([#1248](https://github.com/vuepress/ecosystem/issues/1248)) ([cb392ef](https://github.com/vuepress/ecosystem/commit/cb392efe562fdb516fb6d97e85f12e74e95ee65d))
- **search-helper:** guard history navigation on empty lists ([#1297](https://github.com/vuepress/ecosystem/issues/1297)) ([2115a71](https://github.com/vuepress/ecosystem/commit/2115a7121c7eb04524fa35eae5a88050bdac8fbc))
- **search-helper:** harden search box hotkeys, worker errors and result navigation ([#1250](https://github.com/vuepress/ecosystem/issues/1250)) ([a75d56b](https://github.com/vuepress/ecosystem/commit/a75d56bd6de4516109c32b6d7676a801414313c6))
- **shiki-twoslash:** recompute poppers when switching code tabs ([#1303](https://github.com/vuepress/ecosystem/issues/1303)) ([fe892cc](https://github.com/vuepress/ecosystem/commit/fe892cc8c429991366a66edff2ae8c42b06194cf))
- **shiki-twoslash:** restore popup code block styles ([#1304](https://github.com/vuepress/ecosystem/issues/1304)) ([799fc35](https://github.com/vuepress/ecosystem/commit/799fc356f30aa12177fd9eb5ac76520df681dfb7))
- **shiki-twoslash:** use logical properties for RTL support ([#1314](https://github.com/vuepress/ecosystem/issues/1314)) ([cda623b](https://github.com/vuepress/ecosystem/commit/cda623b7461c19f4f7fceb49091bea5d3cdb1287))
- **test-utils:** harden SSR flag and enhance state ([#1315](https://github.com/vuepress/ecosystem/issues/1315)) ([d405bd3](https://github.com/vuepress/ecosystem/commit/d405bd3fa119036cd6e0942ce3707921a6850739))
- **test-utils:** honor async enhance hooks and restore SSR flag ([#1302](https://github.com/vuepress/ecosystem/issues/1302)) ([c34500b](https://github.com/vuepress/ecosystem/commit/c34500b3c6f75634fcad6c080868510c6550832c))
- **theme-classic:** honor the active match of the sidebar items ([#1290](https://github.com/vuepress/ecosystem/issues/1290)) ([701db1d](https://github.com/vuepress/ecosystem/commit/701db1d6cc13ecf8d2030ecb93050b0e1b760f27))
- **theme-default:** apply the Inter webfont to the text ([#1317](https://github.com/vuepress/ecosystem/issues/1317)) ([737539d](https://github.com/vuepress/ecosystem/commit/737539d7f6ca7b564e4aeaa59a3c8ff1e8b2e31e))
- **theme-default:** apply the sidebar base to the link of the group ([#1179](https://github.com/vuepress/ecosystem/issues/1179)) ([3fd6a02](https://github.com/vuepress/ecosystem/commit/3fd6a02c8e9563fab19dfcd1ef36a67eca69521d))
- **theme-default:** expose the client files through subpath exports ([#1300](https://github.com/vuepress/ecosystem/issues/1300)) ([66b1911](https://github.com/vuepress/ecosystem/commit/66b19117cb58e344da3e56cb8d62a73354b8a062))
- **theme-default:** read the site-wide options from the root config ([#1293](https://github.com/vuepress/ecosystem/issues/1293)) ([91169b6](https://github.com/vuepress/ecosystem/commit/91169b63be69cb6629c174de56536a8351b052e5))
- **theme-default:** report the switch state after hydration ([#1218](https://github.com/vuepress/ecosystem/issues/1218)) ([4906d33](https://github.com/vuepress/ecosystem/commit/4906d331ffdb3bdd36fe576488e09b89cfad58ac))
- **theme-default:** resolve string sidebar and navbar links to routes ([#1173](https://github.com/vuepress/ecosystem/issues/1173)) ([0107846](https://github.com/vuepress/ecosystem/commit/0107846d9d7a4fd300cd12ad116aa02d6aa75af7))
- **theme-default:** translate every text of the theme ([#1233](https://github.com/vuepress/ecosystem/issues/1233)) ([c9dc2e4](https://github.com/vuepress/ecosystem/commit/c9dc2e446cd2599fae446767ab5336f03bd379d2))
- **theme-helper:** align the sidebar structure with the route scopes ([#1191](https://github.com/vuepress/ecosystem/issues/1191)) ([6ee3d54](https://github.com/vuepress/ecosystem/commit/6ee3d54752818ee8be949fa7e3461d695b888ace))
- **vp-update:** avoid the Windows shell warning and versionless yarn ([#1310](https://github.com/vuepress/ecosystem/issues/1310)) ([a33c4b1](https://github.com/vuepress/ecosystem/commit/a33c4b1dfee4c6a3a986aa7a7da061ffa93612fe))
- **vp-update:** run the commands in the target dir ([#1208](https://github.com/vuepress/ecosystem/issues/1208)) ([701e64b](https://github.com/vuepress/ecosystem/commit/701e64b153946e06b73f0695dea9b2cec99d98da))
- **vp-update:** validate the package manager setting and support Yarn Classic ([#1295](https://github.com/vuepress/ecosystem/issues/1295)) ([2dbb160](https://github.com/vuepress/ecosystem/commit/2dbb160622474f5b0fe3709e016d3c1e8a8a0a37))

### Documentation

- add pages for the helper tool packages ([#1198](https://github.com/vuepress/ecosystem/issues/1198)) ([cc34be7](https://github.com/vuepress/ecosystem/commit/cc34be7d7ced01bcbd255b36b0db580e94ae4c18))
- keep search engines on the production site ([#1214](https://github.com/vuepress/ecosystem/issues/1214)) ([c5981ef](https://github.com/vuepress/ecosystem/commit/c5981ef0a3a510ac3e2f44ac7e9cf0b78c959bad))
- **plugin-media:** explain how media paths resolve ([#1309](https://github.com/vuepress/ecosystem/issues/1309)) ([285c383](https://github.com/vuepress/ecosystem/commit/285c3838d0e94af94ea63e33c1c464feb7608449))
- serve the docs from their deployment base ([#1213](https://github.com/vuepress/ecosystem/issues/1213)) ([0f9dcc2](https://github.com/vuepress/ecosystem/commit/0f9dcc2c861e356563b13824150f35894ab162ee))
- sync contributing guide with scripts ([#1272](https://github.com/vuepress/ecosystem/issues/1272)) ([b24301f](https://github.com/vuepress/ecosystem/commit/b24301fe3c8da496702193c5d6008b6b81d176b3))
- **test-utils:** assert rendered content in examples ([#1262](https://github.com/vuepress/ecosystem/issues/1262)) ([59cd4de](https://github.com/vuepress/ecosystem/commit/59cd4dee28de745f9b3953c061a200da75c99e34))
- **theme-default:** point the markdown plugins link to the config ([#1212](https://github.com/vuepress/ecosystem/issues/1212)) ([f16cd02](https://github.com/vuepress/ecosystem/commit/f16cd02649c2f622bd42a2887e5ad4b8e3d9b0c7))
- update AGENTS.md package lists and CI details ([#1273](https://github.com/vuepress/ecosystem/issues/1273)) ([8f206c7](https://github.com/vuepress/ecosystem/commit/8f206c77c27abd440f867fa39c863c35dcfd9cc2))
- update README ([5457047](https://github.com/vuepress/ecosystem/commit/5457047f86e0c89da45da8521f368705ae66d1cf))

### Styles

- fix linter ([013f492](https://github.com/vuepress/ecosystem/commit/013f4927b8d8603f367d09457b6ce2b6315926a8))
- fix linter warnings on main ([#1254](https://github.com/vuepress/ecosystem/issues/1254)) ([e933a58](https://github.com/vuepress/ecosystem/commit/e933a580d3f0c694231d349401bba0a731ac2c7f))

### Miscellaneous Chores

- add missing .js extensions to relative imports ([#1226](https://github.com/vuepress/ecosystem/issues/1226)) ([2aa388e](https://github.com/vuepress/ecosystem/commit/2aa388e4ef31d292dd7d7666dce209039ad20a68))
- clean up dead config and package metadata ([#1257](https://github.com/vuepress/ecosystem/issues/1257)) ([db17008](https://github.com/vuepress/ecosystem/commit/db170088bd81297a44f762a049e37e17b819bd79))
- declare CSS sideEffects for markdown plugins ([#1229](https://github.com/vuepress/ecosystem/issues/1229)) ([9354763](https://github.com/vuepress/ecosystem/commit/9354763763e6c8e061b58debed5f6a7c4265fe91))
- **deps:** pin tar to v8 for Dependabot alerts ([#1271](https://github.com/vuepress/ecosystem/issues/1271)) ([1b01d75](https://github.com/vuepress/ecosystem/commit/1b01d75969a52fcfb993b7614ac242ccc09e56ff))
- **deps:** update dependency @iconify-json/lucide to v1.2.160 ([#1161](https://github.com/vuepress/ecosystem/issues/1161)) ([f0a6177](https://github.com/vuepress/ecosystem/commit/f0a617721ceac41a5052c61f0078895542e989af))
- **deps:** update dependency @iconify-json/lucide to v1.2.161 ([#1168](https://github.com/vuepress/ecosystem/issues/1168)) ([8ad0014](https://github.com/vuepress/ecosystem/commit/8ad00147794ca4a2972080f4f639f25551367869))
- **deps:** update dependency @iconify-json/lucide to v1.2.162 ([#1200](https://github.com/vuepress/ecosystem/issues/1200)) ([d92c313](https://github.com/vuepress/ecosystem/commit/d92c313ebfd1fc477066227f1cb383e18ed4025f))
- **deps:** update dependency glob@^11.0.0 to v15 ([#1202](https://github.com/vuepress/ecosystem/issues/1202)) ([badbf0e](https://github.com/vuepress/ecosystem/commit/badbf0e1579abe35de1cb44f841b3984f4f40584))
- **deps:** update dependency glob@^13.0.0 to v15 ([#1203](https://github.com/vuepress/ecosystem/issues/1203)) ([16a17ed](https://github.com/vuepress/ecosystem/commit/16a17ed3d10899b0d6810472c7db742bf7fbf85f))
- **deps:** update dependency vite to v8.4.0 ([#1165](https://github.com/vuepress/ecosystem/issues/1165)) ([8cd1bd6](https://github.com/vuepress/ecosystem/commit/8cd1bd60570c11dd138899a4a1bd031faedf4d73))
- **deps:** update dependency vue-router to v5.5.3 ([#1164](https://github.com/vuepress/ecosystem/issues/1164)) ([6317fb0](https://github.com/vuepress/ecosystem/commit/6317fb0c83d20901f09980d038c17172aad7f895))
- **deps:** update pnpm to v12.25.1 ([#1193](https://github.com/vuepress/ecosystem/issues/1193)) ([3612d9f](https://github.com/vuepress/ecosystem/commit/3612d9f7d02e00df9628666eecca52b1f473d822))
- **plugin-markdown-chart:** remove the unused chart element ref ([#1220](https://github.com/vuepress/ecosystem/issues/1220)) ([67bffac](https://github.com/vuepress/ecosystem/commit/67bffac04bf29bd54462faf566120523b620a85a))
- **plugin-markdown-ext:** correct prepareClientConfigFile filename ([#1223](https://github.com/vuepress/ecosystem/issues/1223)) ([da6c2bd](https://github.com/vuepress/ecosystem/commit/da6c2bddba2e0c6aabb9c934aa0056121d0a3c33))
- remove unused dependencies ([#1258](https://github.com/vuepress/ecosystem/issues/1258)) ([fe8d6af](https://github.com/vuepress/ecosystem/commit/fe8d6afa8b464262eb671c243184a6ad2eac9919))
- **shiki-twoslash:** drop unused --twoslash-jsdoc-color ([#1311](https://github.com/vuepress/ecosystem/issues/1311)) ([b71a1e0](https://github.com/vuepress/ecosystem/commit/b71a1e07468c274c3d1a6d809c2adaf3b331a354))

### Code Refactoring

- **helper:** share the filename and throttle helpers ([#1291](https://github.com/vuepress/ecosystem/issues/1291)) ([60add81](https://github.com/vuepress/ecosystem/commit/60add81edfb307cdc02824d8814e27a91415377b))
- **plugin-markdown-tab:** notify code tab switches with an event ([#1316](https://github.com/vuepress/ecosystem/issues/1316)) ([1f6a314](https://github.com/vuepress/ecosystem/commit/1f6a3149972d5954ca841489024b9794736d7300))
- **shiki-twoslash:** dedupe completion icon color rule ([#1312](https://github.com/vuepress/ecosystem/issues/1312)) ([df7e0cc](https://github.com/vuepress/ecosystem/commit/df7e0cc1b65b0afd67ebfeb3c81d1d7de35c3ac3))
- **theme-default:** flatten the client layer and improve theme-classic parity ([#1255](https://github.com/vuepress/ecosystem/issues/1255)) ([43e1354](https://github.com/vuepress/ecosystem/commit/43e13545b4218e70a428257fb0e898c62bc01d68))
- **theme-default:** flatten the DefaultTheme namespace ([#1159](https://github.com/vuepress/ecosystem/issues/1159)) ([6282125](https://github.com/vuepress/ecosystem/commit/6282125dd530bf5021a637f493400cc957200718))
- **theme-default:** rename the font family variables ([#1307](https://github.com/vuepress/ecosystem/issues/1307)) ([80d2ed9](https://github.com/vuepress/ecosystem/commit/80d2ed9db07930dbbdabea750f476968a7396938))
- **theme-helper:** share the edit link resolver ([#1289](https://github.com/vuepress/ecosystem/issues/1289)) ([f3db752](https://github.com/vuepress/ecosystem/commit/f3db752686949583e8b8fc321fe17d0580f902ad))
- **theme-helper:** split generated sidebar data entry ([#1288](https://github.com/vuepress/ecosystem/issues/1288)) ([a2914da](https://github.com/vuepress/ecosystem/commit/a2914dae69c52365cb7796dfe0d823cfc5d4e8c8))

### Tests

- **e2e:** replace fixed waits in theme-classic scroll test ([#1274](https://github.com/vuepress/ecosystem/issues/1274)) ([8f13e8b](https://github.com/vuepress/ecosystem/commit/8f13e8ba15cc0a307ed4b2a9c2dc14825ef657af))
- **helper:** guard the POSIX module paths ([#1195](https://github.com/vuepress/ecosystem/issues/1195)) ([62f174c](https://github.com/vuepress/ecosystem/commit/62f174ca60f908e65d581a04abf69b01241e8fd0))
- **plugin-cache:** flush cache before cleanup ([#1277](https://github.com/vuepress/ecosystem/issues/1277)) ([201debf](https://github.com/vuepress/ecosystem/commit/201debffcdd54826bb238449a7a93beaf9e10dba))
- **plugin-media:** cover the plugin-level poster ([#1308](https://github.com/vuepress/ecosystem/issues/1308)) ([38d61ba](https://github.com/vuepress/ecosystem/commit/38d61ba3d9667083ff54c5a2d9ba0413d1d36577))

### Build System

- approve tsdown skills ([875ad0f](https://github.com/vuepress/ecosystem/commit/875ad0f035595a816ec2d11aee45d43d6a82966b))
- bump deps ([#1189](https://github.com/vuepress/ecosystem/issues/1189)) ([1f6809c](https://github.com/vuepress/ecosystem/commit/1f6809c1db3c664fbc4089a0aa1a521ba03d82dd))
- bump deps ([#1228](https://github.com/vuepress/ecosystem/issues/1228)) ([3489761](https://github.com/vuepress/ecosystem/commit/3489761ec096e13be505d06bae2a6ab0de737fcd))
- fail when the npmmirror sync fails ([#1259](https://github.com/vuepress/ecosystem/issues/1259)) ([147f4ab](https://github.com/vuepress/ecosystem/commit/147f4ab30d011ff9947ffffbc6dfa690e765a6f5))
- keep the README package counts in sync ([#1196](https://github.com/vuepress/ecosystem/issues/1196)) ([e5f6b72](https://github.com/vuepress/ecosystem/commit/e5f6b7269b87a9d2aaef093233f6a517b13fe014))
- resolve tsdown copy paths and use cross-env in docs ([#1260](https://github.com/vuepress/ecosystem/issues/1260)) ([1026f37](https://github.com/vuepress/ecosystem/commit/1026f375788293f58edab1c52b1ea6a4ef3ef975))

### Continuous Integration

- cancel superseded runs and shrink the PR matrix ([#1243](https://github.com/vuepress/ecosystem/issues/1243)) ([22ffa1e](https://github.com/vuepress/ecosystem/commit/22ffa1e134493709204d2eba1edc2615caf2f5f1))
- keep every main commit green ([#1270](https://github.com/vuepress/ecosystem/issues/1270)) ([d22f526](https://github.com/vuepress/ecosystem/commit/d22f5268db97bc64837b817ea0d6ed7525020e78))
- let the docs build use the default heap ([#1221](https://github.com/vuepress/ecosystem/issues/1221)) ([122ebec](https://github.com/vuepress/ecosystem/commit/122ebecd43c45fe6c4ff938697da71d42857b119))
- schedule renovate updates on Saturday mornings ([#1244](https://github.com/vuepress/ecosystem/issues/1244)) ([352e8b6](https://github.com/vuepress/ecosystem/commit/352e8b600a8770908294d6467be753da581b87e5))

## [2.0.0-rc.142](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.141...v2.0.0-rc.142) (2026-11-26)

### ✨ Features

- add theme-helper for shared theme features ([#1145](https://github.com/vuepress/ecosystem/issues/1145)) ([75f0a3c](https://github.com/vuepress/ecosystem/commit/75f0a3c5f5e937c130b4fb4287ebf7dcd20722f1))
- resolve navbar and sidebar item text and icon ([#1152](https://github.com/vuepress/ecosystem/issues/1152)) ([248b76d](https://github.com/vuepress/ecosystem/commit/248b76d3f8c14a63b2c1d2bd40747bca8fd58d58))

### 🐛 Bug Fixes

- **plugin-active-header-links:** keep the viewport when the hash updates ([#1150](https://github.com/vuepress/ecosystem/issues/1150)) ([165e200](https://github.com/vuepress/ecosystem/commit/165e20056a9458431bf8831b0e46e0a0029e383e))
- **plugin-back-to-top:** guard scroll progress against an unmeasurable body ([#1157](https://github.com/vuepress/ecosystem/issues/1157)) ([54e94df](https://github.com/vuepress/ecosystem/commit/54e94df7819e1e95b8441f0038b85558742fd566))
- restore theme factory export names ([#1147](https://github.com/vuepress/ecosystem/issues/1147)) ([d676816](https://github.com/vuepress/ecosystem/commit/d676816e1c019cc3930e568b310645d42044eadf))
- **theme-default:** restore classic home frontmatter compatibility ([#1148](https://github.com/vuepress/ecosystem/issues/1148)) ([42c9367](https://github.com/vuepress/ecosystem/commit/42c93672f221928023bad39bfec9eb15443987be))
- **theme-default:** restore the classic green brand color ([#1149](https://github.com/vuepress/ecosystem/issues/1149)) ([1e0a673](https://github.com/vuepress/ecosystem/commit/1e0a6734e5da93d224c71d64a784fe1b6de9288d))

### Miscellaneous Chores

- **deps:** update dependency @iconify-json/lucide to v1.2.159 ([#1156](https://github.com/vuepress/ecosystem/issues/1156)) ([abdc2f8](https://github.com/vuepress/ecosystem/commit/abdc2f86496e11957dd99176f6aa9b4631eb4220))
- **deps:** update oxc ([#1154](https://github.com/vuepress/ecosystem/issues/1154)) ([9212c8b](https://github.com/vuepress/ecosystem/commit/9212c8ba669622578fd08c522c95a049c21f9e65))
- **deps:** update pnpm to v12.23.0 ([#1151](https://github.com/vuepress/ecosystem/issues/1151)) ([1ae8a75](https://github.com/vuepress/ecosystem/commit/1ae8a75ace2820e7c5e0f3cac05f94854561d4dd))

### Build System

- **deps:** bump vuepress to 2.0.0-rc.33 and non-major dependencies ([#1155](https://github.com/vuepress/ecosystem/issues/1155)) ([56acc9b](https://github.com/vuepress/ecosystem/commit/56acc9b9764ca29d0eb6e185756f9304a72002ed))

## [2.0.0-rc.141](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.140...v2.0.0-rc.141) (2026-11-23)

### ✨ Features

- add the new default theme and rename the former one to classic ([#1134](https://github.com/vuepress/ecosystem/issues/1134)) ([0284277](https://github.com/vuepress/ecosystem/commit/028427790f5d7085224f6f365d0890809217cfa7))
- **plugin-markdown-ext:** add raw container ([#1138](https://github.com/vuepress/ecosystem/issues/1138)) ([c7c4b1a](https://github.com/vuepress/ecosystem/commit/c7c4b1a58cc7bdced8b82e85750fda717a9a21d5))
- **plugin-markdown-raw:** add raw plugin ([#1140](https://github.com/vuepress/ecosystem/issues/1140)) ([c724f35](https://github.com/vuepress/ecosystem/commit/c724f3539940964b1080f98e4b092d2a7f585f8a)), references [#1139](https://github.com/vuepress/ecosystem/issues/1139)

### Miscellaneous Chores

- **deps:** update dependency @iconify-json/lucide to v1.2.158 ([#1143](https://github.com/vuepress/ecosystem/issues/1143)) ([392bad9](https://github.com/vuepress/ecosystem/commit/392bad9395ec3e84dde60d3ee9b5ebf424d82184))
- **deps:** update dependency oxlint-tsgolint to v7.0.2008 ([#1141](https://github.com/vuepress/ecosystem/issues/1141)) ([c45f4d3](https://github.com/vuepress/ecosystem/commit/c45f4d3b0dcac117de8872e3898aaadae194f558))
- **plugin-markdown-ext:** revert raw container ([#1139](https://github.com/vuepress/ecosystem/issues/1139)) ([959a706](https://github.com/vuepress/ecosystem/commit/959a7069d78ee79da49bf7cf5728331b54f51325))

## [2.0.0-rc.140](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.139...v2.0.0-rc.140) (2026-11-22)

### ✨ Features

- **plugin-markdown-hint:** add no-title support ([#1136](https://github.com/vuepress/ecosystem/issues/1136)) ([0974f43](https://github.com/vuepress/ecosystem/commit/0974f43b61777fceaa5248901139d034d0b8c2cf))
- **plugin-share:** add share plugin ([#1132](https://github.com/vuepress/ecosystem/issues/1132)) ([fece6a8](https://github.com/vuepress/ecosystem/commit/fece6a8549c7a3571cbfd9595874e7738fe392dc))
- **plugin-share:** rename Twitter service to X ([#1135](https://github.com/vuepress/ecosystem/issues/1135)) ([0011843](https://github.com/vuepress/ecosystem/commit/00118431e950a0c05d649bdc3f5803ea6b85bc10))

### 🐛 Bug Fixes

- **deps:** update dependency @videojs/html to v10.6.0 ([#1137](https://github.com/vuepress/ecosystem/issues/1137)) ([4a4d8c3](https://github.com/vuepress/ecosystem/commit/4a4d8c31a1c0312f6ada65eaa195e9af4acc2b90))
- **test-utils:** fix published paths and declarations ([#1130](https://github.com/vuepress/ecosystem/issues/1130)) ([db0b3f2](https://github.com/vuepress/ecosystem/commit/db0b3f2c32d165345e292046eb78cb225b5dd255))
- **test-utils:** stop bundling vitest ([#1133](https://github.com/vuepress/ecosystem/issues/1133)) ([28304c7](https://github.com/vuepress/ecosystem/commit/28304c78b6359d11e50bb45eaf5349927def6198))

### Miscellaneous Chores

- **deps:** group oxc dependency updates ([#1127](https://github.com/vuepress/ecosystem/issues/1127)) ([f06eef7](https://github.com/vuepress/ecosystem/commit/f06eef7b0f6406cdc01794586a42370c8eeeb327))
- **deps:** update dependency sass-loader to v17.1.1 ([#1131](https://github.com/vuepress/ecosystem/issues/1131)) ([599823d](https://github.com/vuepress/ecosystem/commit/599823dcda7175431035c11d029cb21ed1ba2027))
- **deps:** update dependency stylelint to v18.1.0 ([#1128](https://github.com/vuepress/ecosystem/issues/1128)) ([a2c07f0](https://github.com/vuepress/ecosystem/commit/a2c07f0aea42c486ce456e12af54481f3b341a24))

## [2.0.0-rc.139](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.138...v2.0.0-rc.139) (2026-11-21)

### ✨ Features

- **plugin-markdown-stylize:** add window container ([#1121](https://github.com/vuepress/ecosystem/issues/1121)) ([47d89e2](https://github.com/vuepress/ecosystem/commit/47d89e250a3823532b52b37e0fc2b2ef877c8208))

### 🐛 Bug Fixes

- **deps:** update dependency @videojs/html to v10.4.0 ([#1080](https://github.com/vuepress/ecosystem/issues/1080)) ([c682324](https://github.com/vuepress/ecosystem/commit/c682324332bcc093b5716fa3592d41051c0e4512))
- **deps:** update dependency @videojs/html to v10.5.0 ([#1117](https://github.com/vuepress/ecosystem/issues/1117)) ([95753c1](https://github.com/vuepress/ecosystem/commit/95753c143f9ccf52b237701344b88ed4076f7622))
- **helper:** support string locale data in getFullLocaleConfig ([#1105](https://github.com/vuepress/ecosystem/issues/1105)) ([7df5acc](https://github.com/vuepress/ecosystem/commit/7df5accbec6d32f59b33ffc4e0594e6afcd0aeac))
- **plugin-markdown-math:** bump mathjax slim ([#1123](https://github.com/vuepress/ecosystem/issues/1123)) ([e7a7323](https://github.com/vuepress/ecosystem/commit/e7a732389868c635e08d49852ee85b8ccb9caeda))
- **theme-default:** make sidebar disclosures keyboard accessible ([#1116](https://github.com/vuepress/ecosystem/issues/1116)) ([b5f9204](https://github.com/vuepress/ecosystem/commit/b5f920499f9095386f8c3c175827f60f0000e824)), references [#1106](https://github.com/vuepress/ecosystem/issues/1106)

### Documentation

- **plugin-markdown-math:** document preload option ([#1124](https://github.com/vuepress/ecosystem/issues/1124)) ([acbac5a](https://github.com/vuepress/ecosystem/commit/acbac5ad2b52868f4c27e3757549c4f8d3369935))

### Miscellaneous Chores

- **deps:** pin vulnerable transitive deps ([#1104](https://github.com/vuepress/ecosystem/issues/1104)) ([03bbff7](https://github.com/vuepress/ecosystem/commit/03bbff7446c1cb98877cad7bed13bba3a918358e))
- **deps:** update dependency @iconify-json/lucide to v1.2.154 ([#870](https://github.com/vuepress/ecosystem/issues/870)) ([b63dcf4](https://github.com/vuepress/ecosystem/commit/b63dcf4a536ae75a5a10f56d439954a4aa6662b6))
- **deps:** update dependency @iconify-json/lucide to v1.2.155 ([#1112](https://github.com/vuepress/ecosystem/issues/1112)) ([c404223](https://github.com/vuepress/ecosystem/commit/c404223373e50e8a08dec5a439d0a44fac0fb5fd))
- **deps:** update dependency @iconify-json/lucide to v1.2.156 ([#1118](https://github.com/vuepress/ecosystem/issues/1118)) ([b71c095](https://github.com/vuepress/ecosystem/commit/b71c095f5eff833336670e7234f3ba5d731113fa))
- **deps:** update dependency @iconify-json/lucide to v1.2.157 ([#1122](https://github.com/vuepress/ecosystem/issues/1122)) ([f8e3c36](https://github.com/vuepress/ecosystem/commit/f8e3c36d7fbd6e94f77b231dcd1b54486dc7e41f))
- **deps:** update dependency @playwright/test to v1.65.1 ([#1083](https://github.com/vuepress/ecosystem/issues/1083)) ([bce6780](https://github.com/vuepress/ecosystem/commit/bce67806b1a031c52bcf72a76ceec6757d3d0c20))
- **deps:** update dependency @vitejs/plugin-vue to v6.0.11 ([#1103](https://github.com/vuepress/ecosystem/issues/1103)) ([c7185fc](https://github.com/vuepress/ecosystem/commit/c7185fc4ba40be1c91298c7e66a524e2e29a7784))
- **deps:** update dependency @vue/test-utils to v2.6.0 ([#1113](https://github.com/vuepress/ecosystem/issues/1113)) ([b2d8de9](https://github.com/vuepress/ecosystem/commit/b2d8de97a063bbded743a3d894599c19946913b8))
- **deps:** update dependency algoliasearch to v5.65.0 ([#1068](https://github.com/vuepress/ecosystem/issues/1068)) ([b76874d](https://github.com/vuepress/ecosystem/commit/b76874df57ca4ddc3b066797e147a9fbe0361e3a))
- **deps:** update dependency oxfmt to ^0.79.0 ([#1093](https://github.com/vuepress/ecosystem/issues/1093)) ([f66ab8d](https://github.com/vuepress/ecosystem/commit/f66ab8dfba0f1b9bce06ba52ac18bb3c3872342a))
- **deps:** update dependency oxlint to v1.94.0 ([#1094](https://github.com/vuepress/ecosystem/issues/1094)) ([27f8c06](https://github.com/vuepress/ecosystem/commit/27f8c06409725466b3507b96c4726e71fc365c95))
- **deps:** update dependency oxlint-tsgolint to v7.0.2007 ([#1032](https://github.com/vuepress/ecosystem/issues/1032)) ([68d40d9](https://github.com/vuepress/ecosystem/commit/68d40d9583575c8fbe782c5c6f8a24de2939311a))
- **deps:** update dependency postcss-html to v2.0.1 ([#1114](https://github.com/vuepress/ecosystem/issues/1114)) ([8667d75](https://github.com/vuepress/ecosystem/commit/8667d75af2e6c35e3c73c718b23c09ce5b617398))
- **deps:** update dependency webpack to v5.113.0 ([#1125](https://github.com/vuepress/ecosystem/issues/1125)) ([6265ec2](https://github.com/vuepress/ecosystem/commit/6265ec22a3d33f299d7c561656f4953dbbafc73f))
- **deps:** update lerna-lite monorepo to v5.9.0 ([#1115](https://github.com/vuepress/ecosystem/issues/1115)) ([3c71f7f](https://github.com/vuepress/ecosystem/commit/3c71f7fd8d831c13a425972eaf05683e6f8241d0))
- **deps:** update lockfile ([#766](https://github.com/vuepress/ecosystem/issues/766)) ([3f0d679](https://github.com/vuepress/ecosystem/commit/3f0d67948f2195c1f4b82615a1cf58379f25f285))
- **deps:** update pnpm to v12.21.0 ([#1066](https://github.com/vuepress/ecosystem/issues/1066)) ([2ab043c](https://github.com/vuepress/ecosystem/commit/2ab043c6a024324f85ff746400f92b1eb1c2c62c))
- **deps:** update vitest monorepo to v5.1.1 ([#1119](https://github.com/vuepress/ecosystem/issues/1119)) ([44b7646](https://github.com/vuepress/ecosystem/commit/44b76461f34d2b2cc9c2b2325979e4be9ea58fd2))

### Code Refactoring

- **helper:** simplify locale data types ([#1126](https://github.com/vuepress/ecosystem/issues/1126)) ([e9204c0](https://github.com/vuepress/ecosystem/commit/e9204c04f8ef3509b41ba0d929ba29b677c9ed96))

### Build System

- bump deps ([#1120](https://github.com/vuepress/ecosystem/issues/1120)) ([4ec9a70](https://github.com/vuepress/ecosystem/commit/4ec9a7011bec2a534af16a94052700245dae856c))

## [2.0.0-rc.138](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.137...v2.0.0-rc.138) (2026-11-13)

### ⚠ BREAKING CHANGES

- rename search index fields to full names ([#938](https://github.com/vuepress/ecosystem/issues/938))

### ✨ Features

- add flexsearch plugin ([#934](https://github.com/vuepress/ecosystem/issues/934)) ([aee5b03](https://github.com/vuepress/ecosystem/commit/aee5b0334278ea1f21c5b0c0418f594524604eea))
- add test-utils package ([#941](https://github.com/vuepress/ecosystem/issues/941)) ([7f1e718](https://github.com/vuepress/ecosystem/commit/7f1e718a87e09f85c2e2e0712217067a2ed70a13))
- **plugin-auto-frontmatter:** stable permalink ([#998](https://github.com/vuepress/ecosystem/issues/998)) ([a54ecc1](https://github.com/vuepress/ecosystem/commit/a54ecc1803228b895df076fadb27f686a672451f))
- **plugin-notice:** add pop out and close animations ([#999](https://github.com/vuepress/ecosystem/issues/999)) ([90192f5](https://github.com/vuepress/ecosystem/commit/90192f56230d2ad8370b418f255bae765a55234c))
- **plugin-search:** use new api and improve perf ([#1001](https://github.com/vuepress/ecosystem/issues/1001)) ([00dfffe](https://github.com/vuepress/ecosystem/commit/00dfffead4954482439b10c6fcfe3c025f7b20b4))
- **plugin-shiki:** theme-derived code colors ([#931](https://github.com/vuepress/ecosystem/issues/931)) ([6c50e41](https://github.com/vuepress/ecosystem/commit/6c50e4124e1b53760ae6104bd621702603de9b19))
- support anchor checking in markdown links ([#927](https://github.com/vuepress/ecosystem/issues/927)) ([480466a](https://github.com/vuepress/ecosystem/commit/480466afe622877268ba399b2cc6024db9dc29b2))
- support rspack bundler and upgrade dependencies ([#1100](https://github.com/vuepress/ecosystem/issues/1100)) ([73269fc](https://github.com/vuepress/ecosystem/commit/73269fc84d3373a21298215eb59958bcaf9f3d80))

### 🐛 Bug Fixes

- **deps:** update dependency @videojs/html to v10.2.0 ([#1011](https://github.com/vuepress/ecosystem/issues/1011)) ([d817186](https://github.com/vuepress/ecosystem/commit/d8171869517ece58147450c29e8112fa387003da))
- **deps:** update dependency sitemap to v10 ([#1050](https://github.com/vuepress/ecosystem/issues/1050)) ([2bf75bd](https://github.com/vuepress/ecosystem/commit/2bf75bdb1fd5ec04e0b51178cd518f3ddc4f3c98))
- **e2e:** make cross-page hash link base-agnostic ([#1102](https://github.com/vuepress/ecosystem/issues/1102)) ([8bea549](https://github.com/vuepress/ecosystem/commit/8bea5494c7d5da0633f616ac442fffeff0ed1194))
- make dev search worker work with webpack bundler ([#996](https://github.com/vuepress/ecosystem/issues/996)) ([3aa7e8c](https://github.com/vuepress/ecosystem/commit/3aa7e8ce413ad7fcb9af0c827c0f46abfdbfd41b))
- **plugin-copy-code:** make copy button work with custom selectors and add unit tests ([#957](https://github.com/vuepress/ecosystem/issues/957)) ([6926b31](https://github.com/vuepress/ecosystem/commit/6926b313bcbeb9df0b0ebe6bc689eaaabcd75e1b))
- **plugin-icon:** tighten the icon asset type and add unit tests ([#959](https://github.com/vuepress/ecosystem/issues/959)) ([769ead4](https://github.com/vuepress/ecosystem/commit/769ead44424b48ef94129bc580142fccd2ebc508))
- **plugin-markdown-file-tree:** follow code block colors ([#929](https://github.com/vuepress/ecosystem/issues/929)) ([459b40f](https://github.com/vuepress/ecosystem/commit/459b40fc3f633ef8a82d4004cf7b5f2c265d251f))
- **plugin-media:** do not resolve the optional artplayer peer when it is absent ([#1003](https://github.com/vuepress/ecosystem/issues/1003)) ([d5e09ff](https://github.com/vuepress/ecosystem/commit/d5e09ffe943e0cf1eef4e8222da6b77b7f2b6eb6))
- **plugin-orama:** guard dev hot reload and drop stale documents ([#937](https://github.com/vuepress/ecosystem/issues/937)) ([d123bda](https://github.com/vuepress/ecosystem/commit/d123bdadd540441b2ca2153fff39cc8154d60d8b))
- **plugin-photo-swipe:** show error placeholder for broken images and add unit tests ([#964](https://github.com/vuepress/ecosystem/issues/964)) ([0ca962d](https://github.com/vuepress/ecosystem/commit/0ca962db2bb9ac6747b2c97b85e836abd7ec1bce))
- **plugin-redirect:** fix auto locale in dev server ([#1000](https://github.com/vuepress/ecosystem/issues/1000)) ([b21c998](https://github.com/vuepress/ecosystem/commit/b21c998ab408a12aa032b4fe73d90d4837c10a43))
- **plugin-slimsearch:** guard dev hot reload and drop stale documents ([#936](https://github.com/vuepress/ecosystem/issues/936)) ([5bdc6c1](https://github.com/vuepress/ecosystem/commit/5bdc6c1b4b032ede051928942b522cb85a89d664))
- **shiki-twoslash:** fix classname ([9353669](https://github.com/vuepress/ecosystem/commit/9353669323424fa8a5d732ec7d728ddbe5741d94))
- **theme-default:** restore scroll behavior after page transition ([0b0afb1](https://github.com/vuepress/ecosystem/commit/0b0afb14c761db66bcc3240bddf946d5ea164861))

### Documentation

- add test-utils to navbar and fix sidebar link ([#1053](https://github.com/vuepress/ecosystem/issues/1053)) ([7de5168](https://github.com/vuepress/ecosystem/commit/7de51680e15d278141a6b8231ad93fc3e97b3180))

### Miscellaneous Chores

- **deps:** update dependency chokidar to v6 ([#1051](https://github.com/vuepress/ecosystem/issues/1051)) ([e469dd1](https://github.com/vuepress/ecosystem/commit/e469dd1be935f1b417b1c6b50e31f93206cf5411))
- **deps:** update dependency cssnano to v9.1.0 ([#932](https://github.com/vuepress/ecosystem/issues/932)) ([ecbc0ed](https://github.com/vuepress/ecosystem/commit/ecbc0edc71a4b8a6bb1e65d36e78ef35724e7dda))
- **deps:** update dependency cssnano to v9.1.1 ([#939](https://github.com/vuepress/ecosystem/issues/939)) ([14467b3](https://github.com/vuepress/ecosystem/commit/14467b358f2b2a8f86c39d1817ab319e7fe720b7))
- **deps:** update dependency happy-dom to v21 ([#1052](https://github.com/vuepress/ecosystem/issues/1052)) ([ceb071d](https://github.com/vuepress/ecosystem/commit/ceb071dc97800b1f037dbc412bacda991276ac90))
- **deps:** update dependency happy-dom to v21.0.4 ([#1028](https://github.com/vuepress/ecosystem/issues/1028)) ([edd3b82](https://github.com/vuepress/ecosystem/commit/edd3b826079d8907cd55687b5d52a3e3437adb37))
- **deps:** update dependency js-yaml to v5.4.3 ([#1020](https://github.com/vuepress/ecosystem/issues/1020)) ([803c8e9](https://github.com/vuepress/ecosystem/commit/803c8e986e7ef51cd1f499622102dc6c02177c79))
- **deps:** update dependency katex to v0.18.10 ([#1004](https://github.com/vuepress/ecosystem/issues/1004)) ([003b0a1](https://github.com/vuepress/ecosystem/commit/003b0a1247531cefb419e77b44a3966c031c347a))
- **deps:** update dependency nanoid to v6.0.2 ([#1021](https://github.com/vuepress/ecosystem/issues/1021)) ([2676e3f](https://github.com/vuepress/ecosystem/commit/2676e3fd7b639afe3910c82de639798a3d2a739a))
- **deps:** update dependency oxlint to v1.87.0 ([#743](https://github.com/vuepress/ecosystem/issues/743)) ([aa7db94](https://github.com/vuepress/ecosystem/commit/aa7db94c75fed95778ff645571ca6be4a0b6ab19))
- **deps:** update pnpm to v12.15.0 ([#1023](https://github.com/vuepress/ecosystem/issues/1023)) ([3c84f28](https://github.com/vuepress/ecosystem/commit/3c84f286fd6060ffab35f721e73fd354a9d680de))
- **deps:** update pnpm to v12.9.1 ([#1014](https://github.com/vuepress/ecosystem/issues/1014)) ([8a436fd](https://github.com/vuepress/ecosystem/commit/8a436fd1131a2d5f12874d9585cfbae6194e7f17))

### Code Refactoring

- **plugin-markdown-file-tree:** decouple file icons ([#930](https://github.com/vuepress/ecosystem/issues/930)) ([b897aa7](https://github.com/vuepress/ecosystem/commit/b897aa7d5faa50cc5fa134b3bf19211520ff40d6))
- rename search index fields to full names ([#938](https://github.com/vuepress/ecosystem/issues/938)) ([3ee16c5](https://github.com/vuepress/ecosystem/commit/3ee16c54e488267c869259eda02d9e0b0da503c1))

### Tests

- **create-vuepress:** add unit tests ([#990](https://github.com/vuepress/ecosystem/issues/990)) ([1f700b8](https://github.com/vuepress/ecosystem/commit/1f700b8892b333a21ff81b6cdd12b7a874e57680))
- **helper:** add unit tests ([#991](https://github.com/vuepress/ecosystem/issues/991)) ([6a89a87](https://github.com/vuepress/ecosystem/commit/6a89a87a91830a27f59e991a0880f15eaa93407a))
- **highlighter-helper:** add unit tests ([#992](https://github.com/vuepress/ecosystem/issues/992)) ([5fccdb3](https://github.com/vuepress/ecosystem/commit/5fccdb3a1c0ed01f64983394991bc8d7073b925c))
- **plugin-active-header-links:** add unit tests ([#948](https://github.com/vuepress/ecosystem/issues/948)) ([8bf7e8c](https://github.com/vuepress/ecosystem/commit/8bf7e8ce955dfdd7719c70c9a520094f737e85f8))
- **plugin-auto-frontmatter:** add unit tests ([#985](https://github.com/vuepress/ecosystem/issues/985)) ([bd1ed41](https://github.com/vuepress/ecosystem/commit/bd1ed417c6a21c1845347f8dcf1109d48ced5574))
- **plugin-back-to-top:** add unit tests ([#955](https://github.com/vuepress/ecosystem/issues/955)) ([f7eaa50](https://github.com/vuepress/ecosystem/commit/f7eaa502939fe70d6bc592c060fec693276595bf))
- **plugin-baidu-analytics:** add unit tests ([#942](https://github.com/vuepress/ecosystem/issues/942)) ([3b9ce40](https://github.com/vuepress/ecosystem/commit/3b9ce402ab931e7afaf5be1d2fd7c145c8a64cfb))
- **plugin-blog:** add unit tests ([#946](https://github.com/vuepress/ecosystem/issues/946)) ([5c26971](https://github.com/vuepress/ecosystem/commit/5c269714c1173b80c885361088c572d7d44f5490))
- **plugin-cache:** add unit tests ([#986](https://github.com/vuepress/ecosystem/issues/986)) ([19369ec](https://github.com/vuepress/ecosystem/commit/19369ecd97689f18e63914e162861a3fbcac61e6))
- **plugin-catalog:** add unit tests ([#956](https://github.com/vuepress/ecosystem/issues/956)) ([410d0cf](https://github.com/vuepress/ecosystem/commit/410d0cf2edd0aaab9fa717df1bb290177da9493f))
- **plugin-clarity-analytics:** add unit tests ([#943](https://github.com/vuepress/ecosystem/issues/943)) ([44d93cb](https://github.com/vuepress/ecosystem/commit/44d93cb97a8ad99d97424091cfb8b680bfe9d492))
- **plugin-comment:** add unit tests ([#947](https://github.com/vuepress/ecosystem/issues/947)) ([cef9e94](https://github.com/vuepress/ecosystem/commit/cef9e945bfa5d49d7164db675b3915ec9a2a8f90))
- **plugin-copyright:** add unit tests ([#958](https://github.com/vuepress/ecosystem/issues/958)) ([ac51101](https://github.com/vuepress/ecosystem/commit/ac5110170abe0df88faca9f3e4eee3d3f543c3c0))
- **plugin-docsearch:** add unit tests ([#978](https://github.com/vuepress/ecosystem/issues/978)) ([2c350cf](https://github.com/vuepress/ecosystem/commit/2c350cf637aca0594356d3b4f8175defafd47ea5))
- **plugin-flexsearch:** add unit tests ([#979](https://github.com/vuepress/ecosystem/issues/979)) ([1ee4e52](https://github.com/vuepress/ecosystem/commit/1ee4e52522a9677aca43db97b8193ac858d6eafd))
- **plugin-git:** add unit tests ([#949](https://github.com/vuepress/ecosystem/issues/949)) ([89be75e](https://github.com/vuepress/ecosystem/commit/89be75e6493bd5632d11bde74e9f7791633718cb))
- **plugin-google-analytics:** add unit tests ([#944](https://github.com/vuepress/ecosystem/issues/944)) ([b17176a](https://github.com/vuepress/ecosystem/commit/b17176a018fbace6705423d4ee4623fe072a27d6))
- **plugin-google-tag-manager:** add unit tests ([#987](https://github.com/vuepress/ecosystem/issues/987)) ([d580156](https://github.com/vuepress/ecosystem/commit/d580156a98bf65eeefb7c04034cdbf66c3795938))
- **plugin-markdown-chart:** add unit tests ([#966](https://github.com/vuepress/ecosystem/issues/966)) ([b21f562](https://github.com/vuepress/ecosystem/commit/b21f562e481e8c8dca8fabe12eab2470e51fc2dc))
- **plugin-markdown-container:** add unit tests ([#967](https://github.com/vuepress/ecosystem/issues/967)) ([b7c4ba2](https://github.com/vuepress/ecosystem/commit/b7c4ba2b9d26ea86cd59577cbc7cf816a173d00f))
- **plugin-markdown-file-tree:** add unit tests ([#968](https://github.com/vuepress/ecosystem/issues/968)) ([b58cab4](https://github.com/vuepress/ecosystem/commit/b58cab45e71c290bbc159e02abe528de62ae0a3a))
- **plugin-markdown-hint:** add unit tests ([#969](https://github.com/vuepress/ecosystem/issues/969)) ([7993be6](https://github.com/vuepress/ecosystem/commit/7993be67f743795027bb3f7101b1f36fc19f7622))
- **plugin-markdown-image:** add unit tests ([#970](https://github.com/vuepress/ecosystem/issues/970)) ([a3f8bf0](https://github.com/vuepress/ecosystem/commit/a3f8bf052bb523aa8c3efdd2d4ec754a4bb3e407))
- **plugin-markdown-include:** add unit tests ([#971](https://github.com/vuepress/ecosystem/issues/971)) ([c86da6e](https://github.com/vuepress/ecosystem/commit/c86da6ec1e4e8fd6ad9c2752156fc807260b2288))
- **plugin-markdown-math:** add unit tests ([#972](https://github.com/vuepress/ecosystem/issues/972)) ([e5d32b5](https://github.com/vuepress/ecosystem/commit/e5d32b5f6d0c068997d2742df3835e76c6a5b3be))
- **plugin-markdown-preview:** add unit tests ([#973](https://github.com/vuepress/ecosystem/issues/973)) ([545bf74](https://github.com/vuepress/ecosystem/commit/545bf74b18147c14b351623f1dfea48ab9302e03))
- **plugin-markdown-tab:** add unit tests ([#974](https://github.com/vuepress/ecosystem/issues/974)) ([ba8e4fc](https://github.com/vuepress/ecosystem/commit/ba8e4fc104fa21fc87f7083218de709fa8371eff))
- **plugin-media:** add unit tests ([#960](https://github.com/vuepress/ecosystem/issues/960)) ([dbd1d1c](https://github.com/vuepress/ecosystem/commit/dbd1d1c2136403a619da1113831a532d8617ff21))
- **plugin-medium-zoom:** add unit tests ([#961](https://github.com/vuepress/ecosystem/issues/961)) ([29814fc](https://github.com/vuepress/ecosystem/commit/29814fc1d737de4b6174141474c4be1c0eef7f87))
- **plugin-meilisearch:** add unit tests ([#980](https://github.com/vuepress/ecosystem/issues/980)) ([f8604e3](https://github.com/vuepress/ecosystem/commit/f8604e3f3391fb787aadf057d040aea03af1425f))
- **plugin-notice:** add unit tests ([#962](https://github.com/vuepress/ecosystem/issues/962)) ([4823c50](https://github.com/vuepress/ecosystem/commit/4823c501ed3f18eeb2c44454568f8f360977b1a5))
- **plugin-nprogress:** add unit tests ([#963](https://github.com/vuepress/ecosystem/issues/963)) ([600ea0a](https://github.com/vuepress/ecosystem/commit/600ea0a01f3090ddbf870ad5f4cd4b3efe8eacdc))
- **plugin-orama:** add unit tests ([#981](https://github.com/vuepress/ecosystem/issues/981)) ([35e00ad](https://github.com/vuepress/ecosystem/commit/35e00adccbf28e5349cfcb98bbcc8ac09a0547e7))
- **plugin-pwa:** add unit tests ([#976](https://github.com/vuepress/ecosystem/issues/976)) ([ec22691](https://github.com/vuepress/ecosystem/commit/ec2269104854db74804c96bc0bdb792874daf86f))
- **plugin-reading-time:** add unit tests ([#950](https://github.com/vuepress/ecosystem/issues/950)) ([59f2f4e](https://github.com/vuepress/ecosystem/commit/59f2f4e9912ead685b6d1de30908da9c932e2d95))
- **plugin-redirect:** add unit tests ([#988](https://github.com/vuepress/ecosystem/issues/988)) ([a542e18](https://github.com/vuepress/ecosystem/commit/a542e189cd8679b9797edba235af7c63ebdf6e76))
- **plugin-remove-pwa:** add unit tests ([#977](https://github.com/vuepress/ecosystem/issues/977)) ([e2ad458](https://github.com/vuepress/ecosystem/commit/e2ad4581afe76d64b619c69ed7dc1e72b75754e4))
- **plugin-revealjs:** add unit tests ([#975](https://github.com/vuepress/ecosystem/issues/975)) ([8418c0c](https://github.com/vuepress/ecosystem/commit/8418c0c3e51f3480eb95f299051142f37b4b0bed))
- **plugin-rtl:** add unit tests ([#951](https://github.com/vuepress/ecosystem/issues/951)) ([fb8d2e8](https://github.com/vuepress/ecosystem/commit/fb8d2e8f26cd0677ac3a8609a9dfd44e5303490b))
- **plugin-sass-palette:** add unit tests ([#952](https://github.com/vuepress/ecosystem/issues/952)) ([4a184d0](https://github.com/vuepress/ecosystem/commit/4a184d0d787c36b81fe6a650fcb2e8faadeb09d1))
- **plugin-search:** add unit tests ([#982](https://github.com/vuepress/ecosystem/issues/982)) ([b641e64](https://github.com/vuepress/ecosystem/commit/b641e6480a5c8b39db64daadce7d6294c52ba7b0))
- **plugin-sitemap:** add unit tests ([#984](https://github.com/vuepress/ecosystem/issues/984)) ([f3dfcd0](https://github.com/vuepress/ecosystem/commit/f3dfcd0d7da6809ddaee54663a810f6f628fc0d5))
- **plugin-slimsearch:** add unit tests ([#983](https://github.com/vuepress/ecosystem/issues/983)) ([ed51acc](https://github.com/vuepress/ecosystem/commit/ed51acc5b8af72953693c4e9ac313caed3ea6c94))
- **plugin-theme-data:** add unit tests ([#953](https://github.com/vuepress/ecosystem/issues/953)) ([97396c3](https://github.com/vuepress/ecosystem/commit/97396c320a34ada31962df435acc0690c44e449d))
- **plugin-toc:** add unit tests ([#954](https://github.com/vuepress/ecosystem/issues/954)) ([70d4a99](https://github.com/vuepress/ecosystem/commit/70d4a995176d3173d3bb4e808eee1513e27dfaf4))
- **plugin-umami-analytics:** add unit tests ([#945](https://github.com/vuepress/ecosystem/issues/945)) ([5bbe2f7](https://github.com/vuepress/ecosystem/commit/5bbe2f7e8b370105da2ebfa0a75a76567eaf576c))
- **plugin-watermark:** add unit tests ([#965](https://github.com/vuepress/ecosystem/issues/965)) ([4e3733e](https://github.com/vuepress/ecosystem/commit/4e3733e2af88401a5d4e65d0c4727df96741a76a))
- **search-helper:** add unit tests ([#993](https://github.com/vuepress/ecosystem/issues/993)) ([282bf47](https://github.com/vuepress/ecosystem/commit/282bf47cc866b68a61e0da969929839e68ffc71e))
- **shiki-twoslash:** add unit tests ([#994](https://github.com/vuepress/ecosystem/issues/994)) ([8d54238](https://github.com/vuepress/ecosystem/commit/8d542380c96a4cd8bb89d602176bd82e4ff037de))
- **theme-default:** add unit tests ([#989](https://github.com/vuepress/ecosystem/issues/989)) ([d991fec](https://github.com/vuepress/ecosystem/commit/d991fec4a39360d9584599001300d3c98642eb7e))

### Build System

- bump deps ([#1022](https://github.com/vuepress/ecosystem/issues/1022)) ([baa6590](https://github.com/vuepress/ecosystem/commit/baa659098060469900be48ea471583a002173f21))
- bump deps ([#1041](https://github.com/vuepress/ecosystem/issues/1041)) ([8a511ce](https://github.com/vuepress/ecosystem/commit/8a511ce43fed3e4945105267616c4a3a71491f5f))
- bump deps ([#997](https://github.com/vuepress/ecosystem/issues/997)) ([ea624fd](https://github.com/vuepress/ecosystem/commit/ea624fd42d8890363d0f6f30001d5c24ad232137))
- bump non-major dependencies ([#1086](https://github.com/vuepress/ecosystem/issues/1086)) ([610d109](https://github.com/vuepress/ecosystem/commit/610d109648def86c7208ce8831b9f7f54b540d2b))
- bump peer dependency ranges ([#1091](https://github.com/vuepress/ecosystem/issues/1091)) ([a9b4827](https://github.com/vuepress/ecosystem/commit/a9b48273679f299524734be1552cff1d43bed1a6))
- **plugin-markdown-chart:** bump chart peer dependencies ([#1090](https://github.com/vuepress/ecosystem/issues/1090)) ([aac41b1](https://github.com/vuepress/ecosystem/commit/aac41b1c674ae0130bfd3fccb348eb73d960539a))
- update [@mdit](https://github.com/mdit) plugins to v2 ([#1088](https://github.com/vuepress/ecosystem/issues/1088)) ([182e431](https://github.com/vuepress/ecosystem/commit/182e431223dff93e61c8034c9f62470e324149db))
- update config and bump deps ([cb16411](https://github.com/vuepress/ecosystem/commit/cb1641182f3cefca632e77073571fa16a1743ca7))
- update markmap to v1 ([#1089](https://github.com/vuepress/ecosystem/issues/1089)) ([1210750](https://github.com/vuepress/ecosystem/commit/1210750b4f27512bad4db2636ec4988f7a5ff505))
- update ncu config ([0471fe3](https://github.com/vuepress/ecosystem/commit/0471fe3fb91ea0068be40e0a728397dcf9638589))

### Continuous Integration

- align release workflow with mdit-plugins and secure Node ([#1054](https://github.com/vuepress/ecosystem/issues/1054)) ([0bb90f4](https://github.com/vuepress/ecosystem/commit/0bb90f49fc67edf931070865051032d4520233f9))
- disable major @types/node updates with the official helper ([#1058](https://github.com/vuepress/ecosystem/issues/1058)) ([4dda6d8](https://github.com/vuepress/ecosystem/commit/4dda6d8250d78416220c7bd1e6651757408e2f09))
- scope Renovate automerge to patch/minor devDependencies ([#1063](https://github.com/vuepress/ecosystem/issues/1063)) ([1e7a48c](https://github.com/vuepress/ecosystem/commit/1e7a48c4ee95b94988321ecd28f673993332f6c4))
- use pnpm/setup require-lockfile ([#1064](https://github.com/vuepress/ecosystem/issues/1064)) ([ba5b172](https://github.com/vuepress/ecosystem/commit/ba5b172b5061c01111671ea7600f34dc4e133964))

# [2.0.0-rc.137](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.136...v2.0.0-rc.137) (2026-09-28)

### Bug Fixes

- **deps:** update videojs to v10.0.0-rc.3 ([#888](https://github.com/vuepress/ecosystem/issues/888)) ([5189a27](https://github.com/vuepress/ecosystem/commit/5189a2778c61427ecc10eb26cd7421516babcdf2))
- **deps:** update videojs to v10.0.0-rc.4 ([#917](https://github.com/vuepress/ecosystem/issues/917)) ([c056dff](https://github.com/vuepress/ecosystem/commit/c056dff493cb4a4a4ceb935b9c7f225be140492f))
- **plugin-markdown-hint:** correct hint title ([a2557cb](https://github.com/vuepress/ecosystem/commit/a2557cb8729be6a5a09d12327c28fc33e88d3328))

### Features

- complete locale data for every plugin ([#918](https://github.com/vuepress/ecosystem/issues/918)) ([d876f56](https://github.com/vuepress/ecosystem/commit/d876f560f81ec5abf687116f672b16f66cb9f787))
- **plugin-catalog:** pass app to frontmatter getter ([#920](https://github.com/vuepress/ecosystem/issues/920)) ([234acf7](https://github.com/vuepress/ecosystem/commit/234acf749ee5b70df2ab99348918e531e32ac04b))
- **plugin-markdown-field:** add id to field items ([#877](https://github.com/vuepress/ecosystem/issues/877)) ([cb6fab6](https://github.com/vuepress/ecosystem/commit/cb6fab6b0f922e2f00364700315214796d93e9b9))
- **plugin-markdown-field:** improve outlook ([06ddf9a](https://github.com/vuepress/ecosystem/commit/06ddf9a45d1ce69b934671b59e44560c65719356))
- **plugin-markdown-field:** rebuild with new grammar ([#891](https://github.com/vuepress/ecosystem/issues/891)) ([5cab165](https://github.com/vuepress/ecosystem/commit/5cab1651de366e71809bbafa77800ac996bb9a5b))

# [2.0.0-rc.136](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.135...v2.0.0-rc.136) (2026-09-25)

### Bug Fixes

- **plugin-icon:** resolve offline packages from the plugin ([#874](https://github.com/vuepress/ecosystem/issues/874)) ([34303cc](https://github.com/vuepress/ecosystem/commit/34303cc6eb1225022852e2f1d8b5daba9b5d891a))
- **plugin-media:** use dashjs v5 named exports ([d400ea1](https://github.com/vuepress/ecosystem/commit/d400ea15b37130dd513cd8f3a743adf557ce31a3))

### Features

- add search helper and an out-of-the-box Orama tokenizer ([#876](https://github.com/vuepress/ecosystem/issues/876)) ([993857b](https://github.com/vuepress/ecosystem/commit/993857bf1cca35b55a734ec03b233fe72a53f80f))
- **plugin-media:** add link syntax and reverse boolean props ([#873](https://github.com/vuepress/ecosystem/issues/873)) ([b094734](https://github.com/vuepress/ecosystem/commit/b09473423ea3797416b3c12e10ab043b5cc91dd7))

# [2.0.0-rc.135](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.134...v2.0.0-rc.135) (2026-09-24)

### Bug Fixes

- **plugin-slimsearch:** preserve inline whitespace in index ([#842](https://github.com/vuepress/ecosystem/issues/842)) ([22f548c](https://github.com/vuepress/ecosystem/commit/22f548cf42175c2374af5681ff3ca75dfadf98c3))
- **plugin-slimsearch:** preserve original case in search display ([3bafd11](https://github.com/vuepress/ecosystem/commit/3bafd11894c72939c2b37baab516f31530761b2c))

### Features

- add plugin-media ([#470](https://github.com/vuepress/ecosystem/issues/470)) ([69579f2](https://github.com/vuepress/ecosystem/commit/69579f233edc1d40f25cb837c6ae89cd6fac998c))
- **plugin-icon:** bundle fontawesome locally ([#866](https://github.com/vuepress/ecosystem/issues/866)) ([4c22285](https://github.com/vuepress/ecosystem/commit/4c22285be394c0a61e288306bf20c301e5a2d99f))
- **plugin-icon:** bundle the icons locally ([#868](https://github.com/vuepress/ecosystem/issues/868)) ([3cb2111](https://github.com/vuepress/ecosystem/commit/3cb21116825b0c01d7e6f781cd3c1b2ab4f38e0f))
- **plugin-markdown-chart:** support mermaid v12 ([#847](https://github.com/vuepress/ecosystem/issues/847)) ([81aaaa9](https://github.com/vuepress/ecosystem/commit/81aaaa9473762792300d45a47f98104bf78355af))
- **plugin-markdown-field:** add field container ([#839](https://github.com/vuepress/ecosystem/issues/839)) ([efa8a24](https://github.com/vuepress/ecosystem/commit/efa8a2412c3c8993966bbb7de382996f471a2312))
- **plugin-markdown-file-tree:** add code tree feature ([#603](https://github.com/vuepress/ecosystem/issues/603)) ([#849](https://github.com/vuepress/ecosystem/issues/849)) ([a811c7a](https://github.com/vuepress/ecosystem/commit/a811c7a54ede9e44d911ec2462235403f1aef8c9))
- **plugin-markdown-file-tree:** improve toggle icon ([3cfe466](https://github.com/vuepress/ecosystem/commit/3cfe4660e32af2d3a55e9ca477dd1ef2df3ea522))
- **plugin-markdown-stylize:** add steps container support ([#838](https://github.com/vuepress/ecosystem/issues/838)) ([2ee99bc](https://github.com/vuepress/ecosystem/commit/2ee99bc0f62833034a87b81eb5dbb782434a117e))
- **plugin-orama:** add Orama search plugin ([#841](https://github.com/vuepress/ecosystem/issues/841)) ([45ce2f4](https://github.com/vuepress/ecosystem/commit/45ce2f4a4e61122b4596468c7453871596f84dce))
- **plugin-slimsearch:** offset highlights and gzip index ([4c5b41a](https://github.com/vuepress/ecosystem/commit/4c5b41ab156bd79db429ae10b6224505a8c11490))

# [2.0.0-rc.134](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.133...v2.0.0-rc.134) (2026-09-07)

### Bug Fixes

- **deps:** update dependency katex to v0.18.1 ([#749](https://github.com/vuepress/ecosystem/issues/749)) ([7172d04](https://github.com/vuepress/ecosystem/commit/7172d0471ca8d55d588bf36d90ba00bb6561ac43))
- **deps:** update dependency magic-string to v1 ([#755](https://github.com/vuepress/ecosystem/issues/755)) ([0c2165c](https://github.com/vuepress/ecosystem/commit/0c2165c0e218cf5c3b00a1f670add3cf6e0e2e9a))
- **deps:** update dependency meilisearch to ^0.60.0 ([#750](https://github.com/vuepress/ecosystem/issues/750)) ([b2d092e](https://github.com/vuepress/ecosystem/commit/b2d092e2a8b1827d427a779feb68b6fe34cb10cd))
- **deps:** update dependency nanoid to v6 ([#756](https://github.com/vuepress/ecosystem/issues/756)) ([72489c5](https://github.com/vuepress/ecosystem/commit/72489c5303c6aa2ac30667c2fdd2f2cedafd03fe))
- **deps:** update dependency slimsearch to v3 ([#757](https://github.com/vuepress/ecosystem/issues/757)) ([c5c0839](https://github.com/vuepress/ecosystem/commit/c5c083962150f96e90973b8ca94db8c93ede4d09))

### Features

- bump to vp2rc31 ([#787](https://github.com/vuepress/ecosystem/issues/787)) ([306f94b](https://github.com/vuepress/ecosystem/commit/306f94b14c5666f537a582dfa4018c6d2ce2e320))
- **plugin-docsearch:** support docsearch v5 ([#777](https://github.com/vuepress/ecosystem/issues/777)) ([8eb13d0](https://github.com/vuepress/ecosystem/commit/8eb13d0709b722c3529216a40ca77508a7e68699))
- **plugin-revealjs:** add black-contrast, white-contrast and dracula themes ([#786](https://github.com/vuepress/ecosystem/issues/786)) ([91f3fd1](https://github.com/vuepress/ecosystem/commit/91f3fd1216912716af8c32127fe81212c9e90c8b))

# [2.0.0-rc.133](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.132...v2.0.0-rc.133) (2026-07-22)

### Features

- **plugin-meilisearch:** support workflow dispatch and full-scrape override ([#692](https://github.com/vuepress/ecosystem/issues/692)) ([f455df5](https://github.com/vuepress/ecosystem/commit/f455df5bee4b8c37b8f9b14e2a7a98883cbf380b))

# [2.0.0-rc.132](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.131...v2.0.0-rc.132) (2026-07-10)

### Bug Fixes

- **plugin-git:** follow symlinks and allow outer file reference ([#690](https://github.com/vuepress/ecosystem/issues/690)) ([6413927](https://github.com/vuepress/ecosystem/commit/6413927aa5168f9774af69df3bdd9dde6c9a9808))

### Features

- **plugin-meilisearch:** add debug mode ([b86399d](https://github.com/vuepress/ecosystem/commit/b86399d7b3d3823947b264a208ab5c511bd99705))

# [2.0.0-rc.131](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.130...v2.0.0-rc.131) (2026-07-01)

### Bug Fixes

- **create-vuepress:** allow esbuild with pnpm ([9fcd989](https://github.com/vuepress/ecosystem/commit/9fcd9896d668d3a7a17cc99e2e9ecad3f829ac02))
- **create-vuepress:** remove pnpm field ([#679](https://github.com/vuepress/ecosystem/issues/679)) ([aff9a07](https://github.com/vuepress/ecosystem/commit/aff9a07dad4460194204bbe1c510d591c801e0d3))
- **plugin-comment:** avoid throw ([756dcf5](https://github.com/vuepress/ecosystem/commit/756dcf54707a2d337e95a79400df81866d095894))
- **plugin-git:** support submodule ([#621](https://github.com/vuepress/ecosystem/issues/621)) ([aea56bb](https://github.com/vuepress/ecosystem/commit/aea56bbdf3ad870432986fbde2a449ff82ce2d3b))
- **plugin-pwa:** correct shouldPrefetch warning condition ([#681](https://github.com/vuepress/ecosystem/issues/681)) ([43d3b39](https://github.com/vuepress/ecosystem/commit/43d3b396aaf64a0dbb92c8665f94a355b438f9c3))
- **plugin-slimsearch:** prevent search crash from broken options ([0bf0a99](https://github.com/vuepress/ecosystem/commit/0bf0a99f689af2da7f7319e53f91390bbf671cd4))

### Features

- **create-vuepress:** add pm info with corepack ([ef1f76d](https://github.com/vuepress/ecosystem/commit/ef1f76d4889732326212a6f9789790499a7726e3))
- **plugin-slimsearch:** better options handling ([d8aa98e](https://github.com/vuepress/ecosystem/commit/d8aa98e1c4f5e9460ca197ab754acdc2411e10c4))

### Performance Improvements

- improve io performance ([cdf840c](https://github.com/vuepress/ecosystem/commit/cdf840cde9436abbfb20c63365b4c91551d3d77e))
- **plugin-auto-frontmatter:** improve timestamp parsing ([bbf79df](https://github.com/vuepress/ecosystem/commit/bbf79dffea11ea08c98a3f3bd01ec1c070c6d1ee))
- **plugin-feed:** lazyload feed template ([#686](https://github.com/vuepress/ecosystem/issues/686)) ([548abcb](https://github.com/vuepress/ecosystem/commit/548abcbc8dfe29b0da232bfafa06800ae6b081a1))
- **plugin-llms:** use async remark processing with parallel ([#685](https://github.com/vuepress/ecosystem/issues/685)) ([fdaccbe](https://github.com/vuepress/ecosystem/commit/fdaccbe8f20a9f77d6c14dd6798fc192e6f73bde))

# [2.0.0-rc.130](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.129...v2.0.0-rc.130) (2026-05-14)

### Bug Fixes

- **plugin-slimsearch:** fix build worker packing, closes [#653](https://github.com/vuepress/ecosystem/issues/653) ([#669](https://github.com/vuepress/ecosystem/issues/669)) ([0cb3f3e](https://github.com/vuepress/ecosystem/commit/0cb3f3e99c7851e6dad255278122b3cb0065f9ed))

### Features

- extract normalizePath to helper ([#671](https://github.com/vuepress/ecosystem/issues/671)) ([0d2830e](https://github.com/vuepress/ecosystem/commit/0d2830ed66baf0de56112397ec32b0e45ca2f631))

# [2.0.0-rc.129](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.128...v2.0.0-rc.129) (2026-04-02)

### Bug Fixes

- **slimsearch:** ensure vuepress is inlined ([dea9212](https://github.com/vuepress/ecosystem/commit/dea9212e73fedbc0d31746466c3655ce18b9e93b))

# [2.0.0-rc.128](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.127...v2.0.0-rc.128) (2026-04-02)

### Bug Fixes

- **plugin-slimsearch:** correct worker file position ([#658](https://github.com/vuepress/ecosystem/issues/658)) ([dfcad1d](https://github.com/vuepress/ecosystem/commit/dfcad1d32a2432021b7ea0c27597558652c8c1e6))
- Potential fix for code scanning alert no. 33: Inefficient regular expression ([#663](https://github.com/vuepress/ecosystem/issues/663)) ([9300b16](https://github.com/vuepress/ecosystem/commit/9300b16c14f874a96aee271d4c218accfb2be07c))
- Potential fix for code scanning alert no. 34: Inefficient regular expression ([#662](https://github.com/vuepress/ecosystem/issues/662)) ([2fcaeab](https://github.com/vuepress/ecosystem/commit/2fcaeab9a274fc8da860d9006cf841e0aee7f985))
- **theme-default:** improve repo resolve ([3767165](https://github.com/vuepress/ecosystem/commit/3767165cb99c814bfd66eea9a761b394a4ba90c3))
- **theme:** stricter repo resolve ([12ea0b9](https://github.com/vuepress/ecosystem/commit/12ea0b99d60fa070ce73464fe472acb023904f57))

### Features

- **plugin-markdown-chart:** support 2 new charts in mermaid ([#660](https://github.com/vuepress/ecosystem/issues/660)) ([6f84147](https://github.com/vuepress/ecosystem/commit/6f84147e4e44b37cb285d48da6d1d3e2b96c5b32))
- **plugin-slimsearch:** add preserveTags options and change default behavior ([#659](https://github.com/vuepress/ecosystem/issues/659)) ([62c98df](https://github.com/vuepress/ecosystem/commit/62c98df121d4ca4e9ab1fa459610db98607b7b6d))

# [2.0.0-rc.127](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.126...v2.0.0-rc.127) (2026-03-31)

### Bug Fixes

- **plugin-slimsearch:** fix prod worker bundle, close [#653](https://github.com/vuepress/ecosystem/issues/653) ([086b1a7](https://github.com/vuepress/ecosystem/commit/086b1a7bc23d67996df2d543190955f0440d240c))

# [2.0.0-rc.126](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.125...v2.0.0-rc.126) (2026-03-26)

### Bug Fixes

- **highlighter-helper:** fix incorrect rendering of collapsed lines icon, close [#624](https://github.com/vuepress/ecosystem/issues/624) ([#630](https://github.com/vuepress/ecosystem/issues/630)) ([087c0da](https://github.com/vuepress/ecosystem/commit/087c0da474ab11206ccf255f89a4bf8470e32ae3))
- **plugin-replace-assets:** fix `enforce` should be the default in webpack ([#639](https://github.com/vuepress/ecosystem/issues/639)) ([826bced](https://github.com/vuepress/ecosystem/commit/826bcedeee6bc11d16b3eb585b318ee70982f588))
- **plugin-shiki:** fix false line highlighting caused by trailing directive number ([#651](https://github.com/vuepress/ecosystem/issues/651)) ([385441d](https://github.com/vuepress/ecosystem/commit/385441d2c250373dec6b4bf8eacbc56ac2adc3fe))

### Features

- **plugin-blog:** use new api for hotReload ([#643](https://github.com/vuepress/ecosystem/issues/643)) ([1d2556b](https://github.com/vuepress/ecosystem/commit/1d2556ba401d60a99368f008ce1d8b674534a043))
- **plugin-markdown-chart:** support new mermaid charts ([22c4fb3](https://github.com/vuepress/ecosystem/commit/22c4fb3c98d0e5106548af5c2bf80cab1cfb066a))
- **plugin-redirect:** support popup in switchLocale, close [#625](https://github.com/vuepress/ecosystem/issues/625) ([#644](https://github.com/vuepress/ecosystem/issues/644)) ([e626f14](https://github.com/vuepress/ecosystem/commit/e626f14035d8a033eaa5b30bf459c12bfcd60d4f))
- **plugin-revealjs:** support revealjs v6 ([be358e0](https://github.com/vuepress/ecosystem/commit/be358e04dcb2b1b605479cacff6290f1066e909e))
- **plugin-slimsearch:** use new api to perform index hotReload ([#642](https://github.com/vuepress/ecosystem/issues/642)) ([a501f99](https://github.com/vuepress/ecosystem/commit/a501f99662c5941d2dedd069b58f409bcbe903a1))

### Performance Improvements

- **plugin-auto-frontmatter:** improve watcher perf ([#632](https://github.com/vuepress/ecosystem/issues/632)) ([16511a0](https://github.com/vuepress/ecosystem/commit/16511a02d45384198b2f7fc40b5d7bbad463195f))
- **plugin-catalog:** avoid heavy page path lookup ([704ed36](https://github.com/vuepress/ecosystem/commit/704ed3645b03ae305058c349c2adaf170b4d7e53))
- **plugin-llms:** eliminate repeated RegExp construction ([38600e3](https://github.com/vuepress/ecosystem/commit/38600e3a886fe00797344b2d19e0e7399ee7cb71))
- **theme-default:** cache regexp ([e7d2676](https://github.com/vuepress/ecosystem/commit/e7d267699104dc7f98359b6ba19f378224d37c0a))
- use map-based store ([98e35d3](https://github.com/vuepress/ecosystem/commit/98e35d3ca63677d8de03137368a238c2d7a44870))
- **vp-update:** read registry from env variables first ([#628](https://github.com/vuepress/ecosystem/issues/628)) ([fc634c3](https://github.com/vuepress/ecosystem/commit/fc634c3100808ff5c99f84e4c7e84defbc888c06))

# [2.0.0-rc.125](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.124...v2.0.0-rc.125) (2026-03-06)

**Note:** Version bump only for package @vuepress/ecosystem

# [2.0.0-rc.124](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.123...v2.0.0-rc.124) (2026-03-02)

### Bug Fixes

- **helper:** fix excerpt generation with self-closing tags, close [#595](https://github.com/vuepress/ecosystem/issues/595) ([c25cf16](https://github.com/vuepress/ecosystem/commit/c25cf163fe0bade18cceb62dc5128f892f666c44))
- **plugin-comment:** resolve waline lang correctly ([#609](https://github.com/vuepress/ecosystem/issues/609)) ([8d12dd0](https://github.com/vuepress/ecosystem/commit/8d12dd070c02b6d9b7a2ead2dec1c8a59b846d1e))

### Features

- **helper:** add sass helper ([#199](https://github.com/vuepress/ecosystem/issues/199)) ([c4e5476](https://github.com/vuepress/ecosystem/commit/c4e5476d5b1f70a7ecd125a1da5df1098e70a772))
- **plugin-markdown-ext:** add cjkFriendly option ([#620](https://github.com/vuepress/ecosystem/issues/620)) ([2fbb745](https://github.com/vuepress/ecosystem/commit/2fbb745d29491ca432b97a39d1df1f9b9d5b2e1d))
- **plugin-markdown-stylize:** add layout support ([#617](https://github.com/vuepress/ecosystem/issues/617)) ([0251546](https://github.com/vuepress/ecosystem/commit/0251546362ec504488a0b05604a1507fd260f28f))
- **plugin-shiki:** add transformerRemoveComments, info error level, leading whitespace, and twoslash scroll fix ([#619](https://github.com/vuepress/ecosystem/issues/619)) ([c488456](https://github.com/vuepress/ecosystem/commit/c48845633e52f2fb4c840d294ae7e9b987b71491))

# [2.0.0-rc.123](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.122...v2.0.0-rc.123) (2026-02-12)

### Bug Fixes

- **plugin-cache:** ensure render method is bind with markdownIt instance ([01ceb73](https://github.com/vuepress/ecosystem/commit/01ceb73140de87429ffb5f43c3a430c0e17da17d))
- **plugin-copy-code:** fix code copy button ([6bdfd64](https://github.com/vuepress/ecosystem/commit/6bdfd64cb501735afb667ef908e84a748d995789))

### Features

- **plugin-markdown-hint:** update note icon ([db1c198](https://github.com/vuepress/ecosystem/commit/db1c198a4287bd0e6fc1a57beba9e59ccc00742d))

### Performance Improvements

- **blog:** use string replace and flatMap if possible ([#600](https://github.com/vuepress/ecosystem/issues/600)) ([93cca2a](https://github.com/vuepress/ecosystem/commit/93cca2aa10d3c420e8554af4b7f097943a5f8a4e))

# [2.0.0-rc.122](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.121...v2.0.0-rc.122) (2026-02-01)

### Bug Fixes

- **plugin-clarity-analytics:** fix clarity-analytics ([#587](https://github.com/vuepress/ecosystem/issues/587)) ([74f9d90](https://github.com/vuepress/ecosystem/commit/74f9d90403cf334c3729a06fea0cb8c07d666078))
- **plugin-comment:** fix waline locales ([72309e6](https://github.com/vuepress/ecosystem/commit/72309e692729dd5a29fcd4f56f14f82bea7f75bc))
- **plugin-shiki:** fix highlightLines break combined with other options, close [#577](https://github.com/vuepress/ecosystem/issues/577) ([#589](https://github.com/vuepress/ecosystem/issues/589)) ([b0be1dc](https://github.com/vuepress/ecosystem/commit/b0be1dc9508d4827441a86cbfc0c843f0ecc7a0e))

### Features

- add merging of markdown plugin options from `app.options.markdown` ([#594](https://github.com/vuepress/ecosystem/issues/594)) ([86242fb](https://github.com/vuepress/ecosystem/commit/86242fb393426902ff97558907c0ecf42768be38))
- add plugin-markdown-file-tree ([#593](https://github.com/vuepress/ecosystem/issues/593)) ([9dc82e2](https://github.com/vuepress/ecosystem/commit/9dc82e26292bde909c96e05a59c70fb4836bdcd5))
- **helper:** add scss helper ([40a9da9](https://github.com/vuepress/ecosystem/commit/40a9da976934896d54a56cfe2465139eca267626))
- **plugin-docsearch:** add `askAi` support into plugin options ([#590](https://github.com/vuepress/ecosystem/issues/590)) ([fc5254c](https://github.com/vuepress/ecosystem/commit/fc5254cce49884c7ed4fd7683ecd8bfb739b49cb))
- **plugin-llms:** add markup `<llm-only>` / `<llm-exclude>` and `transformMarkdown` option ([#588](https://github.com/vuepress/ecosystem/issues/588)) ([a3a434a](https://github.com/vuepress/ecosystem/commit/a3a434abca45e80e2d89e9f2efce89ac4655713c))

# [2.0.0-rc.121](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.120...v2.0.0-rc.121) (2025-12-13)

### Bug Fixes

- **plugin-docsearch:** avoid accessing navigator at SSG, close [#575](https://github.com/vuepress/ecosystem/issues/575) ([1cf07e2](https://github.com/vuepress/ecosystem/commit/1cf07e2b435a6cfa8cb9e1a4edd364a03ed42767))
- **plugin-slimsearch:** prevent issue when locale is not defined ([e2dec26](https://github.com/vuepress/ecosystem/commit/e2dec26468e44fb5a78b95abf5c5f32fe626cae8))
- stop using deprecated sass if ([#581](https://github.com/vuepress/ecosystem/issues/581)) ([c54a298](https://github.com/vuepress/ecosystem/commit/c54a298ff92119fe718abbacac3b0c26d920aaa3))

### Features

- **helper:** always try to return a valid locale config ([56387e7](https://github.com/vuepress/ecosystem/commit/56387e77218c043a124222bb31ebb23ca0b3f92e))

# [2.0.0-rc.120](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.119...v2.0.0-rc.120) (2025-11-28)

### Bug Fixes

- **plugin-markdown-math:** fix mathjax mml display ([3e1bca2](https://github.com/vuepress/ecosystem/commit/3e1bca281f3b201d4205d5c716397afac3f80ceb))
- **plugin-palette:** fix plugin usage with default theme ([#573](https://github.com/vuepress/ecosystem/issues/573)) ([3806756](https://github.com/vuepress/ecosystem/commit/380675638bc4b5d3161d5f1e6b15d64ce52af1f1))
- **plugin-prismjs:** fix incorrect rendering of notation focus in diff code blocks ([#570](https://github.com/vuepress/ecosystem/issues/570)) ([3a7b041](https://github.com/vuepress/ecosystem/commit/3a7b041b8ed58c26e76d37c036d1be8143e9ebe3))

### Features

- **plugin-slimsearch:** improve default querySplitter ([e83e96f](https://github.com/vuepress/ecosystem/commit/e83e96f7f4adf27d5923bb47c48a29da660b522d))
- **plugin-slimsearch:** improve default tokenizer ([b1d7327](https://github.com/vuepress/ecosystem/commit/b1d7327605aec884960cda7d329324e560b7f41c))

### Performance Improvements

- **plugin-markdown-chart:** avoid echart being setup multiple times ([f73dd61](https://github.com/vuepress/ecosystem/commit/f73dd61e833a35fbfab3aaed56d0e438cb1e208c))

# [2.0.0-rc.119](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.118...v2.0.0-rc.119) (2025-10-31)

### Bug Fixes

- **plugin-pwa:** fix import typos ([f229cea](https://github.com/vuepress/ecosystem/commit/f229cea3ac6295287483e46dd8d9eb2f40c8053f))

# [2.0.0-rc.118](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.117...v2.0.0-rc.118) (2025-10-31)

**Note:** Version bump only for package @vuepress/ecosystem

# [2.0.0-rc.117](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.116...v2.0.0-rc.117) (2025-10-30)

### Bug Fixes

- **plugin-icon:** fix import path in config file ([8885581](https://github.com/vuepress/ecosystem/commit/88855811ee2a2d01a63b2047f444597c77c8760a))

# [2.0.0-rc.116](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.115...v2.0.0-rc.116) (2025-10-30)

### Bug Fixes

- **plugin-docsearch:** fix issues with deprecated indexName options ([f1b63d5](https://github.com/vuepress/ecosystem/commit/f1b63d51bc55a4fc3365410d24bf6daca8a540e1))
- **plugin-pwa:** fix wrong import in custom popups ([a1850f5](https://github.com/vuepress/ecosystem/commit/a1850f5d6fc9e8af2603aa80f2e306c700d1cd0f))

# [2.0.0-rc.115](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.114...v2.0.0-rc.115) (2025-10-20)

### Bug Fixes

- **plugin-docsearch:** fix facetFilters ([226c704](https://github.com/vuepress/ecosystem/commit/226c70430e1eacd2040e4f82be541aeabdcd483f))
- **plugin-docsearch:** fix searchbox template ([6043660](https://github.com/vuepress/ecosystem/commit/60436608808a5da19f2242ada8708a81ce4cd982))

### Features

- **helper:** improve env ([#567](https://github.com/vuepress/ecosystem/issues/567)) ([0217b03](https://github.com/vuepress/ecosystem/commit/0217b03fba98aacdfa08bd224eb2c58e1327310c))

# [2.0.0-rc.114](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.113...v2.0.0-rc.114) (2025-10-15)

**Note:** Version bump only for package @vuepress/ecosystem

# [2.0.0-rc.113](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.112...v2.0.0-rc.113) (2025-10-15)

### Bug Fixes

- add declaration files and missing externals ([a28fe69](https://github.com/vuepress/ecosystem/commit/a28fe69a35400965cf2958e01ba95434f6344a14))
- fix ua detect issue ([5a49bd6](https://github.com/vuepress/ecosystem/commit/5a49bd6184696371739b1a5e32cdec908300b206))
- **plugin-docsearch:** fix docsearch shortcuts ([#566](https://github.com/vuepress/ecosystem/issues/566)) ([eba6086](https://github.com/vuepress/ecosystem/commit/eba6086d8874627575e5188e5cd807d968f7c6fe))
- **plugin-git:** revert breaking changes in refactor ([b3d6681](https://github.com/vuepress/ecosystem/commit/b3d66819d34eae577e6ce74f34f12478d492d991))
- **plugin-shiki:** fix incorrect highlight lines parsing, close [#555](https://github.com/vuepress/ecosystem/issues/555) ([#557](https://github.com/vuepress/ecosystem/issues/557)) ([b74872b](https://github.com/vuepress/ecosystem/commit/b74872b53ee53108afc720854e275f0a63b4ab42))

### Features

- **helper:** improve env detection ([dad84fd](https://github.com/vuepress/ecosystem/commit/dad84fd5deded7ff1841ee6d90902cabe76ffd49))
- **plugin-clarity-analytics:** supports clarity analytics ([#553](https://github.com/vuepress/ecosystem/issues/553)) ([3ed7477](https://github.com/vuepress/ecosystem/commit/3ed7477fd48a99d8055d7079f4a9cec814fffc6a))
- **plugin-docsearch:** support docsearch v4 ([#565](https://github.com/vuepress/ecosystem/issues/565)) ([6bf4f1e](https://github.com/vuepress/ecosystem/commit/6bf4f1e1cf778017242a3c9e10046f75d6e44d20))
- **plugin-meilisearch:** add convertDiffFilesToMarkdown ([e703e38](https://github.com/vuepress/ecosystem/commit/e703e388b5a1cb0bcddb82e7f401db512b0b6101))
- remove api: modern ([27a35cb](https://github.com/vuepress/ecosystem/commit/27a35cbe42a344c4fea28c8905dc37b4ae1f47e5))

# [2.0.0-rc.112](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.111...v2.0.0-rc.112) (2025-07-09)

**Note:** Version bump only for package @vuepress/ecosystem

# [2.0.0-rc.111](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.110...v2.0.0-rc.111) (2025-07-09)

### Bug Fixes

- **plugin-markdown-chart:** fix plantuml ([#547](https://github.com/vuepress/ecosystem/issues/547)) ([1ac8a86](https://github.com/vuepress/ecosystem/commit/1ac8a86eb4c1dc446cace3e8f23495ca2753d686))
- **plugin-register-components:** fix `componentsPatterns` matcher ([#544](https://github.com/vuepress/ecosystem/issues/544)) ([d187e44](https://github.com/vuepress/ecosystem/commit/d187e442ba435e5286b0c45fb8e1f7d116fccd56))

### Features

- add `plugin-auto-frontmatter` ([#543](https://github.com/vuepress/ecosystem/issues/543)) ([0523387](https://github.com/vuepress/ecosystem/commit/0523387645c1ed45c203738649ccaa4af803d24c))
- add `plugin-replace-assets` ([#541](https://github.com/vuepress/ecosystem/issues/541)) ([67c65a8](https://github.com/vuepress/ecosystem/commit/67c65a8a08b5aa2bdd9dddf1b55f42c00278df7b))
- **plugin-markdown-chart:** support treemap chart ([#548](https://github.com/vuepress/ecosystem/issues/548)) ([ba7bb2e](https://github.com/vuepress/ecosystem/commit/ba7bb2e8c053f59475f11480c3d09a60ffd47451))

# [2.0.0-rc.110](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.109...v2.0.0-rc.110) (2025-06-19)

### Bug Fixes

- **plugin-markdown-chart:** fix wrong watching of id ([4a3b136](https://github.com/vuepress/ecosystem/commit/4a3b136bce82a18b3565ba571e442a93d2e8c2bc))

### Features

- **helper:** improve darkmode ([#540](https://github.com/vuepress/ecosystem/issues/540)) ([cc167e7](https://github.com/vuepress/ecosystem/commit/cc167e7bd2306ca5d548ab12268b2d4ad40d729f))
- use chokidar v4 ([#535](https://github.com/vuepress/ecosystem/issues/535)) ([a7627e2](https://github.com/vuepress/ecosystem/commit/a7627e266ed10f04ffe6d877eb99dbebf56b73a6))

# [2.0.0-rc.109](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.108...v2.0.0-rc.109) (2025-06-17)

### Bug Fixes

- **create-vuepress:** fix typo in get-started.md ([#534](https://github.com/vuepress/ecosystem/issues/534)) ([21b429a](https://github.com/vuepress/ecosystem/commit/21b429ab45363a1f7cddf41279b9e0855061cbd4))
- **plugin-git:** fix locale format ([#537](https://github.com/vuepress/ecosystem/issues/537)) ([cc2132e](https://github.com/vuepress/ecosystem/commit/cc2132e51973b60cafc18883b993cb6693f12a67))

### Features

- add plugin-markdown-chart ([#249](https://github.com/vuepress/ecosystem/issues/249)) ([7f5fdff](https://github.com/vuepress/ecosystem/commit/7f5fdff8c26f865b21697b3c6d29bb49d9b20ba4))
- **plugin-markdown-chart:** remove mermaid theme default variables ([#538](https://github.com/vuepress/ecosystem/issues/538)) ([e211c68](https://github.com/vuepress/ecosystem/commit/e211c68e6d51812a9a48d8af8df7e7084051bb15))
- **plugin-remove-pwa:** improve cache handling ([#531](https://github.com/vuepress/ecosystem/issues/531)) ([a7e8a1a](https://github.com/vuepress/ecosystem/commit/a7e8a1a788e44d4da5de2f5a9b6b4443d996acdb))

# [2.0.0-rc.108](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.107...v2.0.0-rc.108) (2025-06-04)

### Bug Fixes

- **plugin-markdown-math:** fix issues with unexpected mdit.render ([9eee3a1](https://github.com/vuepress/ecosystem/commit/9eee3a1abde636ed0bd3edf0e90cbf4efb730d66))

# [2.0.0-rc.107](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.106...v2.0.0-rc.107) (2025-06-04)

### Bug Fixes

- fix locale info ([50a6f19](https://github.com/vuepress/ecosystem/commit/50a6f19e7be551a772a98bf387de6917f609d7ed))
- **highlighter-helper:** fix line numbers calculation error in code block ([#483](https://github.com/vuepress/ecosystem/issues/483)) ([189d6a5](https://github.com/vuepress/ecosystem/commit/189d6a55a43053635e1d9b2b9d6bf5299e324c3f))
- **plugin-rtl:** bug fixes and docs improvement ([#495](https://github.com/vuepress/ecosystem/issues/495)) ([2b773b2](https://github.com/vuepress/ecosystem/commit/2b773b213337ec3ac694af71ced62ec959533471))

### Features

- add plugin-preview ([#482](https://github.com/vuepress/ecosystem/issues/482)) ([85efae6](https://github.com/vuepress/ecosystem/commit/85efae678b19c1e111acc2272130d85704d1a2a6))
- **helper:** remove deprecated methods and improve jsdoc ([#523](https://github.com/vuepress/ecosystem/issues/523)) ([6b5e471](https://github.com/vuepress/ecosystem/commit/6b5e47165f7e7285580fe9fe0a140445db6164b6))
- **plugin-markdown-tab:** use `useId()` ([#521](https://github.com/vuepress/ecosystem/issues/521)) ([3fdaf2b](https://github.com/vuepress/ecosystem/commit/3fdaf2bab54c68ba77cb4f062a0b865646fee4fa))
- **plugin-revealjs:** prefer useId ([#522](https://github.com/vuepress/ecosystem/issues/522)) ([892c1a1](https://github.com/vuepress/ecosystem/commit/892c1a129a8990375437706877d88a9df3a89748))

### Performance Improvements

- **plugin-markdown-math:** reduce build memory ([66cd67a](https://github.com/vuepress/ecosystem/commit/66cd67a7180e25d5ffcb9ee66d962f131e24ada1))

# [2.0.0-rc.106](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.105...v2.0.0-rc.106) (2025-05-26)

### Bug Fixes

- **plugin-copy-code:** fix hydration mismatch ([#476](https://github.com/vuepress/ecosystem/issues/476)) ([7318f6a](https://github.com/vuepress/ecosystem/commit/7318f6a73e653cef9cd710021ae8ccb638e25cb0))
- **plugin-redirect:** fix cache and temp option in cli ([d5f414a](https://github.com/vuepress/ecosystem/commit/d5f414a29c761eb342e11f59f978a4b6827ea125))

### Features

- add attribute `class="language-"` into `<code>` ([#473](https://github.com/vuepress/ecosystem/issues/473)) ([31f4309](https://github.com/vuepress/ecosystem/commit/31f43098a8a13e51510abffb012d14467e958298))
- **helper:** add isSlotContentEmpty function ([#474](https://github.com/vuepress/ecosystem/issues/474)) ([6782d7e](https://github.com/vuepress/ecosystem/commit/6782d7ed15a7d70cc2e41b2cffcb2712dda2eb02))
- **plugin-meilisearch:** add cli to generate only_urls ([#446](https://github.com/vuepress/ecosystem/issues/446)) ([22f13d1](https://github.com/vuepress/ecosystem/commit/22f13d13da80a64f44a211569d1504d5f2b282aa))

# [2.0.0-rc.105](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.104...v2.0.0-rc.105) (2025-05-16)

### Features

- add plugin-llms ([#466](https://github.com/vuepress/ecosystem/issues/466)) ([0de62e5](https://github.com/vuepress/ecosystem/commit/0de62e588f53d33a06c6ec9a3708c6b1b7a5be18))
- improve style ([#469](https://github.com/vuepress/ecosystem/issues/469)) ([f89110e](https://github.com/vuepress/ecosystem/commit/f89110e9f363eb9d05e64b0524a9acd6e3bdf7ad))

# [2.0.0-rc.104](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.103...v2.0.0-rc.104) (2025-05-13)

### Bug Fixes

- **plugin-shiki:** fix incorrect highlight lines parsing ([#463](https://github.com/vuepress/ecosystem/issues/463)) ([1205432](https://github.com/vuepress/ecosystem/commit/1205432dae10e4914fe17e3aacbb44c3b56410e2))
- **theme-default:** fix navbar mismatch ([bca0562](https://github.com/vuepress/ecosystem/commit/bca0562e4914366898f348af9af8fbb606bfe0e2))
- **theme-default:** fix NotFound mismatch ([#467](https://github.com/vuepress/ecosystem/issues/467)) ([1818e8b](https://github.com/vuepress/ecosystem/commit/1818e8ba0d8623a7ab72eee60386e94b094721b1))

### Features

- **helper:** improve slot type ([744b5a2](https://github.com/vuepress/ecosystem/commit/744b5a2213441bc32317307ac38f12b5f1d50423))

# [2.0.0-rc.103](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.102...v2.0.0-rc.103) (2025-05-08)

### Bug Fixes

- fix code block related style ([#456](https://github.com/vuepress/ecosystem/issues/456)) ([e446824](https://github.com/vuepress/ecosystem/commit/e446824b64e4f5fab45d158fc8ba5c1d63093e32))
- fix whitespace feature, close [#459](https://github.com/vuepress/ecosystem/issues/459) ([#462](https://github.com/vuepress/ecosystem/issues/462)) ([1ea93c1](https://github.com/vuepress/ecosystem/commit/1ea93c158aa6ce4e35951f4d4e70bef41aa9dd51))

### Features

- **helper:** add `RequiredSlot` type ([d504309](https://github.com/vuepress/ecosystem/commit/d5043095d4b8c4c3a4fa7a08f26d66e2c6d428fc))
- **helper:** improve slot types ([a156c84](https://github.com/vuepress/ecosystem/commit/a156c84833b1c43296c0b24de8d2dea39f9ea19f))
- **highlighter-helper:** helper to inject icons for code-title-bar ([#458](https://github.com/vuepress/ecosystem/issues/458)) ([4569d42](https://github.com/vuepress/ecosystem/commit/4569d42430b96d27c62770d38b683c4475f767c7))

# [2.0.0-rc.102](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.101...v2.0.0-rc.102) (2025-05-07)

### Bug Fixes

- **plugin-git:** fix issues where the plugin is not enabled ([97a54ce](https://github.com/vuepress/ecosystem/commit/97a54ce485a2553bfa68423470560fd2e8cba42c))

### Features

- **helper:** provide slot types ([#453](https://github.com/vuepress/ecosystem/issues/453)) ([618ad70](https://github.com/vuepress/ecosystem/commit/618ad70c165385978f2c163dce434c38abd8106c))
- **plugin-redirect:** use `location.replace` to keep history records clean ([b4aa32c](https://github.com/vuepress/ecosystem/commit/b4aa32c9bf777e3edfc72a96f78ce2c844b35cdc))
- **plugin-seo:** not add "\n" if the file does not exist ([#452](https://github.com/vuepress/ecosystem/issues/452)) ([b476bae](https://github.com/vuepress/ecosystem/commit/b476baeed377d4fdc3dd9c82c1a73a104162da09))

# [2.0.0-rc.101](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.100...v2.0.0-rc.101) (2025-05-01)

**Note:** Version bump only for package @vuepress/ecosystem

# [2.0.0-rc.100](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.99...v2.0.0-rc.100) (2025-05-01)

### Features

- **plugin-markdown-image:** allow 'strict' in size ([#451](https://github.com/vuepress/ecosystem/issues/451)) ([c1ea524](https://github.com/vuepress/ecosystem/commit/c1ea5249646790b71fdb3e71fd4c06a82138c56d))

# [2.0.0-rc.99](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.98...v2.0.0-rc.99) (2025-05-01)

### Bug Fixes

- **plugin-git:** fix commit body parsing and remove execa ([#447](https://github.com/vuepress/ecosystem/issues/447)) ([df92ae2](https://github.com/vuepress/ecosystem/commit/df92ae25758e52502f86f121fac0d8226131c8fa))

### Features

- **create-vuepress:** remove execa ([91b5f4b](https://github.com/vuepress/ecosystem/commit/91b5f4b18e3c25210c83e7fb10f0bad0b0cc8978))

# [2.0.0-rc.98](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.97...v2.0.0-rc.98) (2025-04-28)

**Note:** Version bump only for package @vuepress/ecosystem

# [2.0.0-rc.97](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.96...v2.0.0-rc.97) (2025-04-28)

### Bug Fixes

- **helper:** fix heading normalize style ([0242dcc](https://github.com/vuepress/ecosystem/commit/0242dccbe16c161d3b5a79a2936db188d26e290b))
- **plugin-markdown-hint:** fix print style, close [#438](https://github.com/vuepress/ecosystem/issues/438) ([55f8473](https://github.com/vuepress/ecosystem/commit/55f8473dde174fadc94e33d4b794f52fe173774d))
- **plugin-seo:** overlay issue when using with plugin-sitemap ([#442](https://github.com/vuepress/ecosystem/issues/442)) ([64894c5](https://github.com/vuepress/ecosystem/commit/64894c52759c0245d0f1da165ad4da56081f4b61))
- **plugin-slimsearch:** fix dev server worker, close [#439](https://github.com/vuepress/ecosystem/issues/439) ([4c405cf](https://github.com/vuepress/ecosystem/commit/4c405cf8300278d75e81453137c7fa3f1601eb28))
- **theme-default:** fix hero action button hover, close [#437](https://github.com/vuepress/ecosystem/issues/437) ([0b51977](https://github.com/vuepress/ecosystem/commit/0b519776c6971b8924715e9232a88189c1620db8))

### Features

- **plugin-sitemap:** sitemap is always written to robots ([#443](https://github.com/vuepress/ecosystem/issues/443)) ([9b2e3b9](https://github.com/vuepress/ecosystem/commit/9b2e3b9c81be344c509a9019f9e5ac70c041e322))

# [2.0.0-rc.96](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.95...v2.0.0-rc.96) (2025-04-16)

### Bug Fixes

- **plugin-markdown-tab:** fix code tab styles with code title ([5effefe](https://github.com/vuepress/ecosystem/commit/5effefef58065e3f09a23bf439e2fdebcc53b68a))

### Features

- **plugin-git:** sanitize commit messages ([#436](https://github.com/vuepress/ecosystem/issues/436)) ([b00e290](https://github.com/vuepress/ecosystem/commit/b00e2902cdfbafc51530d2ac3025f38d081cb8cd))
- **plugin-meilisearch:** add pre-check when starting the plugin ([#433](https://github.com/vuepress/ecosystem/issues/433)) ([959edc9](https://github.com/vuepress/ecosystem/commit/959edc92b703fa98dbfc2b3b986c584158ab3ec4))
- **theme-default:** hide navbar while printing ([585e65e](https://github.com/vuepress/ecosystem/commit/585e65ebcf10b2b34c516c5b8850b1f0d5f48d91))

# [2.0.0-rc.95](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.94...v2.0.0-rc.95) (2025-04-14)

### Bug Fixes

- **plugin-git:** avoid innerHTML with unsafe commit message ([7141fac](https://github.com/vuepress/ecosystem/commit/7141fac80d9bf71f375a0ae8b628361aa4ef5351))
- **plugin-photo-swipe:** fix photo-swipe options ([72dae75](https://github.com/vuepress/ecosystem/commit/72dae75eb90ac4593c6ac97986aadce2b17853f8))
- **plugin-reading-time:** fix composables ([3ff7d98](https://github.com/vuepress/ecosystem/commit/3ff7d9816101569672b99a3c6587b96082e0527d))

### Features

- **plugin-meilisearch:** support meilisearch ([#422](https://github.com/vuepress/ecosystem/issues/422)) ([819fc11](https://github.com/vuepress/ecosystem/commit/819fc11953d242974a378c90c56826b17951c907))

### Performance Improvements

- improve webpack perf ([#431](https://github.com/vuepress/ecosystem/issues/431)) ([d51ba3e](https://github.com/vuepress/ecosystem/commit/d51ba3e57cecd8837e85246aec07590764066567))

# [2.0.0-rc.94](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.93...v2.0.0-rc.94) (2025-04-12)

### Features

- **highlighter-helper:** hide ext when title exists ([7458ff1](https://github.com/vuepress/ecosystem/commit/7458ff1cdfd8b1f2fb9dc3009d54ff208290054b))

# [2.0.0-rc.93](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.92...v2.0.0-rc.93) (2025-04-12)

### Bug Fixes

- **theme-default:** fix navbar active state, close [#428](https://github.com/vuepress/ecosystem/issues/428) ([a7c7fae](https://github.com/vuepress/ecosystem/commit/a7c7faea52f8ab2bd3fb6b3fd648c2ea3f08d799))

### Features

- **helper:** add RenderDefault component ([ad9d080](https://github.com/vuepress/ecosystem/commit/ad9d080c198c7080a3e5ec9ff2289b996b63f692))

# [2.0.0-rc.92](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.91...v2.0.0-rc.92) (2025-04-09)

### Bug Fixes

- **shiki-twoslash:** fix typo error ([#426](https://github.com/vuepress/ecosystem/issues/426)) ([67eee7d](https://github.com/vuepress/ecosystem/commit/67eee7dc649459c7907aa60045764235bdd4d564))

### Features

- **helper:** add `!important` into transition properties ([#427](https://github.com/vuepress/ecosystem/issues/427)) ([8cfb4ac](https://github.com/vuepress/ecosystem/commit/8cfb4ac7054abce3e79d1230c36d71c730764264))
- **helper:** add DeepRequired type helper ([3e78f08](https://github.com/vuepress/ecosystem/commit/3e78f081f4e236370db506f4200f5041e0b7e3d9))
- **plugin-seo:** add head tags to front ([7d7c5c5](https://github.com/vuepress/ecosystem/commit/7d7c5c53c7802dd824ea1f2441c39b147e7aea73))

### Performance Improvements

- **plugin-slimsearch:** improve worker file tree-shake ([e58cf3f](https://github.com/vuepress/ecosystem/commit/e58cf3fb4e4031a20ca3b39c4c29cd8bbb2e8a85))

# [2.0.0-rc.91](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.90...v2.0.0-rc.91) (2025-04-01)

### Bug Fixes

- **helper:** conditionally apply `mode` prop in `FadeInExpandTransition` ([#423](https://github.com/vuepress/ecosystem/issues/423)) ([36a4d71](https://github.com/vuepress/ecosystem/commit/36a4d7113b2f40e0a20e4b7ce95d47366b15141b))
- **plugin-redirect:** fix option types ([04d6bbb](https://github.com/vuepress/ecosystem/commit/04d6bbb6e5972dde16bc9d8606fda8c78e6a9f54))
- **plugin-slimsearch:** fix worker bundle ([83796f7](https://github.com/vuepress/ecosystem/commit/83796f7695575c9f908a45f5d021bf5b1fccf99c))

### Features

- **helper:** add `!important` to transition ([#419](https://github.com/vuepress/ecosystem/issues/419)) ([212345d](https://github.com/vuepress/ecosystem/commit/212345de6281ee74f229bd4e95db0054c6d797ba))
- **theme-default:** improve theme transition animation ([#421](https://github.com/vuepress/ecosystem/issues/421)) ([e984480](https://github.com/vuepress/ecosystem/commit/e98448025e96581b2e2fda51e51dc413c8a0f9d4))

# [2.0.0-rc.90](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.89...v2.0.0-rc.90) (2025-03-28)

### Features

- **create-vuepress:** support pnpm10 ([77f4ae6](https://github.com/vuepress/ecosystem/commit/77f4ae6f1ad28b5ba0c3a13a00b364a38c841306))
- **helper:** add Message class to handle message ([#417](https://github.com/vuepress/ecosystem/issues/417)) ([48aa1c4](https://github.com/vuepress/ecosystem/commit/48aa1c46034a63b501cc83ae5b51df707cdf4e78))
- **helper:** add transition helpers with components and styles ([#413](https://github.com/vuepress/ecosystem/issues/413)) ([73b05ea](https://github.com/vuepress/ecosystem/commit/73b05ea3ae6a26626eea5d1fada7ae5d69ac610a))
- **plugin-copy-code:** add inlineSelector option ([#416](https://github.com/vuepress/ecosystem/issues/416)) ([e9117f8](https://github.com/vuepress/ecosystem/commit/e9117f8992a848305340358acc034500524eefa9))
- **plugin-git:** add support to find git contributor by email ([#412](https://github.com/vuepress/ecosystem/issues/412)) ([7dd5351](https://github.com/vuepress/ecosystem/commit/7dd53519ac5c0653c50a836219d633c5da14a931))
- **plugin-git:** improve plugin style ([bfe9a20](https://github.com/vuepress/ecosystem/commit/bfe9a204c4175413007ae5620a46d8be36093e87))
- **plugin-slimsearch:** add title and label for reset button ([a34a44b](https://github.com/vuepress/ecosystem/commit/a34a44b1c7693f55bb9667059adc5eb579f72796))
- **plugin-slimsearch:** improve a11y, close [#411](https://github.com/vuepress/ecosystem/issues/411) ([#415](https://github.com/vuepress/ecosystem/issues/415)) ([ffda2e6](https://github.com/vuepress/ecosystem/commit/ffda2e63f6e7a16a929f49e7e19b3a625fe41dca))

# [2.0.0-rc.89](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.88...v2.0.0-rc.89) (2025-03-26)

### Bug Fixes

- **create-vuepress:** fix templateFolder path ([9255913](https://github.com/vuepress/ecosystem/commit/9255913d2de54b379016279308d22eff991aaac8))

# [2.0.0-rc.88](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.87...v2.0.0-rc.88) (2025-03-26)

### Bug Fixes

- **plugin-icon:** fix iconfont icon size ([8a4625e](https://github.com/vuepress/ecosystem/commit/8a4625eefd4d0636fded567143382fdc65cc4a27))

### Features

- **plugin-git:** improve contributor a11y and styles ([f7ef750](https://github.com/vuepress/ecosystem/commit/f7ef7501e3d0d44db91694c34e8d5365e6485010))

# [2.0.0-rc.87](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.86...v2.0.0-rc.87) (2025-03-23)

### Bug Fixes

- **plugin-git:** fix define options ([d8f7441](https://github.com/vuepress/ecosystem/commit/d8f7441af649ab79be3f24838c58d225f2d3f42d))
- **plugin-search:** fix search box appearance ([c367b1d](https://github.com/vuepress/ecosystem/commit/c367b1de7cfc04def25d770577e95ab217103319))

### Features

- **plugin-git:** improve composables and add docs ([#409](https://github.com/vuepress/ecosystem/issues/409)) ([63eb850](https://github.com/vuepress/ecosystem/commit/63eb85083e49e3b4521241c808763ad9cbf0e30d))

# [2.0.0-rc.86](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.85...v2.0.0-rc.86) (2025-03-23)

### Bug Fixes

- **plugin-git:** fix composable issues ([defe05a](https://github.com/vuepress/ecosystem/commit/defe05a9bca30c3141403408fe44d48eeeb39553))
- **plugin-slimsearch:** fix search box, close [#408](https://github.com/vuepress/ecosystem/issues/408) ([a803e7f](https://github.com/vuepress/ecosystem/commit/a803e7f83d912fe5cbfaa5d28033a0a8b78d7d75))

### Features

- **create-vuepress:** handle versions automatically, close [#407](https://github.com/vuepress/ecosystem/issues/407) ([dd02f6b](https://github.com/vuepress/ecosystem/commit/dd02f6b650742f9597d533af2658483d8f5905ed))
- **plugin-git:** improve tree shaking ([#406](https://github.com/vuepress/ecosystem/issues/406)) ([6d153d4](https://github.com/vuepress/ecosystem/commit/6d153d4c34ce48653d015833e81f51a75c8a5db1))

# [2.0.0-rc.85](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.84...v2.0.0-rc.85) (2025-03-17)

### Features

- **plugin-git:** improve contributors info parsing ([#405](https://github.com/vuepress/ecosystem/issues/405)) ([25fc2c3](https://github.com/vuepress/ecosystem/commit/25fc2c37fa767925ac57e41fa6ac2247d3da152d))

# [2.0.0-rc.84](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.83...v2.0.0-rc.84) (2025-03-11)

### Bug Fixes

- **plugin-markdown-hint:** remove debug logger ([605857a](https://github.com/vuepress/ecosystem/commit/605857a8c7a2f8acb51e3be157e90938c21f4e87))

### Features

- **plugin-catalog:** improve anchor rendering ([163f643](https://github.com/vuepress/ecosystem/commit/163f64342099c8051a7977cda4183e0a20ef4d15))
- **plugin-git:** prefer `<time>` tag with time ([#404](https://github.com/vuepress/ecosystem/issues/404)) ([adbf7d1](https://github.com/vuepress/ecosystem/commit/adbf7d14f0875a281ddaecae4206cd04b40fe9ed))

# [2.0.0-rc.83](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.82...v2.0.0-rc.83) (2025-03-11)

### Bug Fixes

- **plugin-git:** fix changelog toggle ([5332efe](https://github.com/vuepress/ecosystem/commit/5332efe7e139656b825a0f10bba4dee63c9f0a11))
- **plugin-markdown-hint:** cleanup the `env` passed into `renderInline` ([#397](https://github.com/vuepress/ecosystem/issues/397)) ([f89aa8f](https://github.com/vuepress/ecosystem/commit/f89aa8ff03cdca6345d7ace43a5ef82d7077f1d6))
- **plugin-slimsearch:** fix active state, close [#395](https://github.com/vuepress/ecosystem/issues/395) ([3990e39](https://github.com/vuepress/ecosystem/commit/3990e39dfdf78d95be537094007d9402566bb886))

### Features

- **plugin-git:** add composables ([#398](https://github.com/vuepress/ecosystem/issues/398)) ([9928363](https://github.com/vuepress/ecosystem/commit/9928363f66f421cef24c4cbe9054286ef8ab3c43))

# [2.0.0-rc.82](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.81...v2.0.0-rc.82) (2025-03-06)

### Bug Fixes

- **plugin-markdown-hint:** fix `env.title` being incorrectly overwritten in `renderInline` ([#390](https://github.com/vuepress/ecosystem/issues/390)) ([41a0493](https://github.com/vuepress/ecosystem/commit/41a04933fbf0f0ee789522a1e6e251f76c939a20))
- **plugin-markdown-include:** fix interact with git plugin ([d6bc5fa](https://github.com/vuepress/ecosystem/commit/d6bc5fac607b39a6bd9bd700a4fb4d93101ebaf9))

### Features

- **plugin-git:** export global component, close [#389](https://github.com/vuepress/ecosystem/issues/389) ([#391](https://github.com/vuepress/ecosystem/issues/391)) ([acd1493](https://github.com/vuepress/ecosystem/commit/acd1493fa0fb6088a191d1713289b6ec9f3d818f))

# [2.0.0-rc.81](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.80...v2.0.0-rc.81) (2025-03-04)

### Bug Fixes

- **helper:** fix a11y issue with normalize ([81d451b](https://github.com/vuepress/ecosystem/commit/81d451bdbe297397e082499b432e39e74d7e61ba))
- **highlighter-helper:** fix a11y issue ([a320057](https://github.com/vuepress/ecosystem/commit/a3200570d4396d209c5dde2e7d6e545fcb239d80))
- **plugin-markdown-hint:** fix missing `env` in title inline rendering, close [#380](https://github.com/vuepress/ecosystem/issues/380) ([#381](https://github.com/vuepress/ecosystem/issues/381)) ([4270cd9](https://github.com/vuepress/ecosystem/commit/4270cd9e7759eb13ab66a8ad71f6f4a685eae1cf))
- **plugin-medium-zoom:** fix onContentUpdate usage ([7b753df](https://github.com/vuepress/ecosystem/commit/7b753df386bd39f3a0c3122abcb01ee1365e7c24))
- **plugin-redirect:** fix checkbox size ([adb8407](https://github.com/vuepress/ecosystem/commit/adb8407c77ae3aaaa29933cb7912ae16993e8474))
- **plugin-revealjs:** improve a11y ([9e917b7](https://github.com/vuepress/ecosystem/commit/9e917b76d1f7edfd98e29a5fa52e0c998fb9e94c))

### Features

- add `codeBlockTitle` option support for highlighter, close [#379](https://github.com/vuepress/ecosystem/issues/379) ([#386](https://github.com/vuepress/ecosystem/issues/386)) ([7535e36](https://github.com/vuepress/ecosystem/commit/7535e36a6289891a004445873c34d0a9531636f0))
- improve rtl support ([#388](https://github.com/vuepress/ecosystem/issues/388)) ([c2a95d4](https://github.com/vuepress/ecosystem/commit/c2a95d4840571996fc9b5504a91dfbecaede4a71))
- **plugin-catalog:** prefer rem unit ([cb18654](https://github.com/vuepress/ecosystem/commit/cb18654673b51994a9dae253a6a9070797ea1faa))
- **plugin-git:** add built-in component `<Contributors/>` `<Changelog/>`, close [#375](https://github.com/vuepress/ecosystem/issues/375) ([#384](https://github.com/vuepress/ecosystem/issues/384)) ([56cece7](https://github.com/vuepress/ecosystem/commit/56cece7f085b761724a3a338a0237a22dde92bb4))
- **plugin-notice:** add markdown format support for notice content, close [#376](https://github.com/vuepress/ecosystem/issues/376) ([#382](https://github.com/vuepress/ecosystem/issues/382)) ([7b7068e](https://github.com/vuepress/ecosystem/commit/7b7068e1c344fe39183208f52fb339cb3b9be946))
- **plugin-sitemap:** respect rem in template ([3958f58](https://github.com/vuepress/ecosystem/commit/3958f58c82432777f83f3c7f73086e77c17f73e3))
- prefer rem unit ([869e08c](https://github.com/vuepress/ecosystem/commit/869e08cdd9a31924663be1000048358e8110b92b))

# [2.0.0-rc.80](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.79...v2.0.0-rc.80) (2025-02-24)

### Bug Fixes

- **create-vuepress:** fix package.json reading ([5fa4203](https://github.com/vuepress/ecosystem/commit/5fa4203b82614d1e27d8e1818c3093d1db1567c5))
- **create-vuepress:** fix types ([1724e9a](https://github.com/vuepress/ecosystem/commit/1724e9a37eb3f4cf55aeba07777c63b77013be8e))
- fix engine requirement ([372268f](https://github.com/vuepress/ecosystem/commit/372268f96a9f87dcfdd5bfe3020fd1b160e203a4))
- **plugin-comment:** use `flush: post` for watchers ([#364](https://github.com/vuepress/ecosystem/issues/364)) ([1474aaa](https://github.com/vuepress/ecosystem/commit/1474aaa755e9ad126e9ce19cb9a32df7478d9a85))
- **theme-default:** fix collapsible sidebar link arrow ([5d4ced4](https://github.com/vuepress/ecosystem/commit/5d4ced429dd06ca83cd55b96f4fc43433d851e16))
- **theme-default:** fix navigate with query and hash ([#368](https://github.com/vuepress/ecosystem/issues/368)) ([2d0a120](https://github.com/vuepress/ecosystem/commit/2d0a120a730501f158068c19ea7656ffa1824b98))

### Features

- **helper:** add useHeaders composables and improve header type ([3470520](https://github.com/vuepress/ecosystem/commit/3470520aa7d17324768d197a8ba81b847313bd01))
- **plugin-toc:** extract headers from dom and add headerOptions ([224d3fc](https://github.com/vuepress/ecosystem/commit/224d3fc28eec7df20795c796a15b4ab51e851c84))
- **theme-default:** add VPFadeSlideYTransition ([0f845c6](https://github.com/vuepress/ecosystem/commit/0f845c6f780f00a1152aaac1c5073ce6ff255ee4))
- **theme-default:** enable smooth scroll ([e5677c6](https://github.com/vuepress/ecosystem/commit/e5677c65ba2c581fd3bd59c154ca3c26fb3eeb2a))
- **theme-default:** prefer useHeaders ([fc04be5](https://github.com/vuepress/ecosystem/commit/fc04be5d9788f1da7c78bc535b1d498521a38a21))

# [2.0.0-rc.79](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.78...v2.0.0-rc.79) (2025-02-23)

### Bug Fixes

- **create-vuepress:** bump version ([62a9c70](https://github.com/vuepress/ecosystem/commit/62a9c70de1d53ace7cec7c688e0d10ab2dd8e170))
- **plugin-pwa:** add missing type export ([519a4e6](https://github.com/vuepress/ecosystem/commit/519a4e63c14710c1bf521aee9ce3d60297e84029))
- **theme-default:** fix PageNav external icon, close [#357](https://github.com/vuepress/ecosystem/issues/357) ([#358](https://github.com/vuepress/ecosystem/issues/358)) ([c4f539f](https://github.com/vuepress/ecosystem/commit/c4f539f008f1abdac82fd0bdcbd67b15bfbc988d))

### Features

- **helper:** support ref in useLocaleConfig ([97a0975](https://github.com/vuepress/ecosystem/commit/97a0975f7c2ec0bea09b11407a8631d06e0dc293))
- **plugin-comment:** add identifier for CommentService ([59f44f4](https://github.com/vuepress/ecosystem/commit/59f44f4453483fcc3664b7d211db33075ce1f848))
- **plugin-shiki:** disable `line-numbers` within `twoslash` code block ([#354](https://github.com/vuepress/ecosystem/issues/354)) ([17ff2ba](https://github.com/vuepress/ecosystem/commit/17ff2ba94f961acdcc7dc464f87f1df1258cfc72))

# [2.0.0-rc.78](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.77...v2.0.0-rc.78) (2025-02-17)

### Bug Fixes

- **helper:** fix useDarkmode in SSG ([7122dd3](https://github.com/vuepress/ecosystem/commit/7122dd3dbc8436c78f7b44f4879b35c9da87f407))

# [2.0.0-rc.77](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.76...v2.0.0-rc.77) (2025-02-16)

### Features

- **plugin-comment:** support more Giscus built-in themes in types ([#351](https://github.com/vuepress/ecosystem/issues/351)) ([7f224df](https://github.com/vuepress/ecosystem/commit/7f224df314817ca7513eb052b5357f44c0da5d87))
- **plugin-comment:** support more Giscus locales ([#352](https://github.com/vuepress/ecosystem/issues/352)) ([f994d2c](https://github.com/vuepress/ecosystem/commit/f994d2cb17fa91a691db051fe8f763beb2c6a55a))

### Performance Improvements

- improve shiki twoslash options ([#350](https://github.com/vuepress/ecosystem/issues/350)) ([d5aa2e3](https://github.com/vuepress/ecosystem/commit/d5aa2e345a69b7bd5855a85b25dc88cd0dbb3bcc))

# [2.0.0-rc.76](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.75...v2.0.0-rc.76) (2025-02-10)

### Bug Fixes

- **plugin-markdown-math:** fix mhchem for katex ([87af20a](https://github.com/vuepress/ecosystem/commit/87af20ac7ba0e9968f0edbb00f564ac9b86b36fc))

### Features

- **plugin-shiki:** add built-in twoslash support ([#348](https://github.com/vuepress/ecosystem/issues/348)) ([e6f4c7c](https://github.com/vuepress/ecosystem/commit/e6f4c7cc90f49627836e3f9407c4e88d84e281de))

# [2.0.0-rc.75](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.74...v2.0.0-rc.75) (2025-01-24)

### Bug Fixes

- **plugin-markdown-stylize:** fix config file path ([4f5300c](https://github.com/vuepress/ecosystem/commit/4f5300c19665a6bf3e85b70fbd53a3decd0586aa))

# [2.0.0-rc.74](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.73...v2.0.0-rc.74) (2025-01-24)

### Bug Fixes

- **plugin-docsearch:** fix search items display ([108c888](https://github.com/vuepress/ecosystem/commit/108c88832636e94cabadf73dd3757080b48a3d96))
- **plugin-icon:** fix color prop not working ([1da0e31](https://github.com/vuepress/ecosystem/commit/1da0e31c4d306493fb7e7410ec9d63eb3a8980e5))
- **theme-default:** revert to page data header because of vuepress/core[#1627](https://github.com/vuepress/ecosystem/issues/1627) ([9975ad4](https://github.com/vuepress/ecosystem/commit/9975ad48d09b297831d57653399328184c739afc))

### Features

- **plugin-shiki:** use matchAlgorithm: v3 ([44f1e72](https://github.com/vuepress/ecosystem/commit/44f1e72098963e4a012aadbf13e9cfcb4acb678f))
- **plugin-shiki:** use shiki v2 ([#346](https://github.com/vuepress/ecosystem/issues/346)) ([c5e7d4b](https://github.com/vuepress/ecosystem/commit/c5e7d4b81483b6b5e781066dab498f5cf721c18b))

### Performance Improvements

- **plugin-shiki:** lazy load languages ([#347](https://github.com/vuepress/ecosystem/issues/347)) ([d926209](https://github.com/vuepress/ecosystem/commit/d926209cfd73686428cb2803ba23d91629e7bd28))

# [2.0.0-rc.73](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.72...v2.0.0-rc.73) (2025-01-16)

### Bug Fixes

- **helper:** fix getHeaders function ([#342](https://github.com/vuepress/ecosystem/issues/342)) ([df653e7](https://github.com/vuepress/ecosystem/commit/df653e780c101150c114c47b3269a4b2af7cbe45))

# [2.0.0-rc.72](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.71...v2.0.0-rc.72) (2025-01-16)

### Bug Fixes

- **plugin-icon:** fix fontawesome icon width ([f6cd0cd](https://github.com/vuepress/ecosystem/commit/f6cd0cd84e66200cd0c23a395f93b7f8c9198272))
- **theme-default:** fix header update ([b689f52](https://github.com/vuepress/ecosystem/commit/b689f52f25b0bf58ed585405fb5b923786bf0324))

# [2.0.0-rc.71](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.70...v2.0.0-rc.71) (2025-01-15)

### Bug Fixes

- **plugin-comment:** wrap waline with ClientOnly ([fa70272](https://github.com/vuepress/ecosystem/commit/fa702722a128f3292dadf942894b8e28ab59d007))
- **theme-default:** fix header provide ([2ee49d3](https://github.com/vuepress/ecosystem/commit/2ee49d3fc106b14d33331d23b06c2e3e074b6e77))
- **theme-default:** fix setupHeaders, close [#326](https://github.com/vuepress/ecosystem/issues/326) ([f80d7e2](https://github.com/vuepress/ecosystem/commit/f80d7e26a468f92a8bae4ebd7dc746fd0ffe919f))

### Features

- **helper:** rebuild loading icon ([0321a54](https://github.com/vuepress/ecosystem/commit/0321a546ac59125affd7e61f8870a7675eaceb9f))
- **plugin-icon:** add sizing prop for component ([f851b6a](https://github.com/vuepress/ecosystem/commit/f851b6a44cfcf62ee0b105e736d3713e0c390b7b))

### Performance Improvements

- **plugin-blog:** improve performance ([#341](https://github.com/vuepress/ecosystem/issues/341)) ([aab502f](https://github.com/vuepress/ecosystem/commit/aab502f49388573c0cd28a336fd6886a80dd4305))

# [2.0.0-rc.70](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.69...v2.0.0-rc.70) (2025-01-13)

### Bug Fixes

- **plugin-blog:** ensure all locale exists ([57bf3dd](https://github.com/vuepress/ecosystem/commit/57bf3dd6f43e2a531d339e795a48301cccf7c46c))
- **plugin-icon:** fix iconfont style ([f1e0fe8](https://github.com/vuepress/ecosystem/commit/f1e0fe898b08c45f4e639fc847659b0642b39e03))
- **plugin-theme-data:** fix devtools plugin ([42a3474](https://github.com/vuepress/ecosystem/commit/42a34748176ac1aae907221de07e6289f6ecadad))
- **theme-default:** fix resolvePrefix ([5a292eb](https://github.com/vuepress/ecosystem/commit/5a292eb4cb11628defd77761c779de02f96bf1b8))
- **theme-default:** improve navbar sidebar links style ([#339](https://github.com/vuepress/ecosystem/issues/339)) ([f315804](https://github.com/vuepress/ecosystem/commit/f31580402a5a2017f86f2824ef37a839f147c115))

### Features

- **helper:** add isLinkRelative ([0568a46](https://github.com/vuepress/ecosystem/commit/0568a46c98c536fca8ff53a5d8451e96ab98e3c9))
- **highlighter-helper:** improve collapsed lines styles ([#330](https://github.com/vuepress/ecosystem/issues/330)) ([6c4332f](https://github.com/vuepress/ecosystem/commit/6c4332f8cbfdb41f8c7febc74840f79b3b384ed8))
- **plugin-icon:** support markdown syntax ([#338](https://github.com/vuepress/ecosystem/issues/338)) ([ba0dac3](https://github.com/vuepress/ecosystem/commit/ba0dac37f8c77c93caefd7c64c059c92ac59bdd3))
- replace cac with commander ([#334](https://github.com/vuepress/ecosystem/issues/334)) ([f14cb3d](https://github.com/vuepress/ecosystem/commit/f14cb3d5acb8a776afe42d7d55b671440571eda9))
- **theme-default:** improve theme extending ([#331](https://github.com/vuepress/ecosystem/issues/331)) ([6bcdd30](https://github.com/vuepress/ecosystem/commit/6bcdd30e9b665ea69c0bee744c0b300106e26ff9))

# [2.0.0-rc.69](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.68...v2.0.0-rc.69) (2025-01-07)

### Bug Fixes

- fix zh-TW locale ([764a18c](https://github.com/vuepress/ecosystem/commit/764a18cf07638d77d932e8d43cf854f540ecb2ca))

### Features

- **plugin-docsearch:** add built-in locale ([#323](https://github.com/vuepress/ecosystem/issues/323)) ([cc734fb](https://github.com/vuepress/ecosystem/commit/cc734fba5adcd3f003db84d71723066695c501cf))
- **plugin-search:** add built-in locale data ([#325](https://github.com/vuepress/ecosystem/issues/325)) ([bdb9902](https://github.com/vuepress/ecosystem/commit/bdb9902d815cb0f5cb95c3e18469444cebe11b89))
- remove de-AT if possible ([#324](https://github.com/vuepress/ecosystem/issues/324)) ([3c44f45](https://github.com/vuepress/ecosystem/commit/3c44f4500713fb309324fa50ebd7a5ddf6ce3eb9))

# [2.0.0-rc.68](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.67...v2.0.0-rc.68) (2024-12-27)

### Bug Fixes

- **create-vuepress:** wrong registry command ([#312](https://github.com/vuepress/ecosystem/issues/312)) ([3e9cd96](https://github.com/vuepress/ecosystem/commit/3e9cd968e5d0bf9679d24c0e7cf61ab97d7c6a4a))
- **plugin-photo-swipe:** avoid loading multiple instances at startup ([#317](https://github.com/vuepress/ecosystem/issues/317)) ([dae01ac](https://github.com/vuepress/ecosystem/commit/dae01ac99d5804b74158cc0ca69e6cec9686654b))

### Features

- add plugin-icon ([#319](https://github.com/vuepress/ecosystem/issues/319)) ([09fec63](https://github.com/vuepress/ecosystem/commit/09fec63550331388137fabf95bc0d8f8525814fc))
- **plugin-comment:** improve type ([375645f](https://github.com/vuepress/ecosystem/commit/375645fd9dbd0e7f628caca4d2fa0bd5f7e495d5))
- **plugin-git:** improve contributors sorting ([#309](https://github.com/vuepress/ecosystem/issues/309)) ([4fdde2c](https://github.com/vuepress/ecosystem/commit/4fdde2cca2c89344d692ebad7a806a48959a3d46))
- rebuild built-in locale data ([#315](https://github.com/vuepress/ecosystem/issues/315)) ([5308fb4](https://github.com/vuepress/ecosystem/commit/5308fb48310d3f0c6af4adc1a98f2e6747c85f33))
- **vp-update:** bump sass related packages ([52557d7](https://github.com/vuepress/ecosystem/commit/52557d7d4c412e7e7e367d5a26f794148c85249b))

# [2.0.0-rc.67](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.66...v2.0.0-rc.67) (2024-12-16)

### Bug Fixes

- fix define getter ([#304](https://github.com/vuepress/ecosystem/issues/304)) ([a11237c](https://github.com/vuepress/ecosystem/commit/a11237cdc2fdfd286e408e43b0e31251f602b1a6))

### Features

- **plugin-slimsearch:** improve default querySplitter, close [#299](https://github.com/vuepress/ecosystem/issues/299) ([715dde1](https://github.com/vuepress/ecosystem/commit/715dde192c94bad49c5e3b0d5a75743b74f5d097))

# [2.0.0-rc.66](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.65...v2.0.0-rc.66) (2024-12-13)

### Bug Fixes

- **plugin-sass-palette:** fix module injecting ([356e1a2](https://github.com/vuepress/ecosystem/commit/356e1a2b59ee58c8217792cdad2800fc8bfce167))

### Features

- **plugin-pwa:** improve pwa support ([#301](https://github.com/vuepress/ecosystem/issues/301)) ([487d8c4](https://github.com/vuepress/ecosystem/commit/487d8c45a965dee9234e581d95bcc98c1a8cca86))
- **plugin-sass-palette:** support vite6 ([5a081ff](https://github.com/vuepress/ecosystem/commit/5a081fff1d98e137b8ec6f81354d14589950308b))

# [2.0.0-rc.65](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.64...v2.0.0-rc.65) (2024-12-09)

### Bug Fixes

- **helper:** `.sr-only` clip ([#297](https://github.com/vuepress/ecosystem/issues/297)) ([0c79df6](https://github.com/vuepress/ecosystem/commit/0c79df69d29644e78438e2e92cc17773f915b081))
- **plugin-slimsearch:** fix hotkey without suggestions, close [#298](https://github.com/vuepress/ecosystem/issues/298) ([51373fd](https://github.com/vuepress/ecosystem/commit/51373fd00c05b404ec1da09b6f8046680d0c2317))

# [2.0.0-rc.64](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.63...v2.0.0-rc.64) (2024-12-07)

### Bug Fixes

- **plugin-docsearch:** fix broken types, close [#296](https://github.com/vuepress/ecosystem/issues/296) ([9b5f904](https://github.com/vuepress/ecosystem/commit/9b5f90452ebe3d179ead3e3fffe28742a168e590))
- **plugin-theme-data:** fix themeLocaleData type ([dbf0e3d](https://github.com/vuepress/ecosystem/commit/dbf0e3d2292acb411a877b1b04f825d351f0dd6d))

# [2.0.0-rc.63](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.62...v2.0.0-rc.63) (2024-12-06)

**Note:** Version bump only for package @vuepress/ecosystem

# [2.0.0-rc.62](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.61...v2.0.0-rc.62) (2024-12-06)

### Bug Fixes

- **create-vuepress:** prevent navbar overlap in blog template ([#294](https://github.com/vuepress/ecosystem/issues/294)) ([c806fb8](https://github.com/vuepress/ecosystem/commit/c806fb8ecaf582c030a9c8f90de298473495c4a0))

### Features

- **helper:** add sr-only style ([04b856d](https://github.com/vuepress/ecosystem/commit/04b856deffe8beb3e1b6d42e2a760013eafeea55))
- **plugin-git:** improve commits parsing and optimize plugins ([#292](https://github.com/vuepress/ecosystem/issues/292)) ([a0241c4](https://github.com/vuepress/ecosystem/commit/a0241c4292fc7580c2a5a755d44d7f5df0050e54))
- **plugin-markdown-hint:** add plugin exports ([8e2aafe](https://github.com/vuepress/ecosystem/commit/8e2aafe6a2fdd8eec6bd16e50e2b8b41bba62d4c))

# [2.0.0-rc.61](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.60...v2.0.0-rc.61) (2024-11-23)

### Features

- add slimsearch plugin ([#288](https://github.com/vuepress/ecosystem/issues/288)) ([513bca7](https://github.com/vuepress/ecosystem/commit/513bca75d9f8d4e48a0876815adf64493e80c200))
- **helper:** add env helpers ([13daf7e](https://github.com/vuepress/ecosystem/commit/13daf7efbdc34fae2f1287bfcff40d3858660172))
- **helper:** ensure fallback exists in getLocaleConfig ([9648e50](https://github.com/vuepress/ecosystem/commit/9648e507125fd7b70ee51b7db05bcacdce0ebcbc))

# [2.0.0-rc.60](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.58...v2.0.0-rc.60) (2024-11-06)

### Features

- **plugin-git:** add collect of co-authors ([#285](https://github.com/vuepress/ecosystem/issues/285)) ([448d845](https://github.com/vuepress/ecosystem/commit/448d845bc17fefc8943be7103cca653c256fb7fb))
- **plugin-git:** improve performance and tweaks options ([#287](https://github.com/vuepress/ecosystem/issues/287)) ([51b793b](https://github.com/vuepress/ecosystem/commit/51b793bd38007a806c25a4261d09f36985b16aa7))
- **plugin-git:** support changelog and improve performance ([#283](https://github.com/vuepress/ecosystem/issues/283)) ([b526b8c](https://github.com/vuepress/ecosystem/commit/b526b8c330e77589d688758cf03d8ded6d9b1d29))

# [2.0.0-rc.58](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.57...v2.0.0-rc.58) (2024-10-25)

### Features

- **plugin-markdown-tab:** improve fallback color when using shiki ([f6dec37](https://github.com/vuepress/ecosystem/commit/f6dec372f992d5f31cfb615b32b7ce3a53bca00d))

### Reverts

- "fix(plugin-sass-palette): avoid using [@import](https://github.com/import) ([#281](https://github.com/vuepress/ecosystem/issues/281))" ([129bee7](https://github.com/vuepress/ecosystem/commit/129bee7159badaefdb3d5627db247a55d3d20403))

# [2.0.0-rc.57](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.56...v2.0.0-rc.57) (2024-10-24)

### Bug Fixes

- **plugin-sass-palette:** avoid using [@import](https://github.com/import) ([#281](https://github.com/vuepress/ecosystem/issues/281)) ([cc66ae1](https://github.com/vuepress/ecosystem/commit/cc66ae189a5a9d50bb1b1db619730ec692989e52))

### Features

- add plugin-markdown-ext ([#278](https://github.com/vuepress/ecosystem/issues/278)) ([9734a37](https://github.com/vuepress/ecosystem/commit/9734a373f5eb159164369577e78668d0e928f403))
- add plugin-markdown-include ([#280](https://github.com/vuepress/ecosystem/issues/280)) ([c9534f2](https://github.com/vuepress/ecosystem/commit/c9534f27a77b826c1db83284c578301012e6ac90))
- add plugin-markdown-stylize ([#279](https://github.com/vuepress/ecosystem/issues/279)) ([6c24c50](https://github.com/vuepress/ecosystem/commit/6c24c50f1306a06000fab28575814715aa1b50e1))
- **plugin-markdown-ext:** add styles for footnote and tasklist ([4171e82](https://github.com/vuepress/ecosystem/commit/4171e82a806049ef0667794311a395889aebd716))

# [2.0.0-rc.56](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.55...v2.0.0-rc.56) (2024-10-21)

### Features

- bump deps and avoid using [@import](https://github.com/import) ([#276](https://github.com/vuepress/ecosystem/issues/276)) ([1e57813](https://github.com/vuepress/ecosystem/commit/1e57813485998670eb2e0c8ba6edb8775475bc51))
- **plugin-markdown-hint:** improve hint outlook ([2feb22a](https://github.com/vuepress/ecosystem/commit/2feb22aed742f5a09ab24a059b200db083b1fc7e))

# [2.0.0-rc.55](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.54...v2.0.0-rc.55) (2024-10-13)

### Features

- **plugin-markdown-hint:** add inline rendering support for title ([#274](https://github.com/vuepress/ecosystem/issues/274)) ([7ea981f](https://github.com/vuepress/ecosystem/commit/7ea981f6f2d57efcaca9445ea008c08fdce66280))

# [2.0.0-rc.54](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.53...v2.0.0-rc.54) (2024-10-10)

### Bug Fixes

- **create-vuepress:** add missing peer, close [#272](https://github.com/vuepress/ecosystem/issues/272) ([94f1071](https://github.com/vuepress/ecosystem/commit/94f107170803dc1d1c3a525ab21df615c70a5d5e))

# [2.0.0-rc.53](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.52...v2.0.0-rc.53) (2024-09-30)

### Bug Fixes

- **plugin-comment:** fix rollup config ([7ba0244](https://github.com/vuepress/ecosystem/commit/7ba0244ba39ab3abcf0eaf01bd2b98e3a7c3ca57))

# [2.0.0-rc.52](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.51...v2.0.0-rc.52) (2024-09-30)

### Bug Fixes

- **plugin-comment:** add missing style import for Waline ([f976a5c](https://github.com/vuepress/ecosystem/commit/f976a5ca619f0e870e40f7ef87b0b83d199b3e20))
- **plugin-markdown-math:** improve font-size in katex ([4add5f1](https://github.com/vuepress/ecosystem/commit/4add5f14a18a83d352419cd2d3863beb5434fb97))
- **plugin-markdown-math:** prevent scrollbar with mathjax ([c73b86f](https://github.com/vuepress/ecosystem/commit/c73b86f684605fede21b0879c4826baaf2d37bbb))
- **plugin-pwa:** fix config file ([4295c5d](https://github.com/vuepress/ecosystem/commit/4295c5d2bd8e64a51916909337eb9597ef9befb3))
- **plugin-redirect:** respect config option from command line ([790731a](https://github.com/vuepress/ecosystem/commit/790731aafa31a4aa68b720632d2f33453e18bfab))
- **plugin-rtl:** add missing client entry ([da8be48](https://github.com/vuepress/ecosystem/commit/da8be487d81b8b0c5c4e7c5ed455c63667efe369))
- **plugin-rtl:** fix client imports ([39b43f1](https://github.com/vuepress/ecosystem/commit/39b43f10cdef760708575e360ed643fda6a9ba95))

### Features

- **helper:** improve header anchor normalize ([ef2c444](https://github.com/vuepress/ecosystem/commit/ef2c444dd432b89dd49655e11bd678f3d73400bd))
- **helper:** sync mergeViteConfig with vite ([6e17c80](https://github.com/vuepress/ecosystem/commit/6e17c809daf6cd5f633051fbd29b1988e14e82df))
- **plugin-copyright:** provide composables ([a9b6e98](https://github.com/vuepress/ecosystem/commit/a9b6e98ac9300c9a485cb317afb050b0a3e4d9eb))
- **plugin-feed:** add app as second argument in getter ([08dbf87](https://github.com/vuepress/ecosystem/commit/08dbf87df02cd9764bfe09d9316dba9872411254))
- **plugin-markdown-hint:** improve hint container outlook ([#264](https://github.com/vuepress/ecosystem/issues/264)) ([340fff5](https://github.com/vuepress/ecosystem/commit/340fff5ced3f720f2d6204a230ed320031f9faa9))
- **plugin-markdown-math:** add macros option for katex by default, close [#261](https://github.com/vuepress/ecosystem/issues/261) ([c5568ca](https://github.com/vuepress/ecosystem/commit/c5568ca84ed82e05407a38423b900c7782769073))
- **plugin-markdown-tab:** provide client entry ([a1ed50b](https://github.com/vuepress/ecosystem/commit/a1ed50bb738bb8b510a1471c797ffc5d8731f683))
- **plugin-pwa:** improve style tree shaking ([aed3060](https://github.com/vuepress/ecosystem/commit/aed3060c104b872cd6f337202abd36090648faac))
- **plugin-pwa:** prevent defining variables ([ec0d8d0](https://github.com/vuepress/ecosystem/commit/ec0d8d0cc5223b90b53c337079a1a1c5d5dbbf2b))
- **plugin-redirect:** reduce runtime size ([#268](https://github.com/vuepress/ecosystem/issues/268)) ([1adfab9](https://github.com/vuepress/ecosystem/commit/1adfab9dcf5589dd391c387aa46930b836941941))
- **plugin-rtl:** provide composables ([3d0e4a1](https://github.com/vuepress/ecosystem/commit/3d0e4a18263a9daa0a2b49b1d40fccc219357997))
- use rollup to bundle files ([#267](https://github.com/vuepress/ecosystem/issues/267)) ([164252d](https://github.com/vuepress/ecosystem/commit/164252d350b73a9d6d7cbe0e713be4ee2be47c08))

# [2.0.0-rc.51](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.50...v2.0.0-rc.51) (2024-09-23)

### Features

- **plugin-redirect:** add remember my choice, close [#253](https://github.com/vuepress/ecosystem/issues/253) ([#259](https://github.com/vuepress/ecosystem/issues/259)) ([8805d9c](https://github.com/vuepress/ecosystem/commit/8805d9c95611facabc3c02cb50d6ee9dafdac852))
- **plugin-sass-palette:** remove variables staring with underscore in generator ([f329800](https://github.com/vuepress/ecosystem/commit/f329800e357e5a27eb1107252977dd98b29affed))

# [2.0.0-rc.50](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.49...v2.0.0-rc.50) (2024-09-23)

**Note:** Version bump only for package @vuepress/ecosystem

# [2.0.0-rc.49](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.48...v2.0.0-rc.49) (2024-09-23)

### Bug Fixes

- **plugin-markdown-math:** incorrect import css path ([#256](https://github.com/vuepress/ecosystem/issues/256)) ([4e61424](https://github.com/vuepress/ecosystem/commit/4e6142496e2e80472d377d58cfbf538e5a51a981))

### Features

- **plugin-prismjs:** improve highlight color generation ([492cd27](https://github.com/vuepress/ecosystem/commit/492cd2746821e1e3554f8a46de14042c107bb68b))

# [2.0.0-rc.48](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.47...v2.0.0-rc.48) (2024-09-22)

### Bug Fixes

- **plugin-revealjs:** fix embed mode and keyboard events ([5d98506](https://github.com/vuepress/ecosystem/commit/5d985061c232037dc48329e3b8ce28ba15f75e1d))

# [2.0.0-rc.47](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.46...v2.0.0-rc.47) (2024-09-22)

### Bug Fixes

- **plugin-comment:** avoid resolving issues in pnpm ([2e319fe](https://github.com/vuepress/ecosystem/commit/2e319fe75f67419321372c1931419030fa227e1c))
- **theme-default:** fix hero action button color ([12a8d5d](https://github.com/vuepress/ecosystem/commit/12a8d5dc44198f58999c6ad88c750c775aba4950))

### Features

- add plugin-markdown-tab ([#250](https://github.com/vuepress/ecosystem/issues/250)) ([49ea97c](https://github.com/vuepress/ecosystem/commit/49ea97cf10f07ad3e20b2528d17efc3b6576ac7a))
- add plugin-revealjs ([#251](https://github.com/vuepress/ecosystem/issues/251)) ([253b959](https://github.com/vuepress/ecosystem/commit/253b959cca19fd8ef9eff5d90f21a147c916899a))
- **plugin-docsearch:** improve search box appearance ([5282d3b](https://github.com/vuepress/ecosystem/commit/5282d3b3c5ca63170d2c915e76054cb326c00e11))
- **plugin-markdown-hint:** toggle all details block open before print ([4cb99de](https://github.com/vuepress/ecosystem/commit/4cb99dee940441d030d23d92bf9c6749678e3cd6))
- **plugin-redirect:** appear target language first ([4ca960a](https://github.com/vuepress/ecosystem/commit/4ca960a90de9dce54c2b45038eec11e3fe9e5d7e))

# [2.0.0-rc.46](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.45...v2.0.0-rc.46) (2024-09-20)

### Bug Fixes

- apply code font color, close [#248](https://github.com/vuepress/ecosystem/issues/248) ([7cc5746](https://github.com/vuepress/ecosystem/commit/7cc574699fe14592a46cc555dcf6cd7eac581274))
- **plugin-markdown-math:** correct client config file path ([b7ab87b](https://github.com/vuepress/ecosystem/commit/b7ab87b954d40036b3ceae05f645191a4dc571d1))
- **plugin-shiki:** correctly fallback code font color, close [#248](https://github.com/vuepress/ecosystem/issues/248) ([65f048a](https://github.com/vuepress/ecosystem/commit/65f048abad917798d8cd9b53e67ab5894077b08b))
- **theme-default:** fix invalid component ([ea29e2d](https://github.com/vuepress/ecosystem/commit/ea29e2d6c24fcabc5c887a0f344c85da1d5fc05d))

### Features

- **helper:** add LoadingIcon and useDarkmode ([06584ba](https://github.com/vuepress/ecosystem/commit/06584bacd6566d1109bdc1fe19afe4948ba2ba86))
- **helper:** improve normalize ([5c7a902](https://github.com/vuepress/ecosystem/commit/5c7a9028a52d61d58f346c3f9857bd2bd7be9432))
- **plugin-comment:** import LoadingIcon from helper ([4476698](https://github.com/vuepress/ecosystem/commit/447669834e94df1710e589b7af93f56dac226508))
- **theme-default:** improve palette ([36db48e](https://github.com/vuepress/ecosystem/commit/36db48ec46312c2777edb32785ed0a29ef3fc704))

# [2.0.0-rc.45](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.44...v2.0.0-rc.45) (2024-09-20)

### Bug Fixes

- fix style injection in highlighter ([45074ab](https://github.com/vuepress/ecosystem/commit/45074ab869bb3534c626e42b1508ad96e540b9e4))
- **helper:** fix grey text color ([f804b9b](https://github.com/vuepress/ecosystem/commit/f804b9b2cdf7e9ba1b86928973f52e8923b69963))
- **helper:** fix table style normalize ([7bf684d](https://github.com/vuepress/ecosystem/commit/7bf684dd46fc9052e1af018b5f7924fc4e3c308f))
- **helper:** improve code text contrast ([bbddb62](https://github.com/vuepress/ecosystem/commit/bbddb62e98899d2857e2ee3e1cac33dc533775f0))
- **plugin-prismjs:** fix color converting ([7215129](https://github.com/vuepress/ecosystem/commit/72151298b52e6465cf6bb30391d8b03a6c6deb23))
- **theme-default:** fix build template color ([4a22f47](https://github.com/vuepress/ecosystem/commit/4a22f471d4674fee73d02c13d529e6b537e96d65))

### Features

- **plugin-markdown-hint:** add injectStyles option ([0e833ee](https://github.com/vuepress/ecosystem/commit/0e833ee17a4f574a9f695202d878bff5dfadbc98))
- **plugin-markdown-hint:** rebuild styles ([3b08611](https://github.com/vuepress/ecosystem/commit/3b08611963bf63e21fafa6721557d95f3e4f8ed2))
- **theme-default:** improve badge appearance ([37b13ad](https://github.com/vuepress/ecosystem/commit/37b13adcb716a12e9b488c5e42439940f9a33c1f))
- **theme-default:** improve page nav hover color ([b067739](https://github.com/vuepress/ecosystem/commit/b06773932a72c657d52aa46d4c56b93916851660))

# [2.0.0-rc.44](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.43...v2.0.0-rc.44) (2024-09-18)

### Bug Fixes

- fix css variables ([07bdc57](https://github.com/vuepress/ecosystem/commit/07bdc57f834b3677f34ec59a5585dd47f5112c9f))
- **theme-default:** improve control colors ([89d95d2](https://github.com/vuepress/ecosystem/commit/89d95d2b98c8c3ad062be0d2d61b2e2b319b2577))
- use modern api by default for vite bundler ([7c2e8e9](https://github.com/vuepress/ecosystem/commit/7c2e8e9557c562d521cc21661271fdea6ee0e206))

### Features

- add disable option for highlighter line-number option and unify words ([158f7ca](https://github.com/vuepress/ecosystem/commit/158f7cae213439ba970af3ce409a7a52c72af5af))
- add support `collapsed-lines` for code highlighters ([#246](https://github.com/vuepress/ecosystem/issues/246)) ([c0f70e4](https://github.com/vuepress/ecosystem/commit/c0f70e43e0fd76db5fe2f1e8b17713db0110ca72))
- improve default normalize with guideline ([f239706](https://github.com/vuepress/ecosystem/commit/f2397065a50508a05fc28a94500c301111999ee5))

# [2.0.0-rc.43](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.42...v2.0.0-rc.43) (2024-09-12)

### Bug Fixes

- **create-vuepress:** bump deps ([8e22450](https://github.com/vuepress/ecosystem/commit/8e224509d14cdbd137eeb4bfe626b3cee8e69b9b))
- fix code and table color normalize, close [#243](https://github.com/vuepress/ecosystem/issues/243) ([bbd69e0](https://github.com/vuepress/ecosystem/commit/bbd69e053c15cda1b14837ad64ac6da4e827ff8d))
- **plugin-catalog:** fix catalog style ([8411b00](https://github.com/vuepress/ecosystem/commit/8411b009c69922913ad287e87395e880ace17ed5))
- **plugin-sass-palette:** remove dark-selector config ([bce3404](https://github.com/vuepress/ecosystem/commit/bce34041cbffce8ddaebbb9e7338b5513dee3359))
- **theme-default:** fix darkmode text color ([a469300](https://github.com/vuepress/ecosystem/commit/a469300ea68d90ff8b4613c8b144210b7d731e5b))
- **theme-default:** fix types of navbar link ([#242](https://github.com/vuepress/ecosystem/issues/242)) ([f98101d](https://github.com/vuepress/ecosystem/commit/f98101d62a0e8e352b16d808280c2b7a793ef692))

### Features

- improve palette defaults ([76a28d5](https://github.com/vuepress/ecosystem/commit/76a28d5cb5c8c6b41930c33463002506583685f9))
- make sass optional and support sass-embedded ([#231](https://github.com/vuepress/ecosystem/issues/231)) ([cce614b](https://github.com/vuepress/ecosystem/commit/cce614b8ce45662aa96d38ab09ca0e8fbbd30f4b))
- **plugin-docsearch:** make palette built-in ([0e8e50e](https://github.com/vuepress/ecosystem/commit/0e8e50e94f121e9ecd8d60f9f7fe48bccd95ac40))
- **plugin-git:** add `transformContributors` options ([d431dc4](https://github.com/vuepress/ecosystem/commit/d431dc460df18b386dbff9edff27374618edf150))
- **plugin-markdown-image:** remove lightmodeSelector and darkmodeSelector ([16dfaa2](https://github.com/vuepress/ecosystem/commit/16dfaa2fbb7fbc0e4728434267e427a87bf54b7a))

# [2.0.0-rc.42](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.41...v2.0.0-rc.42) (2024-08-22)

### Bug Fixes

- **copy-code:** ignoreSelector dose not work ([#233](https://github.com/vuepress/ecosystem/issues/233)) ([df7f5b9](https://github.com/vuepress/ecosystem/commit/df7f5b95a78fdcb1ce6b75fd8d5f775d6812480c))

### Features

- add plugin-markdown-hint ([#239](https://github.com/vuepress/ecosystem/issues/239)) ([ed9d06f](https://github.com/vuepress/ecosystem/commit/ed9d06fe4700b522c0522132050ec50648ff8c5c))
- init guidelines ([#198](https://github.com/vuepress/ecosystem/issues/198)) ([e8258c1](https://github.com/vuepress/ecosystem/commit/e8258c1b663ad218b1607a2619c02fccaf7d9831))

# [2.0.0-rc.41](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.40...v2.0.0-rc.41) (2024-08-14)

### Bug Fixes

- correct spelling in RTL implementation ([#235](https://github.com/vuepress/ecosystem/issues/235)) ([726d4a3](https://github.com/vuepress/ecosystem/commit/726d4a3828e4221af58e5ecddb0b054b314a51ff))
- improve code highlight style, close [#222](https://github.com/vuepress/ecosystem/issues/222), [#223](https://github.com/vuepress/ecosystem/issues/223) ([#226](https://github.com/vuepress/ecosystem/issues/226)) ([2a4768d](https://github.com/vuepress/ecosystem/commit/2a4768d1391b22570190d39a0a1a7730fc752e58))
- **plugin-docsearch:** fix keydown event, close [#227](https://github.com/vuepress/ecosystem/issues/227) ([d9f6f0a](https://github.com/vuepress/ecosystem/commit/d9f6f0a22c66bf65f359573723bcce534254dd1c))

### Features

- **plugin-cache:** add support for disable cache in CI env ([#220](https://github.com/vuepress/ecosystem/issues/220)) ([b36bf40](https://github.com/vuepress/ecosystem/commit/b36bf4047bcb4980d62c96c232a4d55bcbc4eef4))

# [2.0.0-rc.40](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.39...v2.0.0-rc.40) (2024-07-24)

### Bug Fixes

- fix lineNumbers style not working ([61e8df9](https://github.com/vuepress/ecosystem/commit/61e8df943604759dd299c3192095e8b52a40eb06))
- **plugin-shiki:** refine css variables and allow overriding default code block color ([201db1d](https://github.com/vuepress/ecosystem/commit/201db1d4b8a057bba9e774a276a3eec2323c3675))

# [2.0.0-rc.39](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.38...v2.0.0-rc.39) (2024-07-19)

### Bug Fixes

- **highlighter-helper:** fix code block style ([4db9133](https://github.com/vuepress/ecosystem/commit/4db9133ffcbf9a2a2033616333785aeaaedccddc))
- **plugin-docsearch:** fix base issue ([7e56412](https://github.com/vuepress/ecosystem/commit/7e56412a1b21bb3974668230496708a5bd6d71fe))
- **plugin-prismjs:** fix scss variable ([f9dcfcf](https://github.com/vuepress/ecosystem/commit/f9dcfcf90fc85974fb86ba70409ca8be8d9da941))
- **plugin-prismjs:** unify word highlight option name ([6b48402](https://github.com/vuepress/ecosystem/commit/6b48402a3ec501238e4f77a6db186298a8791185))
- **theme-default:** fix code highlight color ([c9a5fc2](https://github.com/vuepress/ecosystem/commit/c9a5fc20f505ad90fcef33a2d316534e1267feff))
- **theme-default:** hide mixed-decls warnings for vite ([37211b2](https://github.com/vuepress/ecosystem/commit/37211b2892bf90f96d9a258de9722e91a15c4679))

### Features

- add cache plugin ([#209](https://github.com/vuepress/ecosystem/issues/209)) ([7e04cee](https://github.com/vuepress/ecosystem/commit/7e04cee1cdfd5d797fc74cb3fe2595b4851894b3))
- **helper:** improve body normalize ([adfa670](https://github.com/vuepress/ecosystem/commit/adfa6707c64a7c8f81a2706d51927ddf36e14d27))
- **helper:** improve normalize with motion reduce ([29058bc](https://github.com/vuepress/ecosystem/commit/29058bc9471700f590753a553135a5288833fac8))
- make styles built-in for highlighter plugins ([#217](https://github.com/vuepress/ecosystem/issues/217)) ([25e1ea2](https://github.com/vuepress/ecosystem/commit/25e1ea2c755bb7858b397a93982d6b92ec8d18c5))

# [2.0.0-rc.38](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.37...v2.0.0-rc.38) (2024-07-13)

### Bug Fixes

- **theme-default:** disable sass deprecations for webpack ([28e1110](https://github.com/vuepress/ecosystem/commit/28e1110066bbafe568d3b9cc09098cbb158c210d))
- **theme-default:** fix incorrect 404 page layout, close [#207](https://github.com/vuepress/ecosystem/issues/207) ([#213](https://github.com/vuepress/ecosystem/issues/213)) ([c7c9a72](https://github.com/vuepress/ecosystem/commit/c7c9a72e65a3f492a9d799836695ce2173a1566b))
- **theme-default:** fix incorrect code notation diff layout, close [#212](https://github.com/vuepress/ecosystem/issues/212) ([#214](https://github.com/vuepress/ecosystem/issues/214)) ([983ad4a](https://github.com/vuepress/ecosystem/commit/983ad4aa04e47131cee4d898a939a2af880b2050))

### Features

- **create-vuepress:** use @inquirer/prompts ([984b53a](https://github.com/vuepress/ecosystem/commit/984b53ab97bd5936f09f488a97dc79f590a45fde))
- **plugin-shiki:** rename `getHighlighter` to `createHighlighter` ([#208](https://github.com/vuepress/ecosystem/issues/208)) ([bb739df](https://github.com/vuepress/ecosystem/commit/bb739dfa0893bc8a46d9e40000f43eef28be856b))

### Performance Improvements

- **plugin-shiki:** improve logging when language is not available ([#215](https://github.com/vuepress/ecosystem/issues/215)) ([b84ce08](https://github.com/vuepress/ecosystem/commit/b84ce08df9c72dc56fabb8790afc192bc45abfda))

# [2.0.0-rc.37](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.36...v2.0.0-rc.37) (2024-06-21)

**Note:** Version bump only for package @vuepress/ecosystem

# [2.0.0-rc.36](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.35...v2.0.0-rc.36) (2024-06-18)

### Bug Fixes

- **theme-default:** fix transition for `<kbd>`, `<hr>` and `<blockquote>`, close [#203](https://github.com/vuepress/ecosystem/issues/203) ([#205](https://github.com/vuepress/ecosystem/issues/205)) ([69a07dc](https://github.com/vuepress/ecosystem/commit/69a07dcc445e3e555c52fb7852cb3270cd383702))
- **theme-default:** fix alias with vite ([ba09b87](https://github.com/vuepress/ecosystem/commit/ba09b873cb525af4494d5b42663dee3e97b85bbe))
- **theme-default:** fix sidebar selector ([0a29075](https://github.com/vuepress/ecosystem/commit/0a29075388cb435e5f95d25dc1b54abbcd343d9a))

### Features

- add support for highlight whitespace ([#204](https://github.com/vuepress/ecosystem/issues/204)) ([b91d04e](https://github.com/vuepress/ecosystem/commit/b91d04e5cc44adcff7405f2cdc14c4b9a6d9834d))
- add support for word highlight ([#201](https://github.com/vuepress/ecosystem/issues/201)) ([6f37277](https://github.com/vuepress/ecosystem/commit/6f372774488f79e8570e1d8b4b1e26a5744be807))
- **create-vuepress:** use optional peers to ensure version is up-to-date ([e8da8b8](https://github.com/vuepress/ecosystem/commit/e8da8b81a9b515e4a5b0838468be78724ffe2120))
- **theme-default:** improve sidebar headers ([#196](https://github.com/vuepress/ecosystem/issues/196)) ([c39e4e4](https://github.com/vuepress/ecosystem/commit/c39e4e450c64e05c3939f866f56474cb83722b2c))

# [2.0.0-rc.35](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.34...v2.0.0-rc.35) (2024-06-05)

### Bug Fixes

- **theme-default:** fix client config file import ([e5dcba2](https://github.com/vuepress/ecosystem/commit/e5dcba2c1ad03ef3083fcfc3bcc8d0105793f270))

### Features

- **theme-default:** improve prev/next links config and auto detection ([#195](https://github.com/vuepress/ecosystem/issues/195)) ([e50f8ca](https://github.com/vuepress/ecosystem/commit/e50f8ca8a9bf1e7e39ba86bec8ca0f9270ecf432))

# [2.0.0-rc.34](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.33...v2.0.0-rc.34) (2024-06-04)

### Bug Fixes

- **theme-default:** fix h2 normalize, close [#190](https://github.com/vuepress/ecosystem/issues/190) ([03646b9](https://github.com/vuepress/ecosystem/commit/03646b9c2a6477af71ec493dc583ccf4ea7fd52a))

### Features

- extract lineNumbers plugin to @vuepress/highlighter-helper ([#193](https://github.com/vuepress/ecosystem/issues/193)) ([969a744](https://github.com/vuepress/ecosystem/commit/969a744155f9e37f05ce52e61537e65b757d5649))
- **helper:** add `getHeaders()` ([#189](https://github.com/vuepress/ecosystem/issues/189)) ([421fece](https://github.com/vuepress/ecosystem/commit/421fece35335278b6c77af636b4a3d200b1104ea))
- **plugin-comment:** export use apis ([6ac961f](https://github.com/vuepress/ecosystem/commit/6ac961f33f8211b01938323588faa49757d74516))
- **plugin-photo-swipe:** support download and fullscreen option, close [#185](https://github.com/vuepress/ecosystem/issues/185) ([#192](https://github.com/vuepress/ecosystem/issues/192)) ([ce49954](https://github.com/vuepress/ecosystem/commit/ce499542f45526039b108070914b7373e90e1887))

# [2.0.0-rc.33](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.32...v2.0.0-rc.33) (2024-05-30)

### Bug Fixes

- **plugin-copy-code:** copy button render incorrectly in Safari ([#165](https://github.com/vuepress/ecosystem/issues/165)) ([6008e9c](https://github.com/vuepress/ecosystem/commit/6008e9c25a276ec468c69e92850e266a5a404828))
- **theme-default:** code block line number misalignment in Safari ([#164](https://github.com/vuepress/ecosystem/issues/164)) ([16f9024](https://github.com/vuepress/ecosystem/commit/16f902491137a9fdcb44d68fe66eae0aeb992023))
- **theme-default:** fix arrow style ([bb0025c](https://github.com/vuepress/ecosystem/commit/bb0025ca54505fd2c4bf9ebbeb91e3f1ff12f36a))
- **theme-default:** fix h2 border color ([7833fb0](https://github.com/vuepress/ecosystem/commit/7833fb0c1da495dcd362e6c3550d4e09e409930a))
- **theme-default:** fix language dropdown, close [#160](https://github.com/vuepress/ecosystem/issues/160) ([199c266](https://github.com/vuepress/ecosystem/commit/199c2662762e0e2ffe43529f219299ce5aadba2f))
- **theme-default:** fix normalize style import ([d0c626a](https://github.com/vuepress/ecosystem/commit/d0c626acb07d9182006160f4c1d910af7279c296))
- **theme-default:** fix shiki code block style ([b20360a](https://github.com/vuepress/ecosystem/commit/b20360a24edfeb8336749002c9b86d6f1ca21d75))

### Features

- add `:line-numbers=number` supports ([#161](https://github.com/vuepress/ecosystem/issues/161)) ([a0a7288](https://github.com/vuepress/ecosystem/commit/a0a7288e64fa74ee82a0479d7d94e902495d82bf))
- add `shiki`/`prismjs` class names to differentiate highlight plugins ([#181](https://github.com/vuepress/ecosystem/issues/181)) ([0ef4c98](https://github.com/vuepress/ecosystem/commit/0ef4c98abed7dc52d0a44753c78c2c132db0897b))
- **helper:** add normalize.css ([#158](https://github.com/vuepress/ecosystem/issues/158)) ([47b9007](https://github.com/vuepress/ecosystem/commit/47b9007b6f1c9d08d96e255bb2c9e10f964881e0))
- **helper:** normalize tab-size in pre ([4867254](https://github.com/vuepress/ecosystem/commit/486725428a95ead5ffd3f99ae14c0cb2037f284c))
- **plugin-catalog:** improve catalog heading ([97354a2](https://github.com/vuepress/ecosystem/commit/97354a2c4fe3540beb11f8d56353e5ddc9ff9ee7))
- **plugin-prismjs:** add `prismjs` classname to `<pre>` ([#167](https://github.com/vuepress/ecosystem/issues/167)) ([2ac6c53](https://github.com/vuepress/ecosystem/commit/2ac6c53a2981a6665bde7c37593b705ee40b05b6))
- **plugin-shiki:** add langAlias option ([#178](https://github.com/vuepress/ecosystem/issues/178)) ([f11014a](https://github.com/vuepress/ecosystem/commit/f11014a8a970d6bb701065382fca41e8aa179865))
- **plugin-shiki:** export bundled languages and their names and improve performance ([#163](https://github.com/vuepress/ecosystem/issues/163)) ([812f7e7](https://github.com/vuepress/ecosystem/commit/812f7e7f9c995fcddc8136add785aa8d99630e1e))
- **plugin-shiki:** move `<pre>` `style` attr to `preWrapper` ([#166](https://github.com/vuepress/ecosystem/issues/166)) ([3942641](https://github.com/vuepress/ecosystem/commit/3942641fab33b2e7520ad58d906ffb0070c3ec9e))
- **theme-default:** support prefix in navbar and sidebar ([#173](https://github.com/vuepress/ecosystem/issues/173)) ([991a161](https://github.com/vuepress/ecosystem/commit/991a1611eb99a7b0f5b7ccaa76d4c0486046f252))

### Performance Improvements

- move the `<pre>` extra attribute to `preWrapper` ([#162](https://github.com/vuepress/ecosystem/issues/162)) ([d0bc473](https://github.com/vuepress/ecosystem/commit/d0bc4730481e12eaa24e82cba70df94a6ead2fbb))

# [2.0.0-rc.32](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.31...v2.0.0-rc.32) (2024-05-27)

### Bug Fixes

- fix preWrapper plugin ([#157](https://github.com/vuepress/ecosystem/issues/157)) ([28359b9](https://github.com/vuepress/ecosystem/commit/28359b95181ef0961ea8e5e0058319615f0a5f67))

# [2.0.0-rc.31](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.30...v2.0.0-rc.31) (2024-05-27)

### Bug Fixes

- **plugin-markdown-math:** fix mathjax custom element ([11557f1](https://github.com/vuepress/ecosystem/commit/11557f191d9133ce9589f4ace10d4c24f9fb02f2))
- **theme-default:** fix externalLinkIcon, close [#153](https://github.com/vuepress/ecosystem/issues/153) ([82136e8](https://github.com/vuepress/ecosystem/commit/82136e863f73335ab5c3038b9402b967c783bb33))
- **theme-default:** fix scss module with webpack ([4cd3c3c](https://github.com/vuepress/ecosystem/commit/4cd3c3c2ef690653571a737026a54ce573cf3974))

### Features

- improve types ([#149](https://github.com/vuepress/ecosystem/issues/149)) ([ac8c497](https://github.com/vuepress/ecosystem/commit/ac8c4974b9bb6c570b5a6c0711e5888e14497ea7))
- migrate the `codePlugin` from `@vuepress/markdown` to `plugin-shiki` and `plugin-prismjs` ([#137](https://github.com/vuepress/ecosystem/issues/137)) ([49f96cf](https://github.com/vuepress/ecosystem/commit/49f96cfe5f2f43f6c5346164e4c96df2388b7887))
- **plugin-copy-code:** add `ignoreSelector` and `transform` options ([#155](https://github.com/vuepress/ecosystem/issues/155)) ([1cc1d97](https://github.com/vuepress/ecosystem/commit/1cc1d97f376f0436c067eede0c410216d0973020))
- support vuepress2 rc12 ([#156](https://github.com/vuepress/ecosystem/issues/156)) ([6a5b916](https://github.com/vuepress/ecosystem/commit/6a5b9161eb74eb44e40111257fdf11a616f5ee91))

# [2.0.0-rc.30](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.29...v2.0.0-rc.30) (2024-05-16)

### Bug Fixes

- **vp-update:** fix yarn berry registry command ([4298469](https://github.com/vuepress/ecosystem/commit/4298469921ea5361a8e5f6650349888286721796))

### Features

- add plugin-markdown-image ([#132](https://github.com/vuepress/ecosystem/issues/132)) ([9bdf83c](https://github.com/vuepress/ecosystem/commit/9bdf83cd20eb76025e86e71d34f199951feac89c))
- add plugin-markdown-math ([#142](https://github.com/vuepress/ecosystem/issues/142)) ([0976303](https://github.com/vuepress/ecosystem/commit/09763031654c46f8d7a531527072ff982ab3f515))
- **plugin-back-to-top:** optimize backToTop icons ([#126](https://github.com/vuepress/ecosystem/issues/126)) ([30d684e](https://github.com/vuepress/ecosystem/commit/30d684ec18aa624be7243621e805b97223e6a582))
- **plugin-docsearch:** improve search result item ([#138](https://github.com/vuepress/ecosystem/issues/138)) ([300f006](https://github.com/vuepress/ecosystem/commit/300f0061abad85925e090ede43262b7dbd5f6b2b))
- **plugin-sass-palette:** allow empty id ([#127](https://github.com/vuepress/ecosystem/issues/127)) ([407e41e](https://github.com/vuepress/ecosystem/commit/407e41ee9303dd50d4c7966d2053a1fa345e9991))
- update to latest vuepress rc ([#144](https://github.com/vuepress/ecosystem/issues/144)) ([129d05d](https://github.com/vuepress/ecosystem/commit/129d05d6d6da0565a7b443f5d2265d27a4d40893))

# [2.0.0-rc.29](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.28...v2.0.0-rc.29) (2024-05-09)

### Bug Fixes

- **plugin-notice:** wrap notice with ClientOnly ([8a54cb7](https://github.com/vuepress/ecosystem/commit/8a54cb7d6c6588cc253834e5892813798fb29e58))
- **plugin-redirect:** fix redirect modal ([d75645c](https://github.com/vuepress/ecosystem/commit/d75645c675e60de241271780c337eda7669b30a2))

# [2.0.0-rc.28](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.27...v2.0.0-rc.28) (2024-05-08)

### Bug Fixes

- **plugin-redirect:** fix direct modal, close [#105](https://github.com/vuepress/ecosystem/issues/105) ([1c29a82](https://github.com/vuepress/ecosystem/commit/1c29a829b1c6d2bdaacf898febbcc44b3f93aac1))

### Features

- add google tag manager plugin ([#118](https://github.com/vuepress/ecosystem/issues/118)) ([74abdd9](https://github.com/vuepress/ecosystem/commit/74abdd95664efc82c30bf0c79fb253e1595fea2c))
- add notice plugin ([#119](https://github.com/vuepress/ecosystem/issues/119)) ([5c3daaa](https://github.com/vuepress/ecosystem/commit/5c3daaa91cd1d0995aa2c4cb38cb6d73aff63ca1))

### Performance Improvements

- **plugin-watermark:** optimize watermark redraw when switching pages ([#117](https://github.com/vuepress/ecosystem/issues/117)) ([080fa20](https://github.com/vuepress/ecosystem/commit/080fa2050311895f5b2fdd815ccbdbaf62619eda))

# [2.0.0-rc.27](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.26...v2.0.0-rc.27) (2024-05-06)

### Bug Fixes

- **plugin-feed:** fix filter default value ([85faf13](https://github.com/vuepress/ecosystem/commit/85faf13278b39f6e7a08e5518df06349f50d3965))
- **plugin-watermark:** fix option reactivity ([5d3cdf1](https://github.com/vuepress/ecosystem/commit/5d3cdf19b0ae55e14d690f1bbc73d23ce745033c))

### Features

- `defineXXXConfig` support `MaybeRefOrGetter` options ([#112](https://github.com/vuepress/ecosystem/issues/112)) ([fca6b29](https://github.com/vuepress/ecosystem/commit/fca6b2994e52a77ae1c9b6aa2a910598f64dc09e))
- add sass-palette plugin ([#115](https://github.com/vuepress/ecosystem/issues/115)) ([cf62701](https://github.com/vuepress/ecosystem/commit/cf627013e21a8a937f5afc8cdf151fffa6ff2dde))
- init umami analytics plugin ([#116](https://github.com/vuepress/ecosystem/issues/116)) ([0e68dc5](https://github.com/vuepress/ecosystem/commit/0e68dc5f9c3fa7c3f55e9214663f7a932ff24c4d))
- init watermark plugin ([#111](https://github.com/vuepress/ecosystem/issues/111)) ([969b03b](https://github.com/vuepress/ecosystem/commit/969b03b8de534f85308fc38060932ccc0bebfd9a))

# [2.0.0-rc.26](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.25...v2.0.0-rc.26) (2024-04-21)

### Bug Fixes

- fix wrong plugin name ([d15d4aa](https://github.com/vuepress/ecosystem/commit/d15d4aa61d8e574e5aeb72618db8f4efdc66860c))

# [2.0.0-rc.25](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.24...v2.0.0-rc.25) (2024-04-17)

### Bug Fixes

- **plugin-blog:** correct page path, close [#107](https://github.com/vuepress/ecosystem/issues/107) ([5143ed5](https://github.com/vuepress/ecosystem/commit/5143ed59cd0fafb9fcfa0c6fc3595bf6ba20dc83))
- **plugin-comment:** fix Waline Pageview ([4ff7a6c](https://github.com/vuepress/ecosystem/commit/4ff7a6c29641d50bc0676698f5487203cd5e5263))
- **plugin-redirect:** fix scrollLock, close [#105](https://github.com/vuepress/ecosystem/issues/105) ([238e222](https://github.com/vuepress/ecosystem/commit/238e222ed5cd446d60a264c04658f12fe13d3d71))

# [2.0.0-rc.24](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.23...v2.0.0-rc.24) (2024-04-06)

### Bug Fixes

- **plugin-append-date:** fix peer ([7cc9865](https://github.com/vuepress/ecosystem/commit/7cc98655139846076e325291efe2830a1abb2ebc))
- **plugin-comment:** ensure comment is not externalize in ssr, close [#99](https://github.com/vuepress/ecosystem/issues/99) ([d0a0f25](https://github.com/vuepress/ecosystem/commit/d0a0f25523e3331645f18943fc9119c78bc93950))
- **plugin-comment:** fix typo in webpack comment ([7ade07d](https://github.com/vuepress/ecosystem/commit/7ade07dd9fd4d51fb1753c6ef381cc4ad34aafed))

### Features

- **plugin-back-to-top:** support safari, close [#102](https://github.com/vuepress/ecosystem/issues/102) ([5f0b85c](https://github.com/vuepress/ecosystem/commit/5f0b85cab67bb7397a973f9b64238dc6bb156d85))
- **plugin-docsearch:** support client config ([76f7952](https://github.com/vuepress/ecosystem/commit/76f7952e248be374772ae313c862ac1b599231c2))

# [2.0.0-rc.23](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.22...v2.0.0-rc.23) (2024-04-02)

### Bug Fixes

- **helper:** fix import path ([d7ece9f](https://github.com/vuepress/ecosystem/commit/d7ece9f8301ee4afa1b5d78ff0ca5c7cf62b7b86))
- **plugin-comment:** revert pageview chunk ([238fd6f](https://github.com/vuepress/ecosystem/commit/238fd6f622791990d97e7246870264d5cac43ec4))
- **theme-default:** fix PageNav relative url ([966525e](https://github.com/vuepress/ecosystem/commit/966525e63ccab141f071917f6ef649ff448897ab))

### Features

- **theme-default:** improve page meta outlook ([8ee423c](https://github.com/vuepress/ecosystem/commit/8ee423cd6fd6cfd8e12e6c4f04db295d9db0e41a))

# [2.0.0-rc.22](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.21...v2.0.0-rc.22) (2024-04-01)

### Bug Fixes

- **plugin-baidu-analytics:** fix client-side error ([#96](https://github.com/vuepress/ecosystem/issues/96)) ([7f1b5e1](https://github.com/vuepress/ecosystem/commit/7f1b5e190926ae859f8686defc3ed63f921cacf7))
- **plugin-git:** add the --follow parameter to the git log command ([#98](https://github.com/vuepress/ecosystem/issues/98)) ([bbe3222](https://github.com/vuepress/ecosystem/commit/bbe3222ec2f633257f7663d3225d11a354e289b1))
- **theme-default:** remove event listener correctly ([03e67c1](https://github.com/vuepress/ecosystem/commit/03e67c11e8388041c67fb0d5933e632db655e701))

### Features

- **plugin-git:** do not pass unneeded data to client ([520a3b6](https://github.com/vuepress/ecosystem/commit/520a3b6bc508f5103b80950ae48538676c6f996a))

# [2.0.0-rc.21](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.20...v2.0.0-rc.21) (2024-03-25)

### Bug Fixes

- **create-vuepress:** fix template link ([cb3225f](https://github.com/vuepress/ecosystem/commit/cb3225f655d0eb3012ea9735e86baacbc552ea17))

### Features

- **plugin-seo:** use excerpt content as description if present ([0aa59c8](https://github.com/vuepress/ecosystem/commit/0aa59c8f269de814e201d44f63c7fae7e0105592))
- **plugin-shiki:** add transformers option, close [#92](https://github.com/vuepress/ecosystem/issues/92) ([4cfaace](https://github.com/vuepress/ecosystem/commit/4cfaace02365d50f519c9448d840a3e3e0eec8b0))
- **theme-default:** support alt + ←→ to navigate and rebuild page nav ([424f888](https://github.com/vuepress/ecosystem/commit/424f888937f4cf61927d6bb651757dc53064c54a))

# [2.0.0-rc.20](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.19...v2.0.0-rc.20) (2024-03-11)

### Bug Fixes

- **plugin-pwa:** remove vuepress-shared ([94659a7](https://github.com/vuepress/ecosystem/commit/94659a74022d79927a554b31c12df668225c9390))

### Features

- add append-date plugin ([#88](https://github.com/vuepress/ecosystem/issues/88)) ([3fe39bc](https://github.com/vuepress/ecosystem/commit/3fe39bc4ffd60f20db3fbba2d5d69f7663eb9bdc))
- add comment plugin ([#87](https://github.com/vuepress/ecosystem/issues/87)) ([5debe9d](https://github.com/vuepress/ecosystem/commit/5debe9d28cee2213933857b900455edb1b1e0643))

# [2.0.0-rc.19](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.18...v2.0.0-rc.19) (2024-03-10)

### Bug Fixes

- **plugin-pwa:** only set viewpoint in pwa, close [#84](https://github.com/vuepress/ecosystem/issues/84) ([e84d023](https://github.com/vuepress/ecosystem/commit/e84d0235fc29b7bad211080e1c41c68e4c05e868))
- **plugin-seo:** improve twitter ([995c83f](https://github.com/vuepress/ecosystem/commit/995c83f0091339314c47f1684b6a3cb5fae9db75))
- **theme-default:** fix language dropdown, close [#85](https://github.com/vuepress/ecosystem/issues/85) ([45e8e4d](https://github.com/vuepress/ecosystem/commit/45e8e4d4f5ad0e70d6ac5a9a6fbdb0e172378019))

# [2.0.0-rc.18](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.17...v2.0.0-rc.18) (2024-02-29)

### Bug Fixes

- **plugin-redirect:** fix css variable name, close [#79](https://github.com/vuepress/ecosystem/issues/79) ([176c0e8](https://github.com/vuepress/ecosystem/commit/176c0e8e6290df0d68fac97d5e00a0b53e27f61a))
- **plugin-seo:** only generate description when page has content ([63471d3](https://github.com/vuepress/ecosystem/commit/63471d30f6d78d91889e7d4d388551a27adc6397))

# [2.0.0-rc.17](https://github.com/vuepress/ecosystem/compare/v2.0.0-ci-test.0...v2.0.0-rc.17) (2024-02-21)

### Bug Fixes

- **plugin-photo-swipe:** support frontmatter ([28f29ba](https://github.com/vuepress/ecosystem/commit/28f29ba27776123f5cc1f064653d73ca725c76eb))

### Features

- **helper:** add wait utils ([75a409a](https://github.com/vuepress/ecosystem/commit/75a409ac992ebfbb581febd4a500dc009915a8f3))
- **plugin-links-check:** add links check plugin ([082a953](https://github.com/vuepress/ecosystem/commit/082a9532226d8a6c0672a919c3e2a94811c50d8c))

# [2.0.0-rc.16](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.15...v2.0.0-rc.16) (2024-02-20)

### Bug Fixes

- **plugin-pwa:** fix style files ([7edadbf](https://github.com/vuepress/ecosystem/commit/7edadbff6073af51b27c2fb3b134add60917b471))

# [2.0.0-rc.15](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.14...v2.0.0-rc.15) (2024-02-19)

### Bug Fixes

- **plugin-copy-code:** update default css var ([503b6fd](https://github.com/vuepress/ecosystem/commit/503b6fd54a26e007edb4a7707673b3b6b767e661))
- **theme-default:** fix link active status, close [#37](https://github.com/vuepress/ecosystem/issues/37) ([506e28c](https://github.com/vuepress/ecosystem/commit/506e28c7a5c1cbbf5def5079a34e3575e2449891))
- **vp-update:** fix getRegistry ([3dda81f](https://github.com/vuepress/ecosystem/commit/3dda81f2eedfc9fcc96d588a8a5172219036db99))

### Performance Improvements

- **plugin-blog:** use original ref ([3651a7f](https://github.com/vuepress/ecosystem/commit/3651a7f91d648a4f504705768a64feb4dad8025d))

### BREAKING CHANGES

- **plugin-pwa:** rebuild plugin
- **plugin-pwa-popup**: removed

# [2.0.0-rc.14](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.13...v2.0.0-rc.14) (2024-02-08)

### Bug Fixes

- **plugin-blog:** fix hotReload, close [#62](https://github.com/vuepress/ecosystem/issues/62) ([204cf8f](https://github.com/vuepress/ecosystem/commit/204cf8f735f43902a4289432697f96bc0200e50b))
- **plugin-blog:** override existing page at startup ([a006959](https://github.com/vuepress/ecosystem/commit/a0069597d6052b4353b83291ab05d1d545719824))

### Features

- **plugin-baidu-analytics:** add plugin-baidu-analytics ([#70](https://github.com/vuepress/ecosystem/issues/70)) ([0d5810e](https://github.com/vuepress/ecosystem/commit/0d5810e3d5634c47c9d0f1132637f4e358fb2fce))

# [2.0.0-rc.13](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.12...v2.0.0-rc.13) (2024-02-06)

### Bug Fixes

- **plugin-photo-swipe:** fix styles ([69374ae](https://github.com/vuepress/ecosystem/commit/69374aeac4f0cc67ed805fb98a04334e1ff17698))

# [2.0.0-rc.12](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.11...v2.0.0-rc.12) (2024-02-06)

### Bug Fixes

- **plugin-theme-data:** fix compatibility with vuepress/client ([8f01436](https://github.com/vuepress/ecosystem/commit/8f014362a01cf3fe1fde81f3cc13481020a5cfe8))

### Features

- **create-vuepress:** use plugin-blog in blog template ([#64](https://github.com/vuepress/ecosystem/issues/64)) ([a25014e](https://github.com/vuepress/ecosystem/commit/a25014e7c17f905db88e6e39de8f036f67cb860a))
- **plugin-copy-code:** expose composable api ([#67](https://github.com/vuepress/ecosystem/issues/67)) ([fced29c](https://github.com/vuepress/ecosystem/commit/fced29cc445433c326f25f176f6a5cfa5415f739))
- **plugin-photo-swipe:** add photo-swipe plugin ([#69](https://github.com/vuepress/ecosystem/issues/69)) ([58a9855](https://github.com/vuepress/ecosystem/commit/58a9855414333f389c34ce6e1a66377e72356911))
- **plugin-shiki:** use shiki v1 ([#68](https://github.com/vuepress/ecosystem/issues/68)) ([2e4343c](https://github.com/vuepress/ecosystem/commit/2e4343c9b89c8577f28970eca915128f9983c124))
- **theme-default:** apply styles to photo-swipe plugin ([5d1fd63](https://github.com/vuepress/ecosystem/commit/5d1fd631d8068074befa4935df6aa842168dc672))

# [2.0.0-rc.11](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.10...v2.0.0-rc.11) (2024-02-05)

### Bug Fixes

- **plugin-active-header-links:** fix hash update ([0ee8078](https://github.com/vuepress/ecosystem/commit/0ee80783b87b41e4d5924c4af0faa4e3c4e1bb8c))
- **plugin-docsearch:** hide search while print ([8b35bed](https://github.com/vuepress/ecosystem/commit/8b35bedda22f31b5b91e2724f7aaea46e19a9dbe))

### Features

- **plugin-redirect:** add style variables ([152bfa0](https://github.com/vuepress/ecosystem/commit/152bfa0ebf30e9cacf990fda99cf7efa449b2f2e))
- **plugin-redirect:** improve autoLocale homepage ([0d63fb4](https://github.com/vuepress/ecosystem/commit/0d63fb4ecf9a12c358d6a365582c3d0d0821ab81))

# [2.0.0-rc.10](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.9...v2.0.0-rc.10) (2024-02-05)

### Bug Fixes

- **plugin-redirect:** fix locale config ([ecf5650](https://github.com/vuepress/ecosystem/commit/ecf56503ac0c7674a455547d7589af41945e3a9b))
- **plugin-remove-pwa:** fix plugin name ([a76a639](https://github.com/vuepress/ecosystem/commit/a76a639d1658ee28f89e7f9486bc17a7f913cd47))
- **plugin-search:** fix hot reload ([637db2c](https://github.com/vuepress/ecosystem/commit/637db2ccefd00bea7aee0ed74b829e079d37e2a2))
- **theme-default:** fix back to top style ([10c2847](https://github.com/vuepress/ecosystem/commit/10c2847538013b0a56f557d822aad5a2e9995f0a))

### Features

- compatible with visual routes ([#57](https://github.com/vuepress/ecosystem/issues/57)) ([f1281be](https://github.com/vuepress/ecosystem/commit/f1281be141b9a5cb71d80048a2042b669cd4823e))
- **plugin-blog:** add plugin-blog ([#61](https://github.com/vuepress/ecosystem/issues/61)) ([30779e3](https://github.com/vuepress/ecosystem/commit/30779e33c079d0f62ab81a5c04208efb511718e9))
- **plugin-catalog:** add catalog plugin ([#60](https://github.com/vuepress/ecosystem/issues/60)) ([18ad620](https://github.com/vuepress/ecosystem/commit/18ad620c4d9ebf4398257a3e704a563e35de6629))
- **plugin-copyright:** make plugin options optional ([64bb166](https://github.com/vuepress/ecosystem/commit/64bb1664935f27469b874afc814c7260d09a624e))

### Reverts

- "test: update snapshots" ([8cf90fb](https://github.com/vuepress/ecosystem/commit/8cf90fbcc050232ab63927da0b810d0472f4a4ef))

# [2.0.0-rc.9](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.8...v2.0.0-rc.9) (2024-02-03)

### Bug Fixes

- **helper:** fix getPageExcerpt in edge case ([8004b12](https://github.com/vuepress/ecosystem/commit/8004b12d2c13d1cdd4ff7b635745fe3cd972c6c8))

### Features

- **plugin-back-to-top:** rebuild plugin ([#55](https://github.com/vuepress/ecosystem/issues/55)) ([1900257](https://github.com/vuepress/ecosystem/commit/19002576ab87d2bafcbc145857749ffb6cd17603))

# [2.0.0-rc.8](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.7...v2.0.0-rc.8) (2024-02-03)

### Features

- **plugin-redirect:** add redirect plugin ([#53](https://github.com/vuepress/ecosystem/issues/53)) ([44fba50](https://github.com/vuepress/ecosystem/commit/44fba50a0ee42d661732d81d75d2d69466a02e8e))
- **plugin-remove-pwa:** add remove pwa plugin ([#54](https://github.com/vuepress/ecosystem/issues/54)) ([58b7e32](https://github.com/vuepress/ecosystem/commit/58b7e32fcbdc5a55718fc79fc81b08d7365ebf1c))

# [2.0.0-rc.7](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.6...v2.0.0-rc.7) (2024-02-02)

### Bug Fixes

- **helper:** ensure rootNodes ([afc6f9d](https://github.com/vuepress/ecosystem/commit/afc6f9d697885b112194ad5cd12fe2371ad9f903))
- **plugin-reading-time:** remove noExternal declare ([36a2abe](https://github.com/vuepress/ecosystem/commit/36a2abe8f49a7500ac23c44dea56f66c331840f0))
- **plugin-rtl:** correct plugin name ([4b1ca32](https://github.com/vuepress/ecosystem/commit/4b1ca323861fc26e5312c72648aad474c9c52b8d))
- **plugin-sitemap:** fix output logger ([7389d32](https://github.com/vuepress/ecosystem/commit/7389d325f4d68db9dac243b0736264c5e78796ce))

### Features

- **helper:** add bun support ([ebedb81](https://github.com/vuepress/ecosystem/commit/ebedb81564d2817d7bfbd0a564ca6f33b558948d))
- **plugin-copyright:** add copyright plugin ([#52](https://github.com/vuepress/ecosystem/issues/52)) ([f5e4a18](https://github.com/vuepress/ecosystem/commit/f5e4a1849a37887ab522bfb52b00f1d756fdc0eb))
- **plugin-reading-time:** add reading-time plugin ([#50](https://github.com/vuepress/ecosystem/issues/50)) ([3fce9e4](https://github.com/vuepress/ecosystem/commit/3fce9e4c27066e190b56f496ee1742a6a76f7538))
- **plugin-rtl:** add rtl plugin ([#49](https://github.com/vuepress/ecosystem/issues/49)) ([4a50404](https://github.com/vuepress/ecosystem/commit/4a50404feae553e0f212c11b7a8373dc5773d0dc))
- **vp-update:** add vp-update package ([#51](https://github.com/vuepress/ecosystem/issues/51)) ([c0f94d6](https://github.com/vuepress/ecosystem/commit/c0f94d6ec43609fd88c7fea2ad65521579a92f7f))

# [2.0.0-rc.6](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.5...v2.0.0-rc.6) (2024-01-31)

### Features

- **helper:** add hasGlobalComponent ([#46](https://github.com/vuepress/ecosystem/issues/46)) ([2472fce](https://github.com/vuepress/ecosystem/commit/2472fce4b1d4482cb5120f736e3c3e0fe4157736))
- **helper:** export slash related functions ([4268fdc](https://github.com/vuepress/ecosystem/commit/4268fdc9a7599f84cbd6b24c12ff9400d3340b7f))
- **helper:** improve getDate utils ([efb5b2e](https://github.com/vuepress/ecosystem/commit/efb5b2e55a5edfcac7db0d31c69079ff2ac64f2b))
- **helper:** improve vite optimizeDeps ([8973871](https://github.com/vuepress/ecosystem/commit/89738718f61b6ed955df89317ab078f0c06a7030))
- **plugin-copy-code:** add copy-code plugin ([#47](https://github.com/vuepress/ecosystem/issues/47)) ([8402530](https://github.com/vuepress/ecosystem/commit/8402530a39b4431efa654e3ba80f8fc6d0d7b96e))
- **plugin-sitemap:** rename excludeUrls to excludePaths ([#45](https://github.com/vuepress/ecosystem/issues/45)) ([247c792](https://github.com/vuepress/ecosystem/commit/247c792961069abbb1b5152be09bdfb1a3aa4458))

### BREAKING CHANGES

- **plugin-sitemap:** `excludeUrls` is renamed to `excludePaths`

# [2.0.0-rc.5](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.4...v2.0.0-rc.5) (2024-01-31)

### Bug Fixes

- **helper:** improve types of useLocaleConfig ([0fcc7f6](https://github.com/vuepress/ecosystem/commit/0fcc7f6bdb5f1a18899ad6e74849003d5e0e70e3))
- **plugin-seo:** fix logger name and remove debug logger ([a692d7a](https://github.com/vuepress/ecosystem/commit/a692d7ad813372188d2283e065a41c64114ed3df))

### Features

- **helper:** add data utils ([#43](https://github.com/vuepress/ecosystem/issues/43)) ([ebd6f63](https://github.com/vuepress/ecosystem/commit/ebd6f630652a1d8ee858ff2e9a3f260014d1353e))
- **helper:** add locales helper ([#44](https://github.com/vuepress/ecosystem/issues/44)) ([f1be46f](https://github.com/vuepress/ecosystem/commit/f1be46f1c80a3a373da49852d6cb96967c2c74d3))

# [2.0.0-rc.4](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.3...v2.0.0-rc.4) (2024-01-31)

### Features

- **helper:** add shared export ([da50bcf](https://github.com/vuepress/ecosystem/commit/da50bcf7fe18ff743696092ca5aa78a45d518657))

# [2.0.0-rc.3](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.2...v2.0.0-rc.3) (2024-01-31)

### Bug Fixes

- **create-vuepress:** sync output folder with docs ([#29](https://github.com/vuepress/ecosystem/issues/29)) ([e7887aa](https://github.com/vuepress/ecosystem/commit/e7887aa3e0b8af278844d0d74e4df8d481ee9915))
- **helper:** add missing export ([049da22](https://github.com/vuepress/ecosystem/commit/049da224a22e0ce0a1927df2f24c3764d97f4f5b))
- **helper:** add missing exports ([2dc8ea5](https://github.com/vuepress/ecosystem/commit/2dc8ea53493b5e625ed8d8e5fbe701d0a8ccf9d5))

### Features

- **helper:** add date helper ([20e5e46](https://github.com/vuepress/ecosystem/commit/20e5e46e4b5f2e321dae7b4943454626cdb1e5dc))
- **helper:** add getPageText ([#39](https://github.com/vuepress/ecosystem/issues/39)) ([d666d1b](https://github.com/vuepress/ecosystem/commit/d666d1bcc55122e0ebcff386b6190d0c9d7ddb67))
- **helper:** add helper package ([#33](https://github.com/vuepress/ecosystem/issues/33)) ([fadf122](https://github.com/vuepress/ecosystem/commit/fadf1225c643ab0bf9c4c0f46d0b3b3f1aa15ac6))
- **helper:** add logger utils ([#35](https://github.com/vuepress/ecosystem/issues/35)) ([a92c710](https://github.com/vuepress/ecosystem/commit/a92c710298a07dbbce5434c18a504cade47effe4))
- **plugin-feed:** add feed plugin ([#41](https://github.com/vuepress/ecosystem/issues/41)) ([b0b2aa4](https://github.com/vuepress/ecosystem/commit/b0b2aa49b4904fb903ec8b312a2e48f6b9affc17))
- **plugin-seo:** add seo plugin ([#42](https://github.com/vuepress/ecosystem/issues/42)) ([8a999c5](https://github.com/vuepress/ecosystem/commit/8a999c58c20006b3a36de52a8502d03344af099d))
- **plugin-sitemap:** add sitemap plugin ([#37](https://github.com/vuepress/ecosystem/issues/37)) ([267f388](https://github.com/vuepress/ecosystem/commit/267f388c6ee4d3d5a44f42ddd16583569cfe97af))
- **theme-default:** heading-sidebar ([#30](https://github.com/vuepress/ecosystem/issues/30)) ([0ac591d](https://github.com/vuepress/ecosystem/commit/0ac591dfe469e25cf42f1870dd6466d4e5bb3c4c))
- **theme-default:** image alt option and set aria hidden on title if same as image alt (close [#20](https://github.com/vuepress/ecosystem/issues/20)) ([#23](https://github.com/vuepress/ecosystem/issues/23)) ([dc8042e](https://github.com/vuepress/ecosystem/commit/dc8042e40d15b290b8d100b9b39bf3e17a1d8e77))

# [2.0.0-rc.2](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.1...v2.0.0-rc.2) (2024-01-26)

### Features

- **create-vuepress:** update packages version ([68d5005](https://github.com/vuepress/ecosystem/commit/68d5005b3d5eabc8e9e473bf498038edd3043901))

# 2.0.0-rc.1 (2024-01-26)

### Bug Fixes

- **theme-default:** avoid calling hooks in computed ([6d78f5d](https://github.com/vuepress/ecosystem/commit/6d78f5d0972c023027f44ae891833657f1da0adb))
- **theme-default:** code group accessibility ([#10](https://github.com/vuepress/ecosystem/issues/10)) ([aae5916](https://github.com/vuepress/ecosystem/commit/aae591671fd18497fb5448b1cfdc9e89040c8a64))
- **theme-default:** fix navbar brand logo a11y (close [#20](https://github.com/vuepress/ecosystem/issues/20)) ([8e6e57e](https://github.com/vuepress/ecosystem/commit/8e6e57ea2de65e30c5b033f1498b6a264f03ab20))
- **theme-default:** fix new anchor style ([046ea1c](https://github.com/vuepress/ecosystem/commit/046ea1cff8c1f2f40bdded2ff713314d78f59501))

### Features

- bump to vp2rc1 and declare vuepress as peer ([af4f00b](https://github.com/vuepress/ecosystem/commit/af4f00b24dc64dfd3ec5f45053e78fdcf147da61))
- **create-vuepress:** add create-helper (close [#1](https://github.com/vuepress/ecosystem/issues/1)) ([#15](https://github.com/vuepress/ecosystem/issues/15)) ([531a7e8](https://github.com/vuepress/ecosystem/commit/531a7e8c77b4145cb6da6247b695ef4bc38d4f98))
- **plugin-shiki:** bump to shikiji v0.10 ([e24c1cb](https://github.com/vuepress/ecosystem/commit/e24c1cb83a392dbb6182003b155cfa5cf417e67a))
- **plugin-shiki:** migrate to esm-based shikiji (close [#12](https://github.com/vuepress/ecosystem/issues/12)) ([#13](https://github.com/vuepress/ecosystem/issues/13)) ([df11c04](https://github.com/vuepress/ecosystem/commit/df11c046854016e7d9ad043d0fc46b40beb9bddf))
- **theme-default:** make use of data-title attr for code blocks (close [#18](https://github.com/vuepress/ecosystem/issues/18)) ([fbf5e32](https://github.com/vuepress/ecosystem/commit/fbf5e3248d87819c6e78121c082187b4458a3525))
- **theme-default:** sync anchor permalink function updates for better a11y ([93e6a04](https://github.com/vuepress/ecosystem/commit/93e6a0489f023578625fc9421d4c67990eba3610))

### BREAKING CHANGES

- **plugin-shiki:** now `langs` option is required, you need to set the languages list explicitly

Co-authored-by: meteorlxy <meteor.lxy@foxmail.com>
