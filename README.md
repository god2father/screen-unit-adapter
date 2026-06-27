# screen-unit-adapter

一个用于 **大屏看板 / 数据驾驶舱 / 工业可视化页面** 的轻量自适应方案。

核心写法非常直观：

```scss
@function su($px) {
  @return calc(#{$px} * var(--screen-unit));
}
```

然后开发时直接按照设计稿尺寸写：

```scss
.panel {
  width: su(460);
  height: su(280);
  padding: su(24);
  border-radius: su(12);
  font-size: fs(18);
}
```

意思是：

> 设计稿上是多少 px，就写 `su(多少)`，最终根据真实屏幕自动换算。

---

## 适合什么项目

适合：

- 1920 × 1080 设计稿大屏
- 3840 × 2160 4K 大屏
- 煤矿 / 工业 / 能源 / 园区 / 监控类驾驶舱
- Vue2 / Vue3 / 普通 HTML 项目
- ECharts 看板
- 需要保持 16:9、不变形、不拉伸的展示页面

不适合：

- 普通后台 CRUD 页面
- 移动端 H5 页面
- 需要多端重排的响应式页面
- 大量表单录入页面

---

## 核心原理

假设设计稿是：

```text
1920 × 1080
```

实际屏幕是：

```text
1366 × 768
```

计算：

```js
scale = Math.min(
  window.innerWidth / 1920,
  window.innerHeight / 1080
)
```

然后写入 CSS 变量：

```css
--screen-unit: 0.711px;
--screen-width: 1365.33px;
--screen-height: 768px;
--screen-left: 0.33px;
--screen-top: 0px;
```

SCSS 中：

```scss
width: su(460);
```

会变成：

```css
width: calc(460 * var(--screen-unit));
```

也就是实际约：

```text
460 × 0.711 = 327.06px
```

---

## 和 transform: scale() 的区别

| 方案 | 说明 | 优点 | 注意点 |
|---|---|---|---|
| `transform: scale()` | 先写死 1920×1080，再整体缩放 | 简单、还原强 | 某些比例字体/Canvas 可能轻微模糊 |
| `su()` 动态单位 | 每个元素直接变成适配后的真实尺寸 | 字体和图表更自然 | 写样式时要统一使用 `su()` |

这个仓库采用第二种：**动态单位方案**。

---

## 文件说明

```text
screen-unit-adapter/
├─ src/
│  ├─ screenUnit.js          # 核心 JS：计算并写入 CSS 变量
│  ├─ echartsResize.js       # ECharts ResizeObserver 辅助函数
│  └─ index.js               # 统一导出
├─ styles/
│  ├─ _screen-unit.scss      # SCSS 函数 su() / fs() / fsc() 和 mixin
│  └─ screen-unit.css        # 默认 CSS 变量兜底
├─ examples/
│  ├─ vue2/                  # Vue2 示例
│  ├─ vue3/                  # Vue3 示例
│  └─ plain-html/            # 原生 HTML 示例
└─ docs/
   ├─ INTEGRATION.md         # 集成指南
   └─ DESIGN.md              # 设计说明
```

---

## 快速使用：复制文件方式

在老项目里，最推荐复制文件，不一定要发布 npm 包。

复制：

```text
src/screenUnit.js          → 你的项目 src/utils/screenUnit.js
src/echartsResize.js       → 你的项目 src/utils/echartsResize.js
styles/_screen-unit.scss   → 你的项目 src/styles/_screen-unit.scss
styles/screen-unit.css     → 你的项目 src/styles/screen-unit.css
```

---

## Vue2 使用方式

### 1. main.js 初始化

```js
import Vue from 'vue'
import App from './App.vue'

import { createScreenUnitAdapter } from '@/utils/screenUnit'
import '@/styles/screen-unit.css'

const screenAdapter = createScreenUnitAdapter({
  designWidth: 1920,
  designHeight: 1080,
  mode: 'contain',
  debounce: 60
})

Vue.prototype.$screenAdapter = screenAdapter

new Vue({
  render: h => h(App)
}).$mount('#app')
```

### 2. 页面样式中使用

```vue
<template>
  <div class="screen-host">
    <div class="screen-page">
      <div class="screen-header">煤矿智能综合管控平台</div>

      <div class="screen-body">
        <div class="screen-card">左侧</div>
        <div class="screen-card">中间</div>
        <div class="screen-card">右侧</div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@use '@/styles/screen-unit' as *;

.screen-host {
  @include screen-host(#061426);
}

.screen-page {
  @include screen-page;
}

.screen-header {
  height: su(88);
  line-height: su(88);
  text-align: center;
  font-size: fs(36);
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
  padding: su(16);
  border-radius: su(12);
  border: 1px solid rgba(0, 165, 246, 0.32);
  background: rgba(10, 31, 58, 0.78);
}
</style>
```

