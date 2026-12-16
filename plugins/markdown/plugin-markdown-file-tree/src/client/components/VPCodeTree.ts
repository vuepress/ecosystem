import type { ComponentPublicInstance, SlotsType, VNode } from 'vue'
import {
  defineComponent,
  h,
  nextTick,
  onMounted,
  onUpdated,
  provide,
  ref,
  watch,
} from 'vue'

import { activeFileKey } from '../utils.js'
import { VPFileTree } from './VPFileTree.js'

import '../styles/vars.scss'
import '../styles/codeTree.scss'

/**
 * Panel that displays the code blocks of several files with a file tree
 *
 * 配合文件树展示多个文件的代码块的面板
 */
export const VPCodeTree = defineComponent({
  name: 'VPCodeTree',

  props: {
    /**
     * Title of the code tree, displayed above the file tree
     *
     * 代码树的标题，显示在文件树上方
     */
    title: {
      type: String,
      default: '',
    },
    /**
     * Height of the code tree
     *
     * 代码树的高度
     */
    height: {
      type: String,
      default: '',
    },
    /**
     * File opened by default
     *
     * 默认打开的文件
     */
    entry: {
      type: String,
      default: '',
    },
  },

  slots: Object as SlotsType<{
    'default': () => VNode[]
    'file-tree'?: () => VNode[]
  }>,

  setup(props, { slots }) {
    const activeFile = ref(props.entry)
    const codePanel = ref<HTMLDivElement | null>(null)
    const fileTreeInstance = ref<ComponentPublicInstance | null>(null)
    const toggleButton = ref<HTMLButtonElement | null>(null)
    // The file tree is collapsible and collapsed by default on small screens
    const showFileTree = ref(false)

    provide(activeFileKey, activeFile)

    /**
     * Set the instance of the file tree
     *
     * Used to find out whether the focus is inside the file tree before it is
     * collapsed.
     *
     * 设置文件树实例
     *
     * 用于在文件树折叠前判断焦点是否位于文件树内。
     *
     * @param instance - File tree instance / 文件树实例
     */
    const setFileTree = (
      instance: ComponentPublicInstance | Element | null,
    ): void => {
      fileTreeInstance.value = instance as ComponentPublicInstance | null
    }

    /**
     * Code blocks are rendered from the markdown content, which is not managed
     * by Vue, so we have to toggle the active state manually.
     *
     * 代码块由 Markdown 内容渲染而来，不受 Vue 管理，因此需要手动切换激活状态。
     */
    const syncActiveFile = (): void => {
      const panel = codePanel.value

      if (!panel) return

      const blocks = [
        ...panel.querySelectorAll<HTMLElement>(
          ':scope > .vp-code-block-with-title',
        ),
      ]

      if (blocks.length === 0) return

      const titles = blocks.map(
        (block) =>
          block.querySelector<HTMLElement>('.vp-code-block-title-bar')?.dataset
            .title ?? '',
      )
      // Fallback to the first code block when the entry file is not found
      const index = Math.max(titles.indexOf(activeFile.value), 0)

      if (titles[index] !== activeFile.value) {
        activeFile.value = titles[index]
        return
      }

      blocks.forEach((block, blockIndex) => {
        block.classList.toggle('active', blockIndex === index)
      })
    }

    watch(
      activeFile,
      () => {
        syncActiveFile()

        // On small screens the file tree is an overlay, so selecting a file
        // hides the element that has the focus. Move the focus to the toggle
        // afterwards, so that keyboard users do not lose their position.
        const activeElement =
          typeof document === 'undefined' ? null : document.activeElement
        const fileTreeElement = fileTreeInstance.value?.$el as
          | HTMLElement
          | undefined
        const shouldRestoreFocus =
          showFileTree.value &&
          activeElement instanceof HTMLElement &&
          fileTreeElement?.contains(activeElement) === true

        // Collapse the file tree, so that the opened file gets the full width
        showFileTree.value = false

        if (shouldRestoreFocus) {
          void nextTick(() => {
            toggleButton.value?.focus()
          })
        }
      },
      // The code blocks are rendered through slots, so the DOM must be updated
      // before resolving the active entry against their titles.
      { flush: 'post' },
    )
    watch(
      () => props.entry,
      (entry) => {
        activeFile.value = entry
      },
    )
    onMounted(syncActiveFile)
    onUpdated(syncActiveFile)

    return (): VNode => {
      const fileTree = slots['file-tree']

      return h(
        'div',
        {
          class: {
            'vp-code-tree': true,
            'no-file-tree': !fileTree,
            'file-tree-expanded': showFileTree.value,
          },
          style: props.height
            ? { '--vp-code-tree-height': props.height }
            : undefined,
        },
        [
          fileTree
            ? h(
                'button',
                {
                  'ref': toggleButton,
                  'type': 'button',
                  'class': 'vp-code-tree-toggle',
                  'aria-label': 'Toggle file tree',
                  'aria-expanded': showFileTree.value,
                  'onClick': () => {
                    showFileTree.value = !showFileTree.value
                  },
                },
                [
                  h('span', {
                    class: [
                      'vp-code-tree-toggle-icon',
                      showFileTree.value ? 'collapse' : 'expand',
                    ],
                  }),
                ],
              )
            : null,
          fileTree
            ? h(
                VPFileTree,
                { ref: setFileTree, title: props.title },
                { default: fileTree },
              )
            : null,
          fileTree
            ? h('div', {
                class: 'vp-code-tree-mask',
                onClick: () => {
                  showFileTree.value = false
                },
              })
            : null,
          h(
            'div',
            { ref: codePanel, class: 'vp-code-tree-code' },
            slots.default?.(),
          ),
        ],
      )
    }
  },
})
