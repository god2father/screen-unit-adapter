<template>
  <div class="chart-card">
    <div class="card-title">运行趋势</div>
    <div ref="chartRef" class="chart-box"></div>
  </div>
</template>

<script>
import * as echarts from 'echarts'
import { bindEChartsResize } from 'screen-unit-adapter'

export default {
  name: 'EChartsPanel',

  data() {
    return {
      chart: null,
      stopResize: null
    }
  },

  mounted() {
    this.initChart()
  },

  beforeDestroy() {
    if (this.stopResize) {
      this.stopResize()
      this.stopResize = null
    }

    if (this.chart) {
      this.chart.dispose()
      this.chart = null
    }
  },

  methods: {
    initChart() {
      const el = this.$refs.chartRef
      this.chart = echarts.init(el)

      this.chart.setOption({
        tooltip: { trigger: 'axis' },
        grid: { left: 32, right: 18, top: 32, bottom: 28 },
        xAxis: {
          type: 'category',
          data: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00']
        },
        yAxis: { type: 'value' },
        series: [{
          type: 'line',
          smooth: true,
          data: [120, 180, 160, 260, 230, 310]
        }]
      })

      // More reliable than window.resize only.
      this.stopResize = bindEChartsResize(el, this.chart)
    }
  }
}
</script>

<style lang="scss" scoped>
@use '../../styles/screen-unit' as *;

.chart-card {
  height: 100%;
  padding: su(16);
  border-radius: su(12);
  border: 1px solid rgba(0, 165, 246, 0.32);
  background: rgba(10, 31, 58, 0.78);
  box-sizing: border-box;
}

.card-title {
  height: su(32);
  line-height: su(32);
  font-size: fs(18);
  color: #eaf6ff;
}

.chart-box {
  width: 100%;
  height: calc(100% - #{su(32)});
  min-height: 0;
}
</style>
