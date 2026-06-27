/**
 * echartsResize.js
 *
 * ECharts 容器自适应工具。
 *
 * 为什么需要它？
 *
 * 只监听 window.resize 不够稳，因为很多时候窗口没变化，
 * 但图表容器尺寸变了，例如：
 * - tab 切换
 * - 面板展开 / 收起
 * - keep-alive 页面重新激活
 * - 大屏适配变量更新
 * - 父容器 display: none → block
 *
 * ResizeObserver 可以监听具体 DOM 容器尺寸变化，
 * 然后自动调用 chart.resize()。
 */

/**
 * 绑定 ECharts 自动 resize。
 *
 * @param {HTMLElement} el 图表容器 DOM
 * @param {{ resize: Function }} chart ECharts 实例
 * @returns {Function} 清理函数，页面销毁时调用
 */
export function bindEChartsResize(el, chart) {
  if (!el || !chart || typeof chart.resize !== 'function') {
    return () => {}
  }

  // 兼容不支持 ResizeObserver 的旧环境。
  if (typeof ResizeObserver === 'undefined') {
    const resize = () => chart.resize()
    window.addEventListener('resize', resize)

    return () => {
      window.removeEventListener('resize', resize)
    }
  }

  const observer = new ResizeObserver(() => {
    chart.resize()
  })

  observer.observe(el)

  return () => {
    observer.disconnect()
  }
}
