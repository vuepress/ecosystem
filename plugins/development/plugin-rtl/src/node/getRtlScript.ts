import { RTL_DIRECTION, RTL_ORIGINALS_KEY } from '../shared/index.js'
import type { RTLPluginOptions } from './rtlPlugin.js'

/**
 * Escape the characters that may break an inline script
 *
 * 转义可能破坏内联脚本的字符
 *
 * @param script - Script content / 脚本内容
 * @returns The escaped script content / 转义后的脚本内容
 */
const escapeInlineScript = (script: string): string =>
  script
    .replaceAll('<', String.raw`\u003c`)
    .replaceAll('\u2028', String.raw`\u2028`)
    .replaceAll('\u2029', String.raw`\u2029`)

/**
 * Create the inline script that applies the RTL state before paint
 *
 * The script runs in the head, where only some elements exist. The elements
 * that are not available yet are applied after hydration. The original state is
 * recorded per selector in a global, so that the client can restore it when the
 * page leaves the RTL locale.
 *
 * 创建在首次绘制前应用 RTL 状态的内联脚本。
 *
 * 脚本在 head 中执行，此时只有部分元素存在，尚不可用的元素会在水合后应用。 原始状态会按选择器记录在全局变量中，以便页面离开 RTL
 * 语言时由客户端恢复。
 *
 * @param selector - RTL selector options / RTL 选择器配置
 * @returns The inline script / 内联脚本
 */
export const getRtlScript = (
  selector: RTLPluginOptions['selector'],
): string => {
  const operations = Object.entries(selector ?? {}).flatMap(
    ([cssSelector, attrs]) => {
      const name = JSON.stringify(cssSelector)

      return Object.entries(attrs).map(([attr, value]) =>
        attr === 'class'
          ? `n(${name},${JSON.stringify(value)});`
          : `a(${name},${JSON.stringify(attr)},${JSON.stringify(value)});`,
      )
    },
  )

  return escapeInlineScript(
    `(()=>{const o=window.${RTL_ORIGINALS_KEY}??={selectors:{},direction:document.documentElement.style.getPropertyValue('direction')};` +
      `const r=(c)=>{const e=document.querySelector(c);if(!e)return;const s=o.selectors[c]??={attrs:{},classes:{}};return[e,s]};` +
      `const a=(c,k,v)=>{const x=r(c);if(!x)return;const[e,s]=x;if(!(k in s.attrs))s.attrs[k]=e.getAttribute(k);e.setAttribute(k,v)};` +
      `const n=(c,k)=>{const x=r(c);if(!x)return;const[e,s]=x;if(!(k in s.classes))s.classes[k]=e.classList.contains(k);e.classList.add(k)};` +
      `${operations.join('')}document.documentElement.style.setProperty('direction',${JSON.stringify(RTL_DIRECTION)})})()`,
  )
}
