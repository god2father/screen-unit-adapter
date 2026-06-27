<template>
  <div class="screen-host">
    <div class="screen-page">
      <div class="screen-header">智慧园区运营看板</div>
      <div class="screen-body">
        <div class="screen-card">左侧信息区</div>
        <div class="screen-card main-card">中间主视觉区</div>
        <div class="screen-card">右侧信息区</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useScreenUnit } from './useScreenUnit'

// This page manages screen unit by itself.
useScreenUnit({ designWidth: 1920, designHeight: 1080 })
</script>

<style lang="scss" scoped>
@use '../../styles/screen-unit' as *;

.screen-host {
  @include screen-host(#061426);
}

.screen-page {
  @include screen-page;
  background: #061426;
}

.screen-header {
  height: su(88);
  line-height: su(88);
  text-align: center;
  font-size: fs(36);
  color: #eaf6ff;
}

.screen-body {
  height: su(992);
  padding: su(24);
  display: grid;
  grid-template-columns: su(460) 1fr su(460);
  gap: su(24);
  box-sizing: border-box;
}

.screen-card {
  min-height: 0;
  padding: su(16);
  border-radius: su(12);
  color: #eaf6ff;
  border: 1px solid rgba(0, 165, 246, 0.32);
  background: rgba(10, 31, 58, 0.78);
}
</style>
