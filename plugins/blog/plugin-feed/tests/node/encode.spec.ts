import { describe, expect, it } from 'vitest'

import {
  encodeCDATA,
  encodeXMLContent,
  serializeXML,
} from '../../src/node/utils/encodeXML.js'

const TEXT = `A & B < C > D " E ' F`

describe(encodeCDATA, () => {
  it('should encode CDATA', () => {
    expect(encodeCDATA('Certain tokens like ]]> can be difficult')).toBe(
      'Certain tokens like ]]]]><![CDATA[> can be difficult',
    )
  })

  it('should encode every CDATA end token', () => {
    expect(encodeCDATA('a]]>b]]>c')).toBe('a]]]]><![CDATA[>b]]]]><![CDATA[>c')
  })
})

describe(encodeXMLContent, () => {
  it('should encode XMLContent', () => {
    const content = '"1 > 2"'

    expect(encodeXMLContent(content)).toBe('&quot;1 &gt; 2&quot;')
  })

  it('should encode every special character', () => {
    expect(encodeXMLContent(TEXT)).toBe(
      'A &amp; B &lt; C &gt; D &quot; E &apos; F',
    )
  })
})

describe(serializeXML, () => {
  it('should escape text nodes exactly once', () => {
    expect(serializeXML({ title: { _text: TEXT } })).toBe(
      `<title>A &amp; B &lt; C &gt; D " E ' F</title>`,
    )
  })

  it('should escape primitive text values exactly once', () => {
    expect(serializeXML({ title: TEXT })).toBe(
      `<title>A &amp; B &lt; C &gt; D " E ' F</title>`,
    )
  })

  it('should escape attribute values exactly once', () => {
    expect(serializeXML({ item: { _attributes: { value: TEXT } } })).toBe(
      `<item value="A &amp; B &lt; C &gt; D &quot; E &apos; F"/>`,
    )
  })

  it('should keep an empty attribute value', () => {
    expect(serializeXML({ item: { _attributes: { value: '' } } })).toBe(
      '<item value=""/>',
    )
  })

  it('should keep a zero attribute value', () => {
    expect(serializeXML({ item: { _attributes: { value: 0 } } })).toBe(
      '<item value="0"/>',
    )
  })

  it('should omit an undefined attribute value', () => {
    expect(serializeXML({ item: { _attributes: { value: undefined } } })).toBe(
      '<item/>',
    )
  })

  it('should omit a null attribute value', () => {
    expect(
      serializeXML({
        item: { _attributes: { value: null } },
      }),
    ).toBe('<item/>')
  })

  it('should still escape text nodes beside an empty attribute', () => {
    expect(
      serializeXML({ item: { _attributes: { value: '' }, _text: TEXT } }),
    ).toBe(`<item value="">A &amp; B &lt; C &gt; D " E ' F</item>`)
  })

  it('should split every CDATA end token', () => {
    expect(serializeXML({ content: { _cdata: 'a]]>b' } })).toBe(
      '<content><![CDATA[a]]]]><![CDATA[>b]]></content>',
    )
  })
})
