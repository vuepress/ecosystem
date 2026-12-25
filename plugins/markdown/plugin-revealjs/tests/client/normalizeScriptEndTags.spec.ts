import { describe, expect, it } from 'vitest'

import { normalizeScriptEndTags } from '../../src/client/utils/normalizeScriptEndTags.js'

const PLACEHOLDER = '__SCRIPT_END__'

describe('script end tag normalization', () => {
  it.each([
    '</script>',
    '</SCRIPT>',
    '</ScRiPt>',
    '</script >',
    '</script\t>',
    '</script\n>',
    '</script/>',
  ])('should normalize %j', (endTag) => {
    expect(normalizeScriptEndTags(`before ${endTag} after`)).toBe(
      `before ${PLACEHOLDER} after`,
    )
  })

  it('should normalize the form without a trailing >', () => {
    expect(normalizeScriptEndTags('before </script')).toBe(
      `before ${PLACEHOLDER}`,
    )
  })

  it('should treat a script end tag that spans lines as an end tag', () => {
    // HTML ends the tag at the next `>`, which may be on a later line. The
    // whole malformed tag is part of the end tag, so nothing leaks as markup.
    expect(normalizeScriptEndTags('before </script\n<img src=x>\nafter')).toBe(
      `before ${PLACEHOLDER}\nafter`,
    )
  })

  it.each(['</scripting>', '</script-custom>', '</scriptfoo', '</scripts>'])(
    'should keep %j unchanged',
    (markdown) => {
      expect(normalizeScriptEndTags(markdown)).toBe(markdown)
    },
  )

  it('should keep an opening script tag and plain text unchanged', () => {
    const markdown = '<script src="x">alert(1)</scripting>'

    expect(normalizeScriptEndTags(markdown)).toBe(markdown)
  })
})
