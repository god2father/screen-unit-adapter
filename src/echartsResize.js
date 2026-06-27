/**
 * echartsResize.js
 *
 * Helper for ECharts in large-screen dashboards.
 *
 * Why not only window.resize?
 *   Because chart containers may change without browser window resize:
 *   - side panel collapse / expand
 *   - tab switch
 *   - keep-alive route activation
 *   - dialog opening
 *   - parent element changes from display:none to display:block
 *
 * ResizeObserver watches the real chart container size, which is more reliable.
 */

/**
 * Bind ResizeObserver to an ECharts instance.
 *
 * @param {HTMLElement} el - Chart container element.
 * @param {object} chart - ECharts instance. Must have resize() method.
 * @param {object} options - Optional settings.
 * @returns {Function} cleanup function.
 */
export function bindEChartsResize(el, chart, options = {}) {
  const { debounce = 80, immediate = true } = options

  if (!el || !chart || typeof chart.resize !== 'function') {
    return () => {}
  }

  let timer = null

  const resize = () => {
    clearTimeout(timer)
    timer = setTimeout(() => {
      chart.resize()
    }, debounce)
  }

  if (immediate) {
    resize()
  }

  if (typeof ResizeObserver !== 'undefined') {
    const observer = new ResizeObserver(resize)
    observer.observe(el)

    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }

  // Fallback for very old browsers.
  window.addEventListener('resize', resize)

  return () => {
    clearTimeout(timer)
    window.removeEventListener('resize', resize)
  }
}
