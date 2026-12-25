import type { Ref } from 'vue'
import { computed, ref, watch } from 'vue'

/**
 * A cyclic cursor over an array
 *
 * 数组上的循环游标
 */
export interface ArrayCycle<T> {
  index: Ref<number>
  item: Ref<T>
  prev: () => void
  next: () => void
}

/**
 * Create a cyclic cursor over an array
 *
 * 在数组上创建循环游标
 *
 * @example
 *   import { useArrayCycle } from '@vuepress/search-helper/client'
 *   import { ref } from 'vue'
 *
 *   const items = ref(['a', 'b'])
 *   const { item, next, prev } = useArrayCycle(items)
 *   next() // item.value === 'b'
 *
 * @default false
 * @param target - Array to iterate / 要遍历的数组
 * @param preserveIndexWhenChange - Whether to keep the current index when the
 *   array changes / 数组变化时是否保留当前索引
 * @returns The cyclic cursor / 循环游标
 */
export const useArrayCycle = <T>(
  target: Ref<T[]>,
  preserveIndexWhenChange = false,
): ArrayCycle<T> => {
  const index = ref(0)
  const item = computed(() => target.value[index.value])

  const prev = (): void => {
    index.value = index.value > 0 ? index.value - 1 : target.value.length - 1
  }

  const next = (): void => {
    index.value = index.value < target.value.length - 1 ? index.value + 1 : 0
  }

  watch(target, () => {
    if (!preserveIndexWhenChange) index.value = 0
  })

  return {
    index,
    item,
    prev,
    next,
  }
}
