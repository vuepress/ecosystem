// @vitest-environment happy-dom

import { flushPromises } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import { mountVuePress, renderVuePress } from '@vuepress/test-utils/client'
import { describe, expect, it } from 'vitest'
import type { VNode } from 'vue'
import { defineComponent, h, ref } from 'vue'

import { VPCodeTree } from '../../src/client/components/VPCodeTree.js'
import { VPFileTreeNode } from '../../src/client/components/VPFileTreeNode.js'

const codeBlock = (title: string): VNode =>
  h('div', { class: 'vp-code-block-with-title' }, [
    h('div', { 'class': 'vp-code-block-title-bar', 'data-title': title }),
    h('div', { class: 'code-block-body' }, `${title} code`),
  ])

const codeBlocks = (): VNode[] => [codeBlock('src/a.ts'), codeBlock('src/b.ts')]

const fileNodes = (): VNode[] => [
  h(VPFileTreeNode, { filepath: 'src/a.ts', filename: 'a.ts' }),
  h(VPFileTreeNode, { filepath: 'src/b.ts', filename: 'b.ts' }),
]

const CodeTreeHost = defineComponent({
  name: 'CodeTreeHost',
  props: {
    entry: { type: String, default: '' },
    height: { type: String, default: '' },
    withFileTree: { type: Boolean, default: false },
  },
  setup(props) {
    return (): VNode =>
      h(
        VPCodeTree,
        { entry: props.entry, height: props.height },
        {
          'default': codeBlocks,
          'file-tree': props.withFileTree ? fileNodes : undefined,
        },
      )
  },
})

const mountCodeTree = async (
  props: { entry?: string; height?: string; withFileTree?: boolean } = {},
): Promise<VueWrapper> =>
  mountVuePress({
    rootComponent: defineComponent({
      name: 'CodeTreeMount',
      setup: (): (() => VNode) => () => h(CodeTreeHost, props),
    }),
  })

