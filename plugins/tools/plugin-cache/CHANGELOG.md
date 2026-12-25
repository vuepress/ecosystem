# Change Log

All notable changes to this project will be documented in this file. See [Conventional Commits](https://conventionalcommits.org) for commit guidelines.

## [2.0.0-rc.145](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.144...v2.0.0-rc.145) (2026-12-16)

### 🐛 Bug Fixes

- **plugin-cache:** create the render cache during build ([#1639](https://github.com/vuepress/ecosystem/issues/1639)) ([55ab229](https://github.com/vuepress/ecosystem/commit/55ab229dd459281b1ff4b6dc5fa7fdf71fbee1c4))
- **plugin-cache:** keep highlight results for long pages ([#1641](https://github.com/vuepress/ecosystem/issues/1641)) ([a292093](https://github.com/vuepress/ecosystem/commit/a2920938a77c1997658c4e761c86ad2aa3d056ab))
- **plugin-cache:** warn when the deprecated enableInCi option is used ([#1659](https://github.com/vuepress/ecosystem/issues/1659)) ([3c18203](https://github.com/vuepress/ecosystem/commit/3c182034ebae5f8aa2b33d5caa586bfb463921bc))

### Documentation

- **plugin-cache:** complete bilingual JSDoc ([#1676](https://github.com/vuepress/ecosystem/issues/1676)) ([758e0db](https://github.com/vuepress/ecosystem/commit/758e0dbb646211d11e84e5019390c3e0cb8da89f))

### Miscellaneous Chores

- upgrade dependencies ([#1747](https://github.com/vuepress/ecosystem/issues/1747)) ([3a87613](https://github.com/vuepress/ecosystem/commit/3a87613a2d1d5c5b9326699037c48559eee0bf9a))

## [2.0.0-rc.144](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.143...v2.0.0-rc.144) (2026-12-08)

### 🐛 Bug Fixes

- **plugin-cache:** key highlighted code by structured arguments ([#1527](https://github.com/vuepress/ecosystem/issues/1527)) ([3a88c09](https://github.com/vuepress/ecosystem/commit/3a88c090eb03e6e60ab9ca6e2ffc5aa7188534ce))
- **plugin-cache:** snapshot the markdown env before writing to disk ([#1524](https://github.com/vuepress/ecosystem/issues/1524)) ([bf6dec7](https://github.com/vuepress/ecosystem/commit/bf6dec7805fad2bbf82ed871fff62d8c37e4a8e1))

### 🚀 Performance Improvements

- **plugin-cache:** compute the config fingerprint once ([#1545](https://github.com/vuepress/ecosystem/issues/1545)) ([49a6727](https://github.com/vuepress/ecosystem/commit/49a67271b81de482bfaabac3797f8be8407829ca))

## [2.0.0-rc.143](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.142...v2.0.0-rc.143) (2026-12-04)

### 🐛 Bug Fixes

- **plugin-cache:** key the cache by the config ([#1210](https://github.com/vuepress/ecosystem/issues/1210)) ([f4a7a12](https://github.com/vuepress/ecosystem/commit/f4a7a127286662f7ffd010446d00e55ce51f82a8))
- **plugin-cache:** write cache atomically and clean stale entries ([#1269](https://github.com/vuepress/ecosystem/issues/1269)) ([cf95da0](https://github.com/vuepress/ecosystem/commit/cf95da0b77c75cb65d9ceb8dec90e55d4fbd909a))

### Styles

- fix linter ([013f492](https://github.com/vuepress/ecosystem/commit/013f4927b8d8603f367d09457b6ce2b6315926a8))

### Tests

- **plugin-cache:** flush cache before cleanup ([#1277](https://github.com/vuepress/ecosystem/issues/1277)) ([201debf](https://github.com/vuepress/ecosystem/commit/201debffcdd54826bb238449a7a93beaf9e10dba))

### Build System

- bump deps ([#1189](https://github.com/vuepress/ecosystem/issues/1189)) ([1f6809c](https://github.com/vuepress/ecosystem/commit/1f6809c1db3c664fbc4089a0aa1a521ba03d82dd))
- bump deps ([#1228](https://github.com/vuepress/ecosystem/issues/1228)) ([3489761](https://github.com/vuepress/ecosystem/commit/3489761ec096e13be505d06bae2a6ab0de737fcd))

## [2.0.0-rc.142](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.141...v2.0.0-rc.142) (2026-11-26)

**Note:** Version bump only for package @vuepress/plugin-cache

## [2.0.0-rc.138](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.137...v2.0.0-rc.138) (2026-11-13)

### ✨ Features

- support rspack bundler and upgrade dependencies ([#1100](https://github.com/vuepress/ecosystem/issues/1100)) ([73269fc](https://github.com/vuepress/ecosystem/commit/73269fc84d3373a21298215eb59958bcaf9f3d80))

### Tests

- **plugin-cache:** add unit tests ([#986](https://github.com/vuepress/ecosystem/issues/986)) ([19369ec](https://github.com/vuepress/ecosystem/commit/19369ecd97689f18e63914e162861a3fbcac61e6))

# [2.0.0-rc.137](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.136...v2.0.0-rc.137) (2026-09-28)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.135](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.134...v2.0.0-rc.135) (2026-09-24)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.134](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.133...v2.0.0-rc.134) (2026-09-07)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.132](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.131...v2.0.0-rc.132) (2026-07-10)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.131](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.130...v2.0.0-rc.131) (2026-07-01)

### Performance Improvements

- improve io performance ([cdf840c](https://github.com/vuepress/ecosystem/commit/cdf840cde9436abbfb20c63365b4c91551d3d77e))

# [2.0.0-rc.130](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.129...v2.0.0-rc.130) (2026-05-14)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.128](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.127...v2.0.0-rc.128) (2026-04-02)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.126](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.125...v2.0.0-rc.126) (2026-03-26)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.125](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.124...v2.0.0-rc.125) (2026-03-06)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.124](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.123...v2.0.0-rc.124) (2026-03-02)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.123](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.122...v2.0.0-rc.123) (2026-02-12)

### Bug Fixes

- **plugin-cache:** ensure render method is bind with markdownIt instance ([01ceb73](https://github.com/vuepress/ecosystem/commit/01ceb73140de87429ffb5f43c3a430c0e17da17d))

# [2.0.0-rc.122](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.121...v2.0.0-rc.122) (2026-02-01)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.121](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.120...v2.0.0-rc.121) (2025-12-13)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.118](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.117...v2.0.0-rc.118) (2025-10-31)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.114](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.113...v2.0.0-rc.114) (2025-10-15)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.113](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.112...v2.0.0-rc.113) (2025-10-15)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.112](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.111...v2.0.0-rc.112) (2025-07-09)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.111](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.110...v2.0.0-rc.111) (2025-07-09)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.103](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.102...v2.0.0-rc.103) (2025-05-08)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.99](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.98...v2.0.0-rc.99) (2025-05-01)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.98](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.97...v2.0.0-rc.98) (2025-04-28)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.97](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.96...v2.0.0-rc.97) (2025-04-28)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.94](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.93...v2.0.0-rc.94) (2025-04-12)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.83](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.82...v2.0.0-rc.83) (2025-03-11)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.79](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.78...v2.0.0-rc.79) (2025-02-23)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.66](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.65...v2.0.0-rc.66) (2024-12-13)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.61](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.60...v2.0.0-rc.61) (2024-11-23)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.54](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.53...v2.0.0-rc.54) (2024-10-10)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.52](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.51...v2.0.0-rc.52) (2024-09-30)

### Features

- use rollup to bundle files ([#267](https://github.com/vuepress/ecosystem/issues/267)) ([164252d](https://github.com/vuepress/ecosystem/commit/164252d350b73a9d6d7cbe0e713be4ee2be47c08))

# [2.0.0-rc.42](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.41...v2.0.0-rc.42) (2024-08-22)

**Note:** Version bump only for package @vuepress/plugin-cache

# [2.0.0-rc.41](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.40...v2.0.0-rc.41) (2024-08-14)

### Features

- **plugin-cache:** add support for disable cache in CI env ([#220](https://github.com/vuepress/ecosystem/issues/220)) ([b36bf40](https://github.com/vuepress/ecosystem/commit/b36bf4047bcb4980d62c96c232a4d55bcbc4eef4))

# [2.0.0-rc.39](https://github.com/vuepress/ecosystem/compare/v2.0.0-rc.38...v2.0.0-rc.39) (2024-07-19)

### Features

- add cache plugin ([#209](https://github.com/vuepress/ecosystem/issues/209)) ([7e04cee](https://github.com/vuepress/ecosystem/commit/7e04cee1cdfd5d797fc74cb3fe2595b4851894b3))
