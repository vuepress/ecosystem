import { LoadingIcon, decodeData } from '@vuepress/helper/client'
import type { RevealApi, RevealConfig } from 'reveal.js'
import type { PropType, VNode } from 'vue'
import {
  computed,
  defineComponent,
  h,
  onMounted,
  onUnmounted,
  ref,
  shallowRef,
  useId,
  watch,
} from 'vue'
import {
  onContentUpdated,
  useFrontmatter,
  usePageLayout,
} from 'vuepress/client'

import { useRevealJs } from '@temp/revealjs/index.js'

import type { RevealJsTheme } from '../../shared/index.js'
import { useRevealJsConfig } from '../helpers/index.js'
import { normalizeScriptEndTags } from '../utils/normalizeScriptEndTags.js'

import '../styles/reveal-js.scss'

/**
 * Reveal.js presentation component
 *
 * Reveal.js 演示组件
 */
export const RevealJs = defineComponent({
  name: 'RevealJs',

  props: {
    /**
     * Presentation code
     *
     * 幻灯片代码
     */
    code: {
      type: String,
      required: true,
    },

    /**
     * Presentation theme
     *
     * 幻灯片主题
     */
    theme: {
      type: String as PropType<RevealJsTheme>,
      default: 'auto',
    },
  },

  setup(props) {
    const id = useId()
    const revealOptions = useRevealJsConfig()
    const frontmatter = useFrontmatter<{ revealJs: RevealConfig }>()
    const layout = usePageLayout()

    const loading = ref(true)
    const presentationContainer = shallowRef<HTMLElement>()
    const slidesContainer = shallowRef<HTMLElement>()

    const code = computed(() => decodeData(props.code))

    // Reveal.js only escapes the lowercase `</script>` when it serializes the
    // markdown back into a script template, so any other spelling of that end
    // tag would terminate the template and turn the rest of the slide code
    // into markup. Every variant is replaced with the placeholder reveal.js
    // restores: they are displayed as a lowercase `</script>`, and a literal
    // `__SCRIPT_END__` written in the slide code is restored to `</script>`
    // as well.
    const markdownSource = computed(() => normalizeScriptEndTags(code.value))

    let reveal: RevealApi | null = null
    let initGeneration = 0
    let initQueue: Promise<void> = Promise.resolve()
    let unmounted = false

    const destroyReveal = (): void => {
      reveal?.destroy()
      reveal = null
    }

    const createMarkdownSlide = (): HTMLElement => {
      const section = document.createElement('section')
      section.dataset.markdown = ''
      section.textContent = markdownSource.value

      return section
    }

    // Reveal.js replaces the markdown section with the parsed slides during
    // initialization, so the section is rebuilt before every initialization.
    const renderSlides = (): void => {
      const container = slidesContainer.value

      // Rendering the slides without the container would leave the template
      // rendered by Vue in place, and reveal.js would then parse it instead
      // of the rebuilt one. Fail loudly instead of silently skipping.
      if (!container) {
        throw new Error(
          '[@vuepress/plugin-revealjs] The slides container is not mounted, so the markdown slides cannot be rebuilt.',
        )
      }

      container.replaceChildren(createMarkdownSlide())
    }

    const createRevealJs = (
      container: HTMLElement,
      [Reveal, ...plugins]: Awaited<ReturnType<typeof useRevealJs>>,
    ): RevealApi => {
      const isSlidePage = layout.value.name === 'SlidePage'

      return new Reveal(container, {
        backgroundTransition: 'slide',
        transition: 'slide',
        slideNumber: true,
        ...revealOptions.value,
        hash: isSlidePage,
        mouseWheel: isSlidePage,
        ...frontmatter.value.revealJs,
        embedded: !isSlidePage,
        keyboardCondition: isSlidePage ? null : 'focused',
        markdown: {
          separator: '^\r?\\n---\r?\n$',
          verticalSeparator: '^\r?\n--\r?\n$',
        },

        plugins: [plugins, revealOptions.value.plugins ?? []].flat(),
      })
    }

    const initRevealJs = (): Promise<void> => {
      initGeneration += 1
      const generation = initGeneration
      const isLatest = (): boolean =>
        !unmounted && generation === initGeneration

      const init = async (): Promise<void> => {
        const container = presentationContainer.value

        // A newer initialization has already been queued.
        if (!container || !isLatest()) return

        try {
          // Initializations are serialized, so the previous one has settled
          // and destroying it here cannot remove state owned by a newer
          // instance.
          destroyReveal()
          renderSlides()
          loading.value = true

          const revealJs = await useRevealJs()

          // The code may have changed or the component may have been unmounted
          // while the reveal.js module was loading.
          if (!isLatest()) return

          const instance = createRevealJs(container, revealJs)

          try {
            await instance.initialize()
          } catch (err) {
            // The instance is not tracked yet, so clean it up here before
            // forwarding the failure.
            instance.destroy()
            throw err
          }

          // The code may have changed while the instance was initializing.
          if (!isLatest()) {
            instance.destroy()
            return
          }

          reveal = instance
          loading.value = false
        } catch (err) {
          // Only the latest initialization owns the loading state.
          if (isLatest()) loading.value = false

          // oxlint-disable-next-line no-console
          console.error('[@vuepress/plugin-revealjs] Failed to initialize', err)
        }
      }

      initQueue = initQueue.then(init)

      return initQueue
    }

    onContentUpdated(async (reason) => {
      if (reason === 'mounted') await initRevealJs()
    })

    onMounted(() => {
      watch(code, initRevealJs, { flush: 'post' })
    })

    onUnmounted(() => {
      unmounted = true
      initGeneration += 1
      destroyReveal()
    })

    return (): VNode =>
      h('div', { class: 'vp-reveal' }, [
        h(
          'div',
          {
            'ref': presentationContainer,
            'class': ['reveal', 'reveal-viewport'],
            // The theme selects the Reveal.js variables, so it is rendered
            // with the container to be available before hydration.
            'data-theme': props.theme,
            id,
          },
          // The slides are built by `renderSlides()` on the client. The
          // server renders an empty container, so no markdown source reaches
          // the HTML and the client hydrates the same empty tree.
          h('div', { ref: slidesContainer, class: 'slides' }),
        ),
        loading.value
          ? h(LoadingIcon, { class: 'reveal-loading', height: 400 })
          : null,
      ])
  },
})
