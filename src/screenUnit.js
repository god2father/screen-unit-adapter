/**
 * screenUnit.js
 *
 * Large-screen dashboard adaptation based on a design draft.
 *
 * Core idea:
 *   1. The UI designer gives you a fixed design draft, for example 1920 × 1080.
 *   2. The browser provides a real display area, for example 1366 × 768 or 3840 × 2160.
 *   3. We calculate a scale value from the two sizes.
 *   4. We write that scale into CSS variables.
 *   5. In SCSS, design-draft px values are written as su(24), su(460), su(18), etc.
 *
 * Recommended default mode:
 *   mode: 'contain'
 *
 * It means:
 *   scale = Math.min(realWidth / designWidth, realHeight / designHeight)
 *
 * This preserves the design draft aspect ratio and never stretches the screen.
 */

const DEFAULT_OPTIONS = {
  /** Design draft width, usually 1920. */
  designWidth: 1920,

  /** Design draft height, usually 1080. */
  designHeight: 1080,

  /**
   * CSS variable prefix.
   *
   * prefix: 'screen' will generate:
   *   --screen-unit
   *   --screen-scale
   *   --screen-width
   *   --screen-height
   *   --screen-left
   *   --screen-top
   */
  prefix: 'screen',

  /**
   * Adaptation mode.
   *
   * contain: keep full screen content visible, may leave blank space around it. Recommended.
   * cover:   fill the whole viewport, may crop content.
   * width:   scale by width only.
   * height:  scale by height only.
   */
  mode: 'contain',

  /**
   * Target element that receives CSS variables.
   *
   * Default: document.documentElement, which means variables are globally available.
   * You can pass a specific screen root element if multiple screens need different settings.
   */
  target: null,

  /**
   * Display area provider.
   *
   * Default: window.innerWidth / window.innerHeight.
   * You can pass a container element or a custom function when your dashboard is inside an iframe,
   * dialog, tab panel, or normal admin page area.
   */
  container: null,

  /**
   * Round unit value to avoid too many decimals in CSS variables.
   * Keep 6 decimals by default for precision.
   */
  precision: 6,

  /**
   * Whether to set --screen-font-unit separately.
   * Useful when you want to clamp font size independently later.
   */
  setFontUnit: true,

  /**
   * Resize debounce delay in ms.
   * 0 means update immediately.
   */
  debounce: 60,

  /**
   * Enable console logs for debugging.
   */
  debug: false
}

/**
 * Merge user options with defaults.
 */
function normalizeOptions(options = {}) {
  return {
    ...DEFAULT_OPTIONS,
    ...options
  }
}

/**
 * Round a number to a fixed precision without forcing trailing zeros.
 */
function round(value, precision) {
  const ratio = Math.pow(10, precision)
  return Math.round(value * ratio) / ratio
}

/**
 * Resolve the target element that receives CSS variables.
 */
function resolveTarget(target) {
  if (target) return target
  return document.documentElement
}

/**
 * Resolve the real display area.
 *
 * Supported container:
 *   - null: use window.innerWidth / window.innerHeight
 *   - HTMLElement: use element.clientWidth / element.clientHeight
 *   - function: use returned { width, height }
 */
function getContainerSize(container) {
  if (typeof container === 'function') {
    const size = container()
    return {
      width: Number(size.width) || 0,
      height: Number(size.height) || 0
    }
  }

  if (container && typeof container.clientWidth === 'number') {
    return {
      width: container.clientWidth,
      height: container.clientHeight
    }
  }

  return {
    width: window.innerWidth,
    height: window.innerHeight
  }
}

/**
 * Calculate the scale value according to mode.
 */
export function calculateScreenScale({
  realWidth,
  realHeight,
  designWidth = DEFAULT_OPTIONS.designWidth,
  designHeight = DEFAULT_OPTIONS.designHeight,
  mode = DEFAULT_OPTIONS.mode
}) {
  const scaleX = realWidth / designWidth
  const scaleY = realHeight / designHeight

  if (mode === 'cover') return Math.max(scaleX, scaleY)
  if (mode === 'width') return scaleX
  if (mode === 'height') return scaleY

  // Default: contain
  return Math.min(scaleX, scaleY)
}

