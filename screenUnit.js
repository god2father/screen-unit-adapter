/**
 * screenUnit.js
 *
 * 极简大屏动态单位适配工具。
 *
 * 适用场景：
 * - 设计稿尺寸固定，例如 1920 × 1080
 * - 大屏页面需要等比适配不同分辨率
 * - 页面不允许拉伸变形
 * - 非 16:9 屏幕允许出现上下 / 左右留边
 *
 * 核心思想：
 * 设计稿 1px 在当前屏幕上应该显示成多少 px？
 *
 * scale = Math.min(
 *   当前屏幕宽度 / 设计稿宽度,
 *   当前屏幕高度 / 设计稿高度
 * )
 *
 * 然后把 scale 写入 CSS 变量：
 * --screen-unit: scale + 'px'
 *
 * SCSS 中的 su(460) 最终会变成：
 * calc(460 * var(--screen-unit))
 */

// 设计稿宽度。默认按 1920 × 1080 大屏设计稿。
const DESIGN_WIDTH = 1920

// 设计稿高度。
const DESIGN_HEIGHT = 1080

// resize 防抖时间，避免窗口变化时频繁计算。
const DEBOUNCE_TIME = 60

/**
 * 保留小数位，避免 CSS 变量太长。
 *
 * @param {number} value 原始数值
 * @param {number} precision 小数精度
 * @returns {number}
 */
function round(value, precision = 6) {
  const ratio = Math.pow(10, precision)
  return Math.round(value * ratio) / ratio
}

/**
 * 计算当前屏幕相对设计稿的等比缩放值。
 *
 * 使用 Math.min 的原因：
 * - 保证内容完整显示
 * - 不拉伸
 * - 不变形
 * - 屏幕比例不同时自动留边
 *
 * @returns {number} 当前缩放比例
 */
function getScale() {
  const scaleX = window.innerWidth / DESIGN_WIDTH
  const scaleY = window.innerHeight / DESIGN_HEIGHT

  return Math.min(scaleX, scaleY)
}

/**
 * 设置 CSS 变量。
 *
 * @param {string} name CSS 变量名
 * @param {string} value CSS 变量值
 */
function setCssVar(name, value) {
  document.documentElement.style.setProperty(name, value)
}

/**
 * 更新大屏适配变量。
 *
 * 会写入以下 CSS 变量：
 *
 * --screen-unit   设计稿 1px 对应的实际 px，用于 su()
 * --screen-scale  当前缩放比例，纯数字
 * --screen-width  等比后的页面真实宽度
 * --screen-height 等比后的页面真实高度
 * --screen-left   页面水平居中偏移
 * --screen-top    页面垂直居中偏移
 *
 * @returns {{scale: number, screenWidth: number, screenHeight: number, screenLeft: number, screenTop: number}}
 */
export function updateScreenUnit() {
  const scale = getScale()

  // 等比缩放后的真实页面宽高。
  const screenWidth = DESIGN_WIDTH * scale
  const screenHeight = DESIGN_HEIGHT * scale

  // 居中偏移量。
  // 如果屏幕比例和设计稿不同，会出现上下或左右留边。
  const screenLeft = (window.innerWidth - screenWidth) / 2
  const screenTop = (window.innerHeight - screenHeight) / 2

  setCssVar('--screen-unit', `${round(scale)}px`)
  setCssVar('--screen-scale', String(round(scale)))
  setCssVar('--screen-width', `${round(screenWidth)}px`)
  setCssVar('--screen-height', `${round(screenHeight)}px`)
  setCssVar('--screen-left', `${round(screenLeft)}px`)
  setCssVar('--screen-top', `${round(screenTop)}px`)

  return {
    scale,
    screenWidth,
    screenHeight,
    screenLeft,
    screenTop
  }
}

/**
 * 创建大屏适配器。
 *
 * 页面 mounted 时调用一次即可。
 *
 * 返回对象：
 * - update()    手动重新计算
 * - getScale()  获取当前缩放比例
 * - getState()  获取当前完整状态
 * - toPx(px)    JS 中把设计稿 px 转成真实 px，例如 ECharts 字号
 * - destroy()   销毁 resize 监听，Vue 页面销毁时必须调用
 *
 * @returns {{update: Function, getScale: Function, getState: Function, toPx: Function, destroy: Function}}
 */
export function createScreenUnitAdapter() {
  let timer = null
  let state = null

  const update = () => {
    state = updateScreenUnit()
    return state
  }

  const onResize = () => {
    clearTimeout(timer)
    timer = setTimeout(update, DEBOUNCE_TIME)
  }

  // 初始化立即计算一次。
  update()

  // 监听窗口变化。
  window.addEventListener('resize', onResize)

  return {
    update,

    getScale() {
      return state ? state.scale : 1
    },

    getState() {
      return state
    },

    /**
     * JS 中使用的设计稿 px 转换。
     *
     * 普通 CSS 不需要用它，CSS 里直接用 su()。
     * 这个方法主要用于 ECharts / Canvas / 地图 / JS inline style。
     *
     * @param {number} px 设计稿 px
     * @returns {number} 当前屏幕真实 px
     */
    toPx(px) {
      return px * (state ? state.scale : 1)
    },

    destroy() {
      clearTimeout(timer)
      window.removeEventListener('resize', onResize)
    }
  }
}
