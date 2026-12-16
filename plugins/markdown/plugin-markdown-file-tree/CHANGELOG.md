# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.145](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.144...v2.0.0-rc.145) (2026-12-16)

### ⚠ BREAKING CHANGES

- **highlighter-helper:** prefix code block CSS classes and color variables ([#1602](https://github.com/vuepress/ecosystem/issues/1602))

### ✨ Features

- **highlighter-helper:** prefix code block CSS classes and color variables ([#1602](https://github.com/vuepress/ecosystem/issues/1602)) ([cc1c26b](https://github.com/vuepress/ecosystem/commit/cc1c26bc90b608b1a30f5a676b96436104b52560))

### 🐛 Bug Fixes

- make markdown plugin options optional and merge markdown config ([#1802](https://github.com/vuepress/ecosystem/issues/1802)) ([6db80eb](https://github.com/vuepress/ecosystem/commit/6db80eb6149b6ec3fd47e501807cd4df193a888f))
- pass markdown env to inline renderers ([#1768](https://github.com/vuepress/ecosystem/issues/1768)) ([3472a85](https://github.com/vuepress/ecosystem/commit/3472a8530ca67724030719d1fb2be41cf88d9891))
- **plugin-markdown-file-tree:** avoid extra trailing line and preserve nested code tree selection ([#1799](https://github.com/vuepress/ecosystem/issues/1799)) ([c541cd9](https://github.com/vuepress/ecosystem/commit/c541cd9d225678d6769cf4e919c4e50bdd7be67d))
- **plugin-markdown-file-tree:** keep file tree state in sync ([#1770](https://github.com/vuepress/ecosystem/issues/1770)) ([7662031](https://github.com/vuepress/ecosystem/commit/7662031e962ec980915ca3126dc7cf588e42f86a))
- **plugin-markdown-file-tree:** mark active code blocks reliably ([#1763](https://github.com/vuepress/ecosystem/issues/1763)) ([938aec9](https://github.com/vuepress/ecosystem/commit/938aec966c705f39a8dc9e86c5fb7461929ee069))
- **plugin-markdown-file-tree:** mirror collapsed folder arrow in RTL and dedupe SCSS imports ([#1800](https://github.com/vuepress/ecosystem/issues/1800)) ([5b18c24](https://github.com/vuepress/ecosystem/commit/5b18c242fb73a751ad6ff16b66776e309894ab46))
- **plugin-markdown-file-tree:** skip unrelated iconify scans ([#1781](https://github.com/vuepress/ecosystem/issues/1781)) ([cb5ae32](https://github.com/vuepress/ecosystem/commit/cb5ae32ba67b1a29306f6e8da51fb4f3c515c843))

### Documentation

- complete markdown plugin JSDoc and export public types ([#1797](https://github.com/vuepress/ecosystem/issues/1797)) ([ccdf4d1](https://github.com/vuepress/ecosystem/commit/ccdf4d124845530f2e67a3073397347553cec1c3))
- **plugin-markdown-file-tree:** document tree node types and parsers ([#1685](https://github.com/vuepress/ecosystem/issues/1685)) ([dd75842](https://github.com/vuepress/ecosystem/commit/dd75842cbc22a7f34fec417c2f7f4c014b1f6f08))

### Miscellaneous Chores

- upgrade dependencies ([#1747](https://github.com/vuepress/ecosystem/issues/1747)) ([3a87613](https://github.com/vuepress/ecosystem/commit/3a87613a2d1d5c5b9326699037c48559eee0bf9a))

### Code Refactoring

- **plugin-markdown-file-tree:** move @iconify/types to devDependencies and avoid eager icon map cloning ([#1795](https://github.com/vuepress/ecosystem/issues/1795)) ([a3bac13](https://github.com/vuepress/ecosystem/commit/a3bac13b424f79f992deda28a46b59bea0b86a57))

## [2.0.0-rc.144](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.143...v2.0.0-rc.144) (2026-12-08)

### 🐛 Bug Fixes

- **helper:** add a path containment check that survives windows volumes ([#1551](https://github.com/vuepress/ecosystem/issues/1551)) ([e441448](https://github.com/vuepress/ecosystem/commit/e441448decda5baaeb5338502f639e46fd41d8c0))
- **plugin-markdown-file-tree:** keep comments and container names intact ([#1446](https://github.com/vuepress/ecosystem/issues/1446)) ([5c5f034](https://github.com/vuepress/ecosystem/commit/5c5f034603a312d19f4c19103f5a8d412a2cbff5))
- **plugin-markdown-file-tree:** make file tree nodes keyboard accessible ([#1450](https://github.com/vuepress/ecosystem/issues/1450)) ([64aa5bd](https://github.com/vuepress/ecosystem/commit/64aa5bde2c3af5e1d5a1a0c9e5f7db4ce4e17b92))

### 🚀 Performance Improvements

- **plugin-markdown-file-tree:** avoid repeated path resolution and regex compilation ([#1447](https://github.com/vuepress/ecosystem/issues/1447)) ([3580d29](https://github.com/vuepress/ecosystem/commit/3580d295030d6dd95a1e6a70bed3f63b747c1429))

### Miscellaneous Chores

- **deps:** refresh dependency and lockfile versions ([#1399](https://github.com/vuepress/ecosystem/issues/1399)) ([316ebf8](https://github.com/vuepress/ecosystem/commit/316ebf83f0c0c81065d508d5fc597707b61deff7))

## [2.0.0-rc.143](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.142...v2.0.0-rc.143) (2026-12-04)

### ✨ Features

- **plugin-markdown-file-tree:** add configurable ignore list for code trees ([#1279](https://github.com/vuepress/ecosystem/issues/1279)) ([f20068a](https://github.com/vuepress/ecosystem/commit/f20068a4d2624553246125dc399cb30380943a86))

### 🐛 Bug Fixes

- **plugin-markdown-file-tree:** mark the entry code block during rendering ([#1280](https://github.com/vuepress/ecosystem/issues/1280)) ([ddd7802](https://github.com/vuepress/ecosystem/commit/ddd7802e1e2e91009dad29e3ae7f1b3cd442ef80))
- **plugin-markdown-file-tree:** nest items by nesting depth ([#1276](https://github.com/vuepress/ecosystem/issues/1276)) ([b6ffdd2](https://github.com/vuepress/ecosystem/commit/b6ffdd2e6410e7c969f2375787bd1a54e9f925bc))

### Build System

- bump deps ([#1189](https://github.com/vuepress/ecosystem/issues/1189)) ([1f6809c](https://github.com/vuepress/ecosystem/commit/1f6809c1db3c664fbc4089a0aa1a521ba03d82dd))
- bump deps ([#1228](https://github.com/vuepress/ecosystem/issues/1228)) ([3489761](https://github.com/vuepress/ecosystem/commit/3489761ec096e13be505d06bae2a6ab0de737fcd))

## [2.0.0-rc.142](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.141...v2.0.0-rc.142) (2026-11-26)

### Build System

- **deps:** bump vuepress to 2.0.0-rc.33 and non-major dependencies ([#1155](https://github.com/vuepress/ecosystem/issues/1155)) ([56acc9b](https://github.com/vuepress/ecosystem/commit/56acc9b9764ca29d0eb6e185756f9304a72002ed))

## [2.0.0-rc.139](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.138...v2.0.0-rc.139) (2026-11-21)

### Build System

- bump deps ([#1120](https://github.com/vuepress/ecosystem/issues/1120)) ([4ec9a70](https://github.com/vuepress/ecosystem/commit/4ec9a7011bec2a534af16a94052700245dae856c))

## [2.0.0-rc.138](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.137...v2.0.0-rc.138) (2026-11-13)

### ✨ Features

- support rspack bundler and upgrade dependencies ([#1100](https://github.com/vuepress/ecosystem/issues/1100)) ([73269fc](https://github.com/vuepress/ecosystem/commit/73269fc84d3373a21298215eb59958bcaf9f3d80))

### 🐛 Bug Fixes

- **plugin-markdown-file-tree:** follow code block colors ([#929](https://github.com/vuepress/ecosystem/issues/929)) ([459b40f](https://github.com/vuepress/ecosystem/commit/459b40fc3f633ef8a82d4004cf7b5f2c265d251f))

### Code Refactoring

- **plugin-markdown-file-tree:** decouple file icons ([#930](https://github.com/vuepress/ecosystem/issues/930)) ([b897aa7](https://github.com/vuepress/ecosystem/commit/b897aa7d5faa50cc5fa134b3bf19211520ff40d6))

### Tests

- **plugin-markdown-file-tree:** add unit tests ([#968](https://github.com/vuepress/ecosystem/issues/968)) ([b58cab4](https://github.com/vuepress/ecosystem/commit/b58cab45e71c290bbc159e02abe528de62ae0a3a))

### Build System

- bump deps ([#1022](https://github.com/vuepress/ecosystem/issues/1022)) ([baa6590](https://github.com/vuepress/ecosystem/commit/baa659098060469900be48ea471583a002173f21))
- bump deps ([#1041](https://github.com/vuepress/ecosystem/issues/1041)) ([8a511ce](https://github.com/vuepress/ecosystem/commit/8a511ce43fed3e4945105267616c4a3a71491f5f))
- bump deps ([#997](https://github.com/vuepress/ecosystem/issues/997)) ([ea624fd](https://github.com/vuepress/ecosystem/commit/ea624fd42d8890363d0f6f30001d5c24ad232137))
- bump non-major dependencies ([#1086](https://github.com/vuepress/ecosystem/issues/1086)) ([610d109](https://github.com/vuepress/ecosystem/commit/610d109648def86c7208ce8831b9f7f54b540d2b))
- bump peer dependency ranges ([#1091](https://github.com/vuepress/ecosystem/issues/1091)) ([a9b4827](https://github.com/vuepress/ecosystem/commit/a9b48273679f299524734be1552cff1d43bed1a6))

# [2.0.0-rc.137](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.136...v2.0.0-rc.137) (2026-09-28)

**Note:** Version bump only for package @vuepress/plugin-markdown-file-tree

# [2.0.0-rc.135](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.134...v2.0.0-rc.135) (2026-09-24)

### Features

- **plugin-markdown-file-tree:** add code tree feature ([#603](https://github.com/vuepress/ecosystem/issues/603)) ([#849](https://github.com/vuepress/ecosystem/issues/849)) ([a811c7a](https://github.com/vuepress/ecosystem/commit/a811c7a54ede9e44d911ec2462235403f1aef8c9))
- **plugin-markdown-file-tree:** improve toggle icon ([3cfe466](https://github.com/vuepress/ecosystem/commit/3cfe4660e32af2d3a55e9ca477dd1ef2df3ea522))

# [2.0.0-rc.134](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.133...v2.0.0-rc.134) (2026-09-07)

**Note:** Version bump only for package @vuepress/plugin-markdown-file-tree

# [2.0.0-rc.132](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.131...v2.0.0-rc.132) (2026-07-10)

**Note:** Version bump only for package @vuepress/plugin-markdown-file-tree

# [2.0.0-rc.131](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.130...v2.0.0-rc.131) (2026-07-01)

**Note:** Version bump only for package @vuepress/plugin-markdown-file-tree

# [2.0.0-rc.130](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.129...v2.0.0-rc.130) (2026-05-14)

**Note:** Version bump only for package @vuepress/plugin-markdown-file-tree

# [2.0.0-rc.128](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.127...v2.0.0-rc.128) (2026-04-02)

**Note:** Version bump only for package @vuepress/plugin-markdown-file-tree

# [2.0.0-rc.127](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.126...v2.0.0-rc.127) (2026-03-31)

**Note:** Version bump only for package @vuepress/plugin-markdown-file-tree

# [2.0.0-rc.126](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.125...v2.0.0-rc.126) (2026-03-26)

**Note:** Version bump only for package @vuepress/plugin-markdown-file-tree

# [2.0.0-rc.125](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.124...v2.0.0-rc.125) (2026-03-06)

**Note:** Version bump only for package @vuepress/plugin-markdown-file-tree

# [2.0.0-rc.124](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.123...v2.0.0-rc.124) (2026-03-02)

**Note:** Version bump only for package @vuepress/plugin-markdown-file-tree

# [2.0.0-rc.123](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.122...v2.0.0-rc.123) (2026-02-12)

**Note:** Version bump only for package @vuepress/plugin-markdown-file-tree

# [2.0.0-rc.122](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.121...v2.0.0-rc.122) (2026-02-01)

### Features

- add plugin-markdown-file-tree ([#593](https://github.com/vuepress/ecosystem/issues/593)) ([9dc82e2](https://github.com/vuepress/ecosystem/commit/9dc82e26292bde909c96e05a59c70fb4836bdcd5))
