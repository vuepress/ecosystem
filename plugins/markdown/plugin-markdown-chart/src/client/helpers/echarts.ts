import type { EChartsOption } from 'echarts'

/**
 * ECharts configuration registered by the site
 *
 * 由站点注册的 ECharts 配置
 */
export interface EChartsConfig {
  /**
   * ECharts global options
   *
   * ECharts 全局选项
   */
  option?: EChartsOption

  /**
   * ECharts setup function
   *
   * ECharts 初始化函数
   */
  setup?: () => Promise<void>

  /**
   * Whether ECharts has been set up
   *
   * ECharts 是否已初始化
   */
  isSetup?: boolean
}

let echartsConfig: EChartsConfig = {}

/**
 * Define the ECharts configuration, usually called in the client config file
 *
 * 定义 ECharts 配置，通常在客户端配置文件中调用
 *
 * @example
 *   import { defineEChartsConfig } from '@vuepress/plugin-markdown-chart/client'
 *
 *   defineEChartsConfig({ option: { animation: false } })
 *
 * @param config - ECharts configuration / ECharts 配置
 */
export const defineEChartsConfig = (config: EChartsConfig): void => {
  echartsConfig = config
}

/**
 * @returns ECharts options defined by user / 用户定义的 ECharts 配置
 * @internal
 */
export const useEChartsConfig = (): EChartsConfig => echartsConfig

const setupPromises = new WeakMap<EChartsConfig, Promise<void>>()

/**
 * Run the ECharts setup function once, even when several charts start rendering
 * at the same time
 *
 * 即使多个图表同时开始渲染，ECharts 初始化函数也只执行一次
 *
 * @param config - ECharts config / ECharts 配置
 * @internal
 */
export const setupECharts = async (config: EChartsConfig): Promise<void> => {
  if (config.isSetup) return

  let promise = setupPromises.get(config)

  if (!promise) {
    promise = Promise.resolve()
      .then(() => config.setup?.())
      .then(() => {
        config.isSetup = true
      })

    setupPromises.set(config, promise)
  }

  try {
    await promise
  } catch (err) {
    // Allow a later render to retry a failed setup
    if (setupPromises.get(config) === promise) setupPromises.delete(config)
    throw err
  }
}
