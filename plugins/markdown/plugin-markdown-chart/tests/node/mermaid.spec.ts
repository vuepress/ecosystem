import { decodeData } from '@vuepress/helper'
import markdownIt from 'markdown-it'
import { describe, expect, it } from 'vitest'

import {
  getMermaidContent,
  mermaid,
} from '../../src/node/markdown-it-plugins/mermaid.js'

const title = 'Sample Title'

const flowchartDemo = `\
flowchart TB
  c1-->a2
  subgraph one
  a1-->a2
  end
  subgraph two
  b1-->b2
  end
  subgraph three
  c1-->c2
  end
  one --> two
  three --> two
  two --> c2\
`

const sequenceDemo = `\
Alice ->> Bob: Hello Bob, how are you?
Bob-->>John: How about you John?
Bob--x Alice: I am good thanks!
Bob-x John: I am good thanks!
Note right of John: Bob thinks a long<br/>long time, so long<br/>that the text does<br/>not fit on a row.

Bob-->Alice: Checking with John...
Alice->John: Yes... John, how are you?\
`

describe(getMermaidContent, () => {
  it('should work with content', () => {
    expect(getMermaidContent({ content: flowchartDemo })).toMatchSnapshot(
      'flowchart',
    )
    expect(
      getMermaidContent({ diagram: 'sequenceDiagram', content: sequenceDemo }),
    ).toMatchSnapshot('sequence')
  })

  it('should work with title and content', () => {
    expect(
      getMermaidContent({ title, content: flowchartDemo }),
    ).toMatchSnapshot('flowchart')
    expect(
      getMermaidContent({
        diagram: 'sequenceDiagram',
        title,
        content: sequenceDemo,
      }),
    ).toMatchSnapshot('sequence')
  })

  it('should quote a title that contains YAML syntax characters', () => {
    const specialTitle = 'Top 10: cat #1 "quoted"'

    const result = getMermaidContent({
      title: specialTitle,
      content: flowchartDemo,
    })
    const titleLine = result
      .split('\n')
      .find((line) => line.startsWith('title:'))

    expect(titleLine).toBeDefined()
    // A JSON string is a valid YAML double-quoted scalar, so parsing the
    // serialized title as JSON checks the quoted YAML representation.
    expect(JSON.parse(titleLine!.slice('title:'.length).trim())).toBe(
      specialTitle,
    )
  })

  it('should keep the title from frontmatter ending with a single newline', () => {
    const result = getMermaidContent({
      title: 'Ignored',
      content: '---\ntitle: Keep Me\n---\nflowchart TB\n  A --> B',
    })

    expect(result).toBe('---\ntitle: Keep Me\n---\n\nflowchart TB\n  A --> B')
    expect(result).not.toContain('Ignored')
  })

  it('should parse frontmatter and body written with CRLF line endings', () => {
    const result = getMermaidContent({
      title: 'Ignored',
      content: '---\r\ntitle: Keep Me\r\n---\r\n\r\nflowchart TB\r\n  A --> B',
    })

    expect(result).toBe('---\ntitle: Keep Me\n---\n\nflowchart TB\r\n  A --> B')
    expect(result).not.toContain('Ignored')
  })

  it('should keep the title from the existing frontmatter', () => {
    const content = `\
---
title: Keep Me
---

flowchart TB
  A --> B`

    const result = getMermaidContent({ title: 'Ignored', content })

    expect(result).toContain('title: Keep Me')
    expect(result).not.toContain('Ignored')
  })
})