---

## Vue3 使用方式

```js
import { createApp } from 'vue'
import App from './App.vue'

import { createScreenUnitAdapter } from '@/utils/screenUnit'
import '@/styles/screen-unit.css'

createScreenUnitAdapter({
  designWidth: 1920,
  designHeight: 1080,
  mode: 'contain'
})

createApp(App).mount('#app')
```

页面写法和 Vue2 基本一致。

---

## SCSS 函数说明

### su($px)

设计稿 px 转实际屏幕尺寸。

```scss
.card {
  width: su(460);
  height: su(280);
  padding: su(24);
}
```

### fs($px)

字体专用，默认和 `su()` 一样，但独立使用 `--screen-font-unit`。

```scss
.title {
  font-size: fs(18);
}
```

### fsc($min, $px, $max)

字体 clamp 版本，防止极小屏幕字体太小。

```scss
.title {
  font-size: fsc(14, 18, 24);
}
```

意思是：

```text
最小 14px，设计稿 18px 自适应，最大 24px
```

---

## 适配模式

### contain，推荐

```js
createScreenUnitAdapter({ mode: 'contain' })
```

特点：

- 保持比例
- 不变形
- 不裁切
- 可能上下或左右留边

### cover

```js
createScreenUnitAdapter({ mode: 'cover' })
```

特点：

- 铺满屏幕
- 保持比例
- 可能裁切内容

### width

```js
createScreenUnitAdapter({ mode: 'width' })
```

特点：

- 只按宽度适配
- 高度可能溢出或留空

### height

```js
createScreenUnitAdapter({ mode: 'height' })
```

特点：

- 只按高度适配
- 宽度可能溢出或留空

---

## ECharts 自适应

大屏里图表不要只依赖 `window.resize`，推荐监听图表容器尺寸：

```js
import * as echarts from 'echarts'
import { bindEChartsResize } from '@/utils/echartsResize'

export default {
  data() {
    return {
      chart: null,
      stopResize: null
    }
  },

  mounted() {
    const el = this.$refs.chartRef
    this.chart = echarts.init(el)
    this.chart.setOption({
      xAxis: { type: 'category', data: ['一月', '二月', '三月'] },
      yAxis: { type: 'value' },
      series: [{ type: 'line', data: [120, 200, 150] }]
    })

    this.stopResize = bindEChartsResize(el, this.chart)
  },

  beforeDestroy() {
    this.stopResize && this.stopResize()
    this.chart && this.chart.dispose()
  }
}
```

---

## 常见页面骨架

```scss
@use '@/styles/screen-unit' as *;

.screen-host {
  @include screen-host(#061426);
}

.screen-page {
  @include screen-page;
  background: radial-gradient(circle at center, #0b2a4a 0%, #061426 72%);
}

.screen-header {
  height: su(88);
  line-height: su(88);
  font-size: fs(36);
}

.screen-body {
  height: su(992);
  padding: su(24);
  display: grid;
  grid-template-columns: su(460) 1fr su(460);
  gap: su(24);
}
```

---

## 最佳实践

1. 设计稿是多少 px，代码就写 `su(多少)`。
2. 大屏根容器统一 `.screen-host` + `.screen-page`。
3. 字体用 `fs()` 或 `fsc()`。
4. 布局宽高、间距、圆角、阴影尺寸都用 `su()`。
5. 颜色不用 `su()`，颜色应该来自设计 token。
6. ECharts 容器必须有明确宽高。
7. ECharts 使用 `ResizeObserver`。
8. 不要 `scaleX` / `scaleY` 分开拉伸页面。
9. `contain` 模式允许留边，这是为了不变形。
10. 普通后台页面不要滥用这套方案，它主要用于大屏。

---

## 推到 GitHub 新仓库

```bash
git init
git add .
git commit -m "feat: initial screen unit adapter"

gh repo create screen-unit-adapter --public --source=. --remote=origin --push
```

如果不用 GitHub CLI，也可以：

```bash
git init
git add .
git commit -m "feat: initial screen unit adapter"
git branch -M main
git remote add origin https://github.com/<你的用户名>/screen-unit-adapter.git
git push -u origin main
```

---

## License

MIT
