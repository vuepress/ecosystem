import { useEventListener } from '@vueuse/core'
import type { ClientConfig } from 'vuepress/client'
import { defineClientConfig } from 'vuepress/client'

import './styles/hint.scss'
import './styles/vars.css'

const clientConfig: ClientConfig = defineClientConfig({
  setup() {
    const openedDetails = new Set<HTMLDetailsElement>()

    // Toggle all <details> open before print
    useEventListener(
      'beforeprint',
      () => {
        document.querySelectorAll('details').forEach((detail) => {
          if (!detail.open) openedDetails.add(detail)
          detail.open = true
        })
      },
      { passive: true },
    )

    // Restore the details that were closed before printing
    useEventListener(
      'afterprint',
      () => {
        openedDetails.forEach((detail) => {
          detail.open = false
        })
        openedDetails.clear()
      },
      { passive: true },
    )
  },
})

export default clientConfig