describe('mermaid plugin', () => {
  const md = markdownIt({ linkify: true }).use(mermaid)

  it('should render ```mermaid', () => {
    const renderResult = md.render(`
\`\`\`mermaid
${flowchartDemo}
\`\`\`
`)

    expect(renderResult).toMatch(/<Mermaid code=".*?"><\/Mermaid>/u)
    expect(
      decodeData(
        /<Mermaid code="(?<code>.*?)"><\/Mermaid>/u.exec(renderResult)!.groups!
          .code,
      ),
    ).toMatch(flowchartDemo)
    expect(renderResult).toMatchSnapshot()
  })

  it('should not render', () => {
    expect(
      md.render(`
${flowchartDemo}
`),
    ).toMatchSnapshot('without fence')

    expect(
      md.render(`
\`\`\`md
${flowchartDemo}
\`\`\`
`),
    ).toMatchSnapshot('wrong fence')
  })

  it('should render ```sequence', () => {
    const renderResult1 = md.render(`
\`\`\`sequence
Alice ->> Bob: Hello Bob, how are you?
Bob-->>John: How about you John?
Bob--x Alice: I am good thanks!
Bob-x John: I am good thanks!
Note right of John: Bob thinks a long<br/>long time, so long<br/>that the text does<br/>not fit on a row.

Bob-->Alice: Checking with John...
Alice->John: Yes... John, how are you?
\`\`\`
`)
    const renderResult2 = md.render(`
\`\`\`sequence Greetings
Alice ->> Bob: Hello Bob, how are you?
Bob-->>John: How about you John?
Bob--x Alice: I am good thanks!
Bob-x John: I am good thanks!
Note right of John: Bob thinks a long<br/>long time, so long<br/>that the text does<br/>not fit on a row.

Bob-->Alice: Checking with John...
Alice->John: Yes... John, how are you?
\`\`\`
`)

    expect(renderResult1).toMatchSnapshot('without title')
    expect(renderResult2).toMatchSnapshot('with title')
  })

  it('should render a title that contains YAML syntax characters', () => {
    const specialTitle = 'Top 10: cat #1'

    const renderResult = md.render(`
\`\`\`sequence ${specialTitle}
${sequenceDemo}
\`\`\`
`)
    const code = decodeData(
      /<Mermaid code="(?<code>.*?)"/u.exec(renderResult)!.groups!.code,
    )
    const titleLine = code.split('\n').find((line) => line.startsWith('title:'))

    expect(titleLine).toBeDefined()
    expect(JSON.parse(titleLine!.slice('title:'.length).trim())).toBe(
      specialTitle,
    )
  })

  it('should render ```class', () => {
    const renderResult = md.render(`
\`\`\`class
class Square~Shape~{
  int id
  List~int~ position
  setPoints(List~int~ points)
  getPoints() List~int~
}

Square : -List~string~ messages
Square : +setMessages(List~string~ messages)
Square : +getMessages() List~string~
\`\`\`
`)

    expect(renderResult).toMatchSnapshot()
  })

  it('should render ```state', () => {
    const renderResult = md.render(`
\`\`\`state
[*] --> Active

state Active {
  [*] --> NumLockOff
  NumLockOff --> NumLockOn : EvNumLockPressed
  NumLockOn --> NumLockOff : EvNumLockPressed
  --
  [*] --> CapsLockOff
  CapsLockOff --> CapsLockOn : EvCapsLockPressed
  CapsLockOn --> CapsLockOff : EvCapsLockPressed
  --
  [*] --> ScrollLockOff
  ScrollLockOff --> ScrollLockOn : EvScrollLockPressed
  ScrollLockOn --> ScrollLockOff : EvScrollLockPressed
}
\`\`\`
`)

    expect(renderResult).toMatchSnapshot()
  })

  it('should render ```er', () => {
    const renderResult = md.render(`
\`\`\`er
CAR ||--o{ NAMED-DRIVER : allows
CAR {
  string registrationNumber
  string make
  string model
}
PERSON ||--o{ NAMED-DRIVER : is
PERSON {
  string firstName
  string lastName
  int age
}
\`\`\`
`)

    expect(renderResult).toMatchSnapshot()
  })

  it('should render ```journey', () => {
    const renderResult = md.render(`
\`\`\`journey
title My working day
section Go to work
  Make tea: 5: Me
  Go upstairs: 3: Me
  Do work: 1: Me, Cat
section Go home
  Go downstairs: 5: Me
  Sit down: 5: Me
\`\`\`
`)

    expect(renderResult).toMatchSnapshot()
  })

  it('should render ```gantt', () => {
    const renderResult = md.render(`
\`\`\`gantt
dateFormat  YYYY-MM-DD
title       Adding GANTT diagram functionality to mermaid
excludes    weekends
%% (\`excludes\` accepts specific dates in YYYY-MM-DD format, days of the week ("sunday") or "weekends", but not the word "weekdays".)

section A section
Completed task            :done,    des1, 2014-01-06,2014-01-08
Active task               :active,  des2, 2014-01-09, 3d
Future task               :         des3, after des2, 5d
Future task2              :         des4, after des3, 5d

section Critical tasks
Completed task in the critical line :crit, done, 2014-01-06,24h
Implement parser                    :crit, done, after des1, 2d
Create tests for parser             :crit, active, 3d
Future task in critical line        :crit, 5d
Create tests for renderer           :2d
Add to mermaid                      :1d

section Documentation
Describe gantt syntax               :active, a1, after des1, 3d
Add gantt diagram to demo page      :after a1  , 20h
Add another diagram to demo page    :doc1, after a1  , 48h

section Last section
Describe gantt syntax               :after doc1, 3d
Add gantt diagram to demo page      :20h
Add another diagram to demo page    :48h
\`\`\`
`)

    expect(renderResult).toMatchSnapshot()
  })

  it('should render ```pie', () => {
    const renderResult = md.render(`
\`\`\`pie
title What Voldemort doesn’t have?
  "FRIENDS" : 2
  "FAMILY" : 3
  "NOSE" : 45
\`\`\`
`)

    expect(renderResult).toMatchSnapshot()
  })

  it('should render ```git-graph', () => {
    const renderResult = md.render(`
\`\`\`git-graph
commit id: "Normal"
commit
commit id: "Reverse" type: REVERSE
commit
commit id: "Highlight" type: HIGHLIGHT
commit
\`\`\`
`)

    expect(renderResult).toMatchSnapshot()
  })

  it('should render ```usecase', () => {
    const renderResult = md.render(`
\`\`\`usecase
direction LR
actor Customer("Customer")
systemBoundary Ordering["Ordering system"]
  Browse("Browse products")
  Checkout("Checkout")
end
Customer --> Browse
Customer --> Checkout
Checkout ..> : include Browse
\`\`\`
`)

    expect(renderResult).toMatchSnapshot()
  })

  it('should render ```agentflow', () => {
    const renderResult = md.render(`
\`\`\`agentflow
flow reviewer["Review Agent"]
  changes["Gather changes"]@{ shape: input }
  analyse["Analyse diff"]@{ shape: task }
  changes --> analyse
end
\`\`\`
`)

    expect(renderResult).toMatchSnapshot()
  })
})
