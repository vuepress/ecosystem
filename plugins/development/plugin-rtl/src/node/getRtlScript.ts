import { RTL_DIRECTION, RTL_ORIGINALS_KEY } from '../shared/index.js'
import type { RTLPluginOptions } from './rtlPlugin.js'

/**
 * Convert a value to an inline script string literal
 *
 * The escaped characters keep the value from breaking the script element.
 *
 * 将值转换为内联脚本中的字符串字面量。
 *
 * 转义后的字符不会破坏 script 元素。
 *
 * @param value - The value to convert / 要转换的值
 * @returns The script string literal / 脚本字符串字面量
 */
const toScriptString = (value: string): string =>
  `'${JSON.stringify(value)
    .slice(1, -1)
    .replaceAll("'", String.raw`\'`)
    .replaceAll('<', String.raw`\u003c`)
    .replaceAll('\u2028', String.raw`\u2028`)
    .replaceAll('\u2029', String.raw`\u2029`)}'`

/**
 * Create the inline script that applies the RTL state before paint
 *
 * The script runs in the head, where only some elements exist. The elements
 * that are not available yet are applied after hydration. The original state is
 * recorded in a data attribute of the html element, so that the client can
 * restore it when the page leaves the RTL locale.
 *
 * The script is a compact single-line function. The identifier letters are
 * taken from `RTLplugin` in order, like the output of a minifier: `R` is the
 * root element, `T` the recorded state, `L` the recorder of an original value,
 * `p` an attribute and `l` a class.
 *
 * 创建在首次绘制前应用 RTL 状态的内联脚本。
 *
 * 脚本在 head 中执行，此时只有部分元素存在，尚不可用的元素会在水合后应用。 原始状态会记录在 html 元素的 data 属性中，以便页面 离开
 * RTL 语言时由客户端恢复。
 *
 * 脚本是一个紧凑的单行函数。标识符字母依次取自 `RTLplugin`，如同压缩工具的输出：`R` 为根元素，`T` 为记录的状态，`L`
 * 为原始值的记录函数， `p` 为属性，`l` 为类名。
 *
 * @param selector - RTL selector options / RTL 选择器配置
 * @returns The inline script / 内联脚本
 */
export const getRtlScript = (
  selector: RTLPluginOptions['selector'],
): string => {
  const calls = Object.entries(selector ?? {})
    .flatMap(([cssSelector, attrs]) =>
      Object.entries(attrs).map(([attribute, value]) =>
        attribute === 'class'
          ? `l(${toScriptString(cssSelector)},${toScriptString(value)})`
          : `p(${toScriptString(cssSelector)},${toScriptString(attribute)},${toScriptString(value)})`,
      ),
    )
    .map((call) => `${call};`)
    .join('')

  return `((R,T,L)=>{const p=(u,g,i)=>{const n=document.querySelector(u);if(!n)return;L(T.attrs,u,g,()=>n.getAttribute(g));n.setAttribute(g,i)},l=(u,g)=>{const n=document.querySelector(u);if(!n)return;for(const a of g.split(/[\\t\\n\\f\\r ]+/u)){if(!a)continue;L(T.classes,u,a,()=>n.classList.contains(a));n.classList.add(a)}};${calls}\
if(!('direction'in T))T.direction=R.style.direction;R.style.direction=${toScriptString(RTL_DIRECTION)};R.dataset.${RTL_ORIGINALS_KEY}=JSON.stringify(T)}\
)(document.documentElement,JSON.parse(document.documentElement.dataset.${RTL_ORIGINALS_KEY}??'{"attrs":{},"classes":{}}'),(u,g,i,n)=>{if(!(i in(u[g]??={})))u[g][i]=n()})`
}