/**
 * Build all CSS variable values from the design size and real display size.
 */
export function getScreenUnitVars(options = {}) {
  const opts = normalizeOptions(options)
  const { width: realWidth, height: realHeight } = getContainerSize(opts.container)

  const scale = calculateScreenScale({
    realWidth,
    realHeight,
    designWidth: opts.designWidth,
    designHeight: opts.designHeight,
    mode: opts.mode
  })

  const safeScale = Number.isFinite(scale) && scale > 0 ? scale : 1

  const screenWidth = opts.designWidth * safeScale
  const screenHeight = opts.designHeight * safeScale
  const screenLeft = (realWidth - screenWidth) / 2
  const screenTop = (realHeight - screenHeight) / 2

  const unit = round(safeScale, opts.precision)

  const vars = {
    [`--${opts.prefix}-unit`]: `${unit}px`,
    [`--${opts.prefix}-scale`]: String(unit),
    [`--${opts.prefix}-width`]: `${round(screenWidth, opts.precision)}px`,
    [`--${opts.prefix}-height`]: `${round(screenHeight, opts.precision)}px`,
    [`--${opts.prefix}-left`]: `${round(screenLeft, opts.precision)}px`,
    [`--${opts.prefix}-top`]: `${round(screenTop, opts.precision)}px`,
    [`--${opts.prefix}-real-width`]: `${round(realWidth, opts.precision)}px`,
    [`--${opts.prefix}-real-height`]: `${round(realHeight, opts.precision)}px`,
    [`--${opts.prefix}-design-width`]: String(opts.designWidth),
    [`--${opts.prefix}-design-height`]: String(opts.designHeight)
  }

  if (opts.setFontUnit) {
    vars[`--${opts.prefix}-font-unit`] = `${unit}px`
  }

  return {
    vars,
    scale: safeScale,
    realWidth,
    realHeight,
    screenWidth,
    screenHeight,
    screenLeft,
    screenTop
  }
}

/**
 * Apply CSS variables to the target element.
 */
export function setScreenUnit(options = {}) {
  const opts = normalizeOptions(options)
  const target = resolveTarget(opts.target)
  const result = getScreenUnitVars(opts)

  Object.entries(result.vars).forEach(([key, value]) => {
    target.style.setProperty(key, value)
  })

  if (opts.debug) {
    console.table({
      design: `${opts.designWidth} × ${opts.designHeight}`,
      real: `${result.realWidth} × ${result.realHeight}`,
      mode: opts.mode,
      scale: result.scale,
      screen: `${result.screenWidth} × ${result.screenHeight}`,
      offset: `${result.screenLeft}, ${result.screenTop}`
    })
  }

  return result
}

/**
 * Convert a design draft px number to real px number in JavaScript.
 *
 * In most cases, use SCSS su($px) instead of this function.
 * This function is useful for canvas, custom chart config, map offsets, or inline style objects.
 */
export function toScreenPx(px, scale) {
  return px * scale
}

/**
 * Install screen unit adapter and keep it updated on resize.
 *
 * Usage:
 *   const adapter = createScreenUnitAdapter({ designWidth: 1920, designHeight: 1080 })
 *   adapter.update()
 *   adapter.destroy()
 */
export function createScreenUnitAdapter(options = {}) {
  const opts = normalizeOptions(options)
  let timer = null
  let lastResult = null

  const update = () => {
    lastResult = setScreenUnit(opts)
    return lastResult
  }

  const scheduleUpdate = () => {
    if (!opts.debounce) {
      update()
      return
    }

    clearTimeout(timer)
    timer = setTimeout(update, opts.debounce)
  }

  const destroy = () => {
    clearTimeout(timer)
    window.removeEventListener('resize', scheduleUpdate)
  }

  update()
  window.addEventListener('resize', scheduleUpdate)

  return {
    update,
    destroy,
    getScale: () => (lastResult ? lastResult.scale : 1),
    getState: () => lastResult
  }
}
