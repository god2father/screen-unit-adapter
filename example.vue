<template>
  <!--
    这是“完整大屏页面”的推荐结构。

    screen-host：真实浏览器显示区域。
    screen-page：按设计稿比例等比换算后的内容区域。

    注意：
    如果只是普通后台页面、局部图表、弹窗、卡片，
    不需要强行套 screen-host / screen-page，直接使用 su() / fs() 即可。
  -->
  <div class="screen-host">
    <div class="screen-page">
      <header class="screen-header">
        煤矿智能综合管控平台
      </header>

      <main class="screen-body">
        <section class="screen-panel left-panel">
          <div class="panel-title">左侧面板</div>
          <div class="panel-content">设备状态、告警列表、指标卡等</div>
        </section>

        <section class="screen-panel center-panel">
          <div class="panel-title">中间主视觉</div>
          <div class="panel-content">地图、流程图、数字孪生、工业设备图等</div>
        </section>

        <section class="screen-panel right-panel">
          <div class="panel-title">右侧面板</div>
          <div class="panel-content">趋势图、排行榜、运行统计等</div>
        </section>
      </main>
    </div>
  </div>
</template>

<script>
import { createScreenUnitAdapter } from './screenUnit'

export default {
  name: 'ScreenUnitExample',

  data() {
    return {
      screenAdapter: null
    }
  },

  mounted() {
    // 完整大屏页面进入时初始化适配器。
    // 初始化后，JS 会写入 --screen-unit、--screen-width、--screen-height 等 CSS 变量。
    this.screenAdapter = createScreenUnitAdapter()
  },

  beforeDestroy() {
    // Vue2 页面销毁时，必须清理 resize 监听，避免内存泄漏。
    if (this.screenAdapter) {
      this.screenAdapter.destroy()
      this.screenAdapter = null
    }
  }
}
</script>

<style lang="scss" scoped>
@import './screen-unit';

.screen-host {
  @include screen-host(#061426);
}

.screen-page {
  @include screen-page;
  color: #eaf6ff;
}

.screen-header {
  height: su(88);
  line-height: su(88);
  text-align: center;
  font-size: fs(36);
  font-weight: 700;
  letter-spacing: su(4);
}

.screen-body {
  height: calc(100% - #{su(88)});
  padding: su(24);
  display: grid;
  grid-template-columns: su(460) 1fr su(460);
  gap: su(24);
  box-sizing: border-box;
}

.screen-panel {
  min-width: 0;
  min-height: 0;
  padding: su(16);
  border-radius: su(12);
  box-sizing: border-box;
  background: rgba(10, 31, 58, 0.78);
  border: 1px solid rgba(0, 165, 246, 0.3);
  box-shadow: 0 0 su(24) rgba(0, 165, 246, 0.08);
}

.panel-title {
  height: su(36);
  line-height: su(36);
  font-size: fs(18);
  font-weight: 600;
  color: #eaf6ff;
}

.panel-content {
  margin-top: su(12);
  font-size: fs(14);
  line-height: su(24);
  color: #9fc7e8;
}
</style>
