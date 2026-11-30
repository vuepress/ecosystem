# Code Blocks

The default theme highlights code blocks with Shiki.

```ts
import { ref } from 'vue'

const count = ref(0)

export const increment = (): number => {
  count.value += 1

  return count.value
}
```

The inline `const count = ref(0)` should also be highlighted.
