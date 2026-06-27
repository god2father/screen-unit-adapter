<template>
  <div class="screen-host">
    <div class="screen-page">
      <header class="screen-header">
        煤矿智能综合管控平台
      </header>

      <main class="screen-body">
        <section class="side-panel">
          <div class="screen-card">
            <div class="card-title">设备运行状态</div>
            <div class="metric-value">98.6%</div>
          </div>

          <div class="screen-card">
            <div class="card-title">告警统计</div>
          </div>

          <div class="screen-card">
            <div class="card-title">人员定位</div>
          </div>
        </section>

        <section class="center-panel">
          <div class="screen-card main-visual">
            <div class="card-title">矿井综合态势</div>
          </div>

          <div class="bottom-grid">
            <div class="screen-card">
              <div class="card-title">生产趋势</div>
            </div>
            <div class="screen-card">
              <div class="card-title">能耗分析</div>
            </div>
          </div>
        </section>

        <section class="side-panel">
          <div class="screen-card">
            <div class="card-title">视频 AI 分析</div>
          </div>

          <div class="screen-card">
            <div class="card-title">环境监测</div>
          </div>

          <div class="screen-card">
            <div class="card-title">系统联动</div>
          </div>
        </section>
      </main>
    </div>
  </div>
</template>

<style lang="scss" scoped>
// In a real Vue CLI project, configure alias @ to src.
// You can copy styles/_screen-unit.scss into src/styles/_screen-unit.scss,
// then use: @use '@/styles/screen-unit' as *;
@use '../../styles/screen-unit' as *;

.screen-host {
  @include screen-host(#061426);
}

.screen-page {
  @include screen-page;
  background: radial-gradient(circle at center, #0b2a4a 0%, #061426 72%);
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
  display: grid;
  grid-template-columns: su(460) 1fr su(460);
  gap: su(24);
  height: su(992);
  padding: su(24);
  box-sizing: border-box;
}

.side-panel {
  display: grid;
  grid-template-rows: 1fr 1fr 1fr;
  gap: su(18);
  min-height: 0;
}

.center-panel {
  display: grid;
  grid-template-rows: 1fr su(260);
  gap: su(18);
  min-height: 0;
}

.bottom-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: su(18);
  min-height: 0;
}

.screen-card {
  position: relative;
  min-height: 0;
  padding: su(16);
  box-sizing: border-box;
  border: 1px solid rgba(0, 165, 246, 0.32);
  border-radius: su(12);
  background: rgba(10, 31, 58, 0.78);
  box-shadow: 0 0 su(24) rgba(0, 165, 246, 0.08);
  overflow: hidden;
}

.card-title {
  position: relative;
  height: su(32);
  line-height: su(32);
  padding-left: su(12);
  font-size: fs(18);
  font-weight: 600;
  color: #eaf6ff;

  &::before {
    content: '';
    position: absolute;
    left: 0;
    top: su(8);
    width: su(4);
    height: su(16);
    border-radius: su(2);
    background: #00a5f6;
  }
}

.metric-value {
  margin-top: su(28);
  font-size: fs(48);
  font-weight: 700;
  color: #33f2a8;
}

.main-visual {
  min-height: 0;
}
</style>
