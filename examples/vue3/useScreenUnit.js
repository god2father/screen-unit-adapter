import { onMounted, onBeforeUnmount } from 'vue'
import { createScreenUnitAdapter } from 'screen-unit-adapter'

/**
 * Vue3 composable.
 *
 * Use this when you want a dashboard page to manage its own adapter lifecycle.
 */
export function useScreenUnit(options = {}) {
  let adapter = null

  onMounted(() => {
    adapter = createScreenUnitAdapter({
      designWidth: 1920,
      designHeight: 1080,
      mode: 'contain',
      ...options
    })
  })

  onBeforeUnmount(() => {
    if (adapter) {
      adapter.destroy()
      adapter = null
    }
  })

  return {
    update: () => adapter && adapter.update(),
    getScale: () => (adapter ? adapter.getScale() : 1),
    getState: () => (adapter ? adapter.getState() : null)
  }
}
