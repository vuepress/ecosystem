/* oxlint-disable typescript/no-explicit-any */
/*
 * `@vuepress/bundler-rspack` and `@vuepress/bundler-webpack` are optional peer
 * dependencies. Their configuration types must stay out of the published
 * declarations, otherwise consumers that install another bundler get a
 * "Cannot find module" error when type checking without `skipLibCheck`.
 *
 * The configuration types are therefore opaque here. `any` keeps callbacks
 * that are explicitly annotated with the real bundler types assignable to the
 * helper callbacks, while callbacks without annotations can still access the
 * configuration freely.
 */

/**
 * Rspack chain configuration
 *
 * 链式 rspack 配置
 */
export type RspackChainConfig = any

/**
 * Rspack configuration
 *
 * Rspack 配置
 */
export type RspackConfig = any

/**
 * Webpack chain configuration
 *
 * 链式 webpack 配置
 */
export type WebpackChainConfig = any

/**
 * Webpack configuration
 *
 * Webpack 配置
 */
export type WebpackConfig = any
