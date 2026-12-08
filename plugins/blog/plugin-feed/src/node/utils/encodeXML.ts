import { entries, fromEntries, isArray, isPlainObject } from '@vuepress/helper'
import type { ElementCompact } from 'xml-js'
import { js2xml } from 'xml-js'

/**
 * Encode CDATA
 *
 * 编码 CDATA
 *
 * @param content - Content to encode / 要编码的内容
 * @returns Encoded content / 编码后的内容
 * @see https://stackoverflow.com/questions/223652/is-there-a-way-to-escape-a-cdata-end-token-in-xml
 */
export const encodeCDATA = (content: string): string =>
  content.replaceAll(']]>', ']]]]><![CDATA[>')

/**
 * Encode content to be placed in an XML attribute
 *
 * The attribute value is escaped once here, `js2xml` only replaces `"` in
 * attribute values, so the result is not escaped a second time.
 *
 * 编码要放入 XML 属性中的内容
 *
 * 属性值在此处转义一次，`js2xml` 只会替换属性值中的 `"`，因此结果不会被二次转义。
 *
 * @param content - Content to encode / 要编码的内容
 * @returns Encoded content / 编码后的内容
 */
export const encodeXMLContent = (content: string): string =>
  content
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')

/**
 * Encode a compact element tree for `js2xml`
 *
 * Only attribute values are escaped here, as `js2xml` escapes text nodes
 * itself. Escaping text nodes here would produce double-escaped entities like
 * `&amp;lt;`, which readers display as literal entity text.
 *
 * Attribute values that are `null` or `undefined` are omitted, while empty
 * strings and `0` are kept.
 *
 * 编码用于 `js2xml` 的紧凑元素树
 *
 * 此处只转义属性值，因为 `js2xml` 会自行转义文本节点。在此转义文本节点会产生 `&amp;lt;`
 * 这样的双重转义实体，阅读器会将其显示为字面实体文本。
 *
 * 值为 `null` 或 `undefined` 的属性会被省略，空字符串与 `0` 则保留。
 *
 * @param content - Compact element tree to encode / 要编码的紧凑元素树
 * @returns Encoded compact element tree / 编码后的紧凑元素树
 */
export const encodeXML = (content: ElementCompact): ElementCompact =>
  fromEntries(
    entries(content).map(([key, value]) => {
      if (key === '_attributes' && value) {
        return [
          key,
          fromEntries(
            entries(value as Record<string, number | string | undefined>).map(
              ([attr, attrValue]) => [
                attr,
                attrValue == null
                  ? undefined
                  : encodeXMLContent(String(attrValue)),
              ],
            ),
          ),
        ]
      }

      // `js2xml` escapes text nodes itself
      if (key === '_text') return [key, (value as number | string).toString()]
      // These node types are written as-is by `js2xml`, `]]>` is split by
      // `encodeCDATA` through the `cdataFn` option in `serializeXML`
      if (key === '_cdata' || key === '_comment' || key === '_instruction')
        return [key, value]

      if (isArray(value))
        return [key, value.map((item) => encodeXML(item as ElementCompact))]

      if (isPlainObject(value)) return [key, encodeXML(value as ElementCompact)]

      return [key, value]
    }),
  ) satisfies ElementCompact

/**
 * Serialize a compact element tree to XML
 *
 * The document is escaped exactly once: `js2xml` escapes text nodes, attribute
 * values are escaped by `encodeXML`, and `]]>` in CDATA is split by
 * `encodeCDATA`.
 *
 * 将紧凑元素树序列化为 XML
 *
 * 文档只会被转义一次：文本节点由 `js2xml` 转义，属性值由 `encodeXML` 转义， CDATA 中的 `]]>` 由
 * `encodeCDATA` 拆分。
 *
 * @param content - Compact element tree to serialize / 要序列化的紧凑元素树
 * @returns Serialized XML / 序列化后的 XML
 */
export const serializeXML = (content: ElementCompact): string =>
  js2xml(encodeXML(content), {
    compact: true,
    ignoreComment: true,
    spaces: 2,
    // `js2xml` only splits the first `]]>` by default. Its typings declare
    // `cdataFn` as a `void` callback, but the returned value is what gets written.
    // oxlint-disable-next-line typescript/strict-void-return
    cdataFn: encodeCDATA,
  })
