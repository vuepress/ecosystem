import { type TemplateRef, onMounted, onUnmounted } from 'vue'

import { throttleAndDebounce } from '../utils/index.js'

export type GridSetting = {
  [size in GridSize]: [number, number][]
}

export type GridSize = 'xmini' | 'mini' | 'small' | 'medium' | 'big'

export interface UseSponsorsGridOptions {
  el: TemplateRef<HTMLElement>
  size?: GridSize
}

/**
 * Defines grid configuration for each sponsor size in tuple.
 *
 * [Screen width (rem), Column size]
 *
 * It sets grid size on matching screen size. For example, `[48, 5]` will set 5
 * columns when the screen is at least 48rem wide.
 *
 * Column will set only when item size is bigger than the column size. For
 * example, even we define 5 columns, if we only have 1 sponsor yet, we would
 * like to show it in 1 column to make it stand out.
 */
const GridSettings: GridSetting = {
  xmini: [[0, 2]],
  mini: [],
  small: [
    [57.5, 6],
    [48, 5],
    [40, 4],
    [30, 3],
    [0, 2],
  ],
  medium: [
    [60, 5],
    [52, 4],
    [40, 3],
    [30, 2],
  ],
  big: [
    [52, 3],
    [40, 2],
  ],
}

export const useSponsorsGrid = ({
  el,
  size = 'medium',
}: UseSponsorsGridOptions) => {
  const manage = () => {
    if (el.value) adjustSlots(el.value, size)
  }

  const onResize = throttleAndDebounce(manage, 100)

  onMounted(() => {
    manage()
    window.addEventListener('resize', onResize)
  })

  onUnmounted(() => {
    window.removeEventListener('resize', onResize)
  })
}

const adjustSlots = (el: HTMLElement, size: GridSize) => {
  const tsize = el.children.length
  const asize = el.querySelectorAll('.vp-sponsor-grid-item:not(.empty)').length
  const grid = setGrid(el, size, asize)

  manageSlots(el, grid, tsize, asize)
}

const setGrid = (el: HTMLElement, size: GridSize, items: number) => {
  const settings = GridSettings[size]
  let grid = 1

  settings.some(([breakpoint, value]) => {
    if (window.matchMedia(`(min-width: ${breakpoint}rem)`).matches) {
      grid = items < value ? items : value
      return true
    }

    return false
  })

  setGridData(el, grid)

  return grid
}

const setGridData = (el: HTMLElement, value: number) => {
  el.dataset.vpGrid = String(value)
}

const manageSlots = (
  el: HTMLElement,
  grid: number,
  tsize: number,
  asize: number,
) => {
  const diff = tsize - asize
  const rem = asize % grid
  const drem = rem === 0 ? rem : grid - rem

  neutralizeSlots(el, drem - diff)
}

const neutralizeSlots = (el: HTMLElement, count: number) => {
  if (count === 0) {
    return
  }

  if (count > 0) {
    addSlots(el, count)
  } else {
    removeSlots(el, count * -1)
  }
}

const addSlots = (el: HTMLElement, count: number) => {
  for (let i = 0; i < count; i++) {
    // the slots live inside a `<ul>`, so they have to be list items as well
    // and must not be announced by screen readers
    const slot = document.createElement('li')

    slot.setAttribute('aria-hidden', 'true')
    slot.classList.add('vp-sponsor-grid-item', 'empty')

    el.append(slot)
  }
}

const removeSlots = (el: HTMLElement, count: number) => {
  for (let i = 0; i < count; i++) {
    el.removeChild(el.lastElementChild!)
  }
}
