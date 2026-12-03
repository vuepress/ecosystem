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

import '../styles/reveal-js.scss'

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

    const code = computed(() => decodeData(props.code))

    let reveal: RevealApi | null = null
    let initGeneration = 0
    let unmounted = false

    const destroyReveal = (): void => {
      reveal?.destroy()
      reveal = null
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

    const initRevealJs = async (): Promise<void> => {
      const container = presentationContainer.value

      if (!container) return

      initGeneration += 1
      const generation = initGeneration

      try {
        // A new initialization replaces the previous instance, which must be
        // destroyed before creating the new one to avoid stacking instances
        // and their listeners in development.
        destroyReveal()
        loading.value = true

        const revealJs = await useRevealJs()

        // The code may have changed or the component may have been unmounted
        // while the reveal.js module was loading. Check before constructing:
        // reveal.js destroy() removes shared container state, so a stale
        // instance must never be created at all.
        if (unmounted || generation !== initGeneration) return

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
        if (unmounted || generation !== initGeneration) {
          instance.destroy()
          return
        }

        reveal = instance
        loading.value = false
      } catch (err) {
        // Only the latest initialization owns the loading state.
        if (!unmounted && generation === initGeneration) loading.value = false

        // oxlint-disable-next-line no-console
        console.error('[@vuepress/plugin-revealjs] Failed to initialize', err)
      }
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
          h('div', {
            class: 'slides',
            innerHTML: `<section data-markdown><script type="text/template">${code.value}</script></section>`,
          }),
        ),
        loading.value
          ? h(LoadingIcon, { class: 'reveal-loading', height: 400 })
          : null,
      ])
  },
})