describe('code tree', () => {
  it('should render the code blocks without a file tree', async () => {
    const html = await renderVuePress({
      rootComponent: defineComponent({
        name: 'CodeTreeRender',
        setup: (): (() => VNode) => () => h(CodeTreeHost, {}),
      }),
    })

    expect(html).toContain('vp-code-tree')
    expect(html).toContain('no-file-tree')
    expect(html).not.toContain('vp-code-tree-toggle')
    expect(html).toContain('src/a.ts code')
    expect(html).toContain('src/b.ts code')
  })

  it('should apply the given height', async () => {
    const html = await renderVuePress({
      rootComponent: defineComponent({
        name: 'CodeTreeHeight',
        setup: (): (() => VNode) => () => h(CodeTreeHost, { height: '400px' }),
      }),
    })

    expect(html).toContain('--vp-code-tree-height:400px')
  })

  it('should expand the file tree on toggle and collapse it on mask click', async () => {
    const wrapper = await mountCodeTree({ withFileTree: true })

    expect(wrapper.find('.vp-code-tree').classes()).not.toContain(
      'file-tree-expanded',
    )

    await wrapper.find('.vp-code-tree-toggle').trigger('click')

    expect(wrapper.find('.vp-code-tree').classes()).toContain(
      'file-tree-expanded',
    )

    await wrapper.find('.vp-code-tree-mask').trigger('click')

    expect(wrapper.find('.vp-code-tree').classes()).not.toContain(
      'file-tree-expanded',
    )
  })

  it('should restore the focus to the toggle when a file is selected', async () => {
    const wrapper = await mountVuePress({
      attachTo: document.body,
      rootComponent: defineComponent({
        name: 'FocusRestoreMount',
        setup: (): (() => VNode) => () =>
          h(CodeTreeHost, { withFileTree: true }),
      }),
    })
    const toggle = wrapper.find('.vp-code-tree-toggle')

    await toggle.trigger('click')

    // The first file is already active, select the second one
    const [, fileButton] = wrapper.findAll('.vp-file-tree-button')

    ;(fileButton.element as HTMLElement).focus()

    await fileButton.trigger('click')
    await flushPromises()

    expect(wrapper.find('.vp-code-tree').classes()).not.toContain(
      'file-tree-expanded',
    )
    expect(document.activeElement).toBe(toggle.element)
  })

  it('should mark the code block of the entry file as active', async () => {
    const wrapper = await mountCodeTree({ entry: 'src/b.ts' })
    const blocks = wrapper.findAll('.vp-code-block-with-title')

    expect(blocks[1].classes()).toContain('active')
    expect(blocks[0].classes()).not.toContain('active')
  })

  it('should fall back to the first code block when the entry file is missing', async () => {
    const wrapper = await mountCodeTree({ entry: 'src/missing.ts' })

    await flushPromises()

    const blocks = wrapper.findAll('.vp-code-block-with-title')

    expect(blocks[0].classes()).toContain('active')
    expect(blocks[1].classes()).not.toContain('active')
  })

  it('should update the active code block when the entry prop changes', async () => {
    const entry = ref('src/a.ts')
    const wrapper = await mountVuePress({
      rootComponent: defineComponent({
        name: 'ReactiveEntryMount',
        setup: () => (): VNode => h(CodeTreeHost, { entry: entry.value }),
      }),
    })
    const blocks = (): ReturnType<VueWrapper['findAll']> =>
      wrapper.findAll('.vp-code-block-with-title')

    expect(blocks()[0].classes()).toContain('active')

    entry.value = 'src/b.ts'
    await flushPromises()

    expect(blocks()[0].classes()).not.toContain('active')
    expect(blocks()[1].classes()).toContain('active')
  })

  it('should resolve a new entry against code blocks changed in the same update', async () => {
    const entry = ref('src/a.ts')
    const blocks = ref<VNode[]>([codeBlock('src/a.ts'), codeBlock('src/b.ts')])
    const wrapper = await mountVuePress({
      rootComponent: defineComponent({
        name: 'ReactiveEntryAndBlocksMount',
        setup: (): (() => VNode) => () =>
          h(
            VPCodeTree,
            { entry: entry.value },
            { default: (): VNode[] => blocks.value },
          ),
      }),
    })
    const renderedBlocks = (): ReturnType<VueWrapper['findAll']> =>
      wrapper.findAll('.vp-code-block-with-title')

    entry.value = 'src/c.ts'
    blocks.value = [codeBlock('src/b.ts'), codeBlock('src/c.ts')]
    await flushPromises()

    expect(renderedBlocks()[0].classes()).not.toContain('active')
    expect(renderedBlocks()[1].classes()).toContain('active')
  })

  it('should not clear the active block of a nested code tree', async () => {
    const wrapper = await mountVuePress({
      rootComponent: defineComponent({
        name: 'NestedCodeTreeMount',
        setup: (): (() => VNode) => () =>
          h(
            VPCodeTree,
            { entry: 'src/a.ts' },
            {
              'default': () => [
                ...codeBlocks(),
                h(
                  VPCodeTree,
                  { entry: 'inner/b.ts' },
                  {
                    default: () => [
                      codeBlock('inner/a.ts'),
                      codeBlock('inner/b.ts'),
                    ],
                  },
                ),
              ],
              'file-tree': fileNodes,
            },
          ),
      }),
    })

    await flushPromises()

    const activeTitles = (): (string | undefined)[] =>
      wrapper
        .findAll('.vp-code-block-with-title.active .vp-code-block-title-bar')
        .map((block) => block.attributes('data-title'))

    expect(activeTitles()).toStrictEqual(['src/a.ts', 'inner/b.ts'])

    await wrapper.findAll('.vp-file-tree-info')[1].trigger('click')
    await flushPromises()

    expect(activeTitles()).toStrictEqual(['src/b.ts', 'inner/b.ts'])
  })

  it('should mark the file tree node that matches the entry file', async () => {
    const wrapper = await mountCodeTree({
      entry: 'src/b.ts',
      withFileTree: true,
    })
    const nodes = wrapper.findAll('.vp-file-tree-info')

    expect(nodes[1].classes()).toContain('active')
    expect(nodes[0].classes()).not.toContain('active')
  })
})

describe('code tree component', () => {
  it('should keep the tree collapsed after the active file changes', async () => {
    const wrapper = await mountCodeTree({
      entry: 'src/a.ts',
      withFileTree: true,
    })

    await wrapper.find('.vp-code-tree-toggle').trigger('click')

    expect(wrapper.find('.vp-code-tree').classes()).toContain(
      'file-tree-expanded',
    )

    await wrapper.findAll('.vp-file-tree-info')[1].trigger('click')
    await flushPromises()

    expect(wrapper.find('.vp-code-tree').classes()).not.toContain(
      'file-tree-expanded',
    )
    expect(wrapper.findAll('.vp-code-block-with-title')[1].classes()).toContain(
      'active',
    )
  })
})
