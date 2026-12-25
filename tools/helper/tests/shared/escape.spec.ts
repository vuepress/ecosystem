import { describe, expect, it } from 'vitest'

import {
  escapeHtmlAttribute,
  escapeHtmlText,
  escapeJsonForScript,
  serializeScriptString,
} from '../../src/shared/escape.js'

describe(escapeHtmlText, () => {
  it('escapes characters that are meaningful in text content', () => {
    expect(escapeHtmlText('<b> & </b>')).toBe('&lt;b&gt; &amp; &lt;/b&gt;')
  })

  it('keeps quotes unchanged', () => {
    expect(escapeHtmlText(`"'`)).toBe(`"'`)
  })

  it('escapes the ampersand of an existing entity', () => {
    expect(escapeHtmlText('&amp;')).toBe('&amp;amp;')
  })
})

describe(escapeHtmlAttribute, () => {
  it('escapes characters that are meaningful in an attribute', () => {
    expect(escapeHtmlAttribute('/a"b<c>&d\'e')).toBe(
      '/a&quot;b&lt;c&gt;&amp;d&#39;e',
    )
  })

  it('escapes the ampersand before the quotes', () => {
    expect(escapeHtmlAttribute(`"'`)).toBe('&quot;&#39;')
  })
})

describe(escapeJsonForScript, () => {
  it('escapes the characters that may break an inline script', () => {
    expect(escapeJsonForScript('{"name":"</script><!--"}')).toBe(
      String.raw`{"name":"\u003c/script>\u003c!--"}`,
    )
  })

  it('escapes line and paragraph separators', () => {
    expect(escapeJsonForScript('\u2028\u2029')).toBe(String.raw`\u2028\u2029`)
  })
})

describe(serializeScriptString, () => {
  it('serializes a string as a JavaScript literal', () => {
    expect(serializeScriptString('hello')).toBe('"hello"')
  })

  it('escapes characters that may terminate the script element', () => {
    expect(serializeScriptString('</script>')).toBe(
      String.raw`"\u003c/script>"`,
    )
  })

  it('escapes line and paragraph separators', () => {
    expect(serializeScriptString('\u2028\u2029')).toBe(
      String.raw`"\u2028\u2029"`,
    )
  })
})
