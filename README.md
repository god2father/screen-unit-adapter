# screen-unit-adapter

一个用于 **Vue2 / SCSS / ECharts 大屏项目** 的极简设计稿单位适配方案。

核心目标只有一个：

> 设计稿是多少 px，代码里就写 `su(多少)`。

例如设计稿中某个卡片宽度是 `460px`，代码里直接写：

```scss
.card {
  width: su(460);
}
```

它会根据当前屏幕尺寸自动换算成真实显示尺寸。

---

## 适合什么场景？

适合：

- 1920 × 1080 设计稿
- 煤矿大屏 / 驾驶舱 / 工业看板
- Vue2 老项目
- SCSS 写样式
- ECharts 图表较多
- 页面不允许拉伸变形
- 需要不同分辨率下等比适配

不适合：

- 普通后台 CRUD 页面
- 移动端响应式页面
- 需要复杂多断点重排的页面
- 完全不允许出现任何留边的场景

---

## 文件说明

```text
screen-unit-adapter/
├─ screenUnit.js       # 核心 JS：计算缩放比例并写入 CSS 变量
├─ screen-unit.scss    # 核心 SCSS：su() / fs() / screen-host / screen-page
├─ echartsResize.js    # ECharts 容器 resize 辅助
├─ example.vue         # Vue2 完整大屏使用示例
└─ README.md           # 使用说明
```

这个仓库不是 npm 包，也不是通用 SDK。

它的定位是：

> 复制到项目里的大屏适配小工具。

---

## 核心原理

设计稿尺寸默认是：

```text
1920 × 1080
```

页面打开后，JS 获取当前屏幕尺寸：

```js
window.innerWidth
window.innerHeight
```

然后计算缩放比例：

```js
scale = Math.min(
  window.innerWidth / 1920,
  window.innerHeight / 1080
)
```

为什么用 `Math.min`？

因为这样可以保证：

1. 页面完整显示
2. 不拉伸
3. 不变形
4. 屏幕比例和设计稿不一致时，自动上下或左右留边

然后写入 CSS 变量：

```css
--screen-unit: 0.711458px;
```

SCSS 中的：

```scss
width: su(460);
```

会变成：

```css
width: calc(460 * var(--screen-unit, 1px));
```

浏览器最终会按当前屏幕换算出真实宽度。

---

## 快速使用

### 1. 复制文件到项目

建议放到：

```text
src/
├─ utils/
│  ├─ screenUnit.js
│  └─ echartsResize.js
└─ styles/
   └─ screen-unit.scss
```

---

### 2. 在完整大屏页面初始化

Vue2 示例：

```js
import { createScreenUnitAdapter } from '@/utils/screenUnit'

export default {
  data() {
    return {
      screenAdapter: null
    }
  },

  mounted() {
    this.screenAdapter = createScreenUnitAdapter()
  },

  beforeDestroy() {
    if (this.screenAdapter) {
      this.screenAdapter.destroy()
      this.screenAdapter = null
    }
  }
}
```

如果整个项目都是大屏项目，也可以在大屏入口页统一初始化。

---

### 3. 完整大屏页面结构

```vue
<template>
  <div class="screen-host">
    <div class="screen-page">
      <!-- 这里写真正的大屏内容 -->
    </div>
  </div>
</template>
```

可以理解成：

```text
screen-host = 浏览器真实显示区域，100vw × 100vh
screen-page = 按设计稿比例等比换算后的实际内容区域
```

这两个 class 名不是强制的。

你也可以叫：

```scss
.dashboard-host {
  @include screen-host(#061426);
}

.dashboard-main {
  @include screen-page;
}
```

关键不是 class 名，而是是否使用了对应的 mixin。

---

## screen-host / screen-page 是必须的吗？

不是所有页面都必须使用。

你可以这样判断：

```text
完整大屏页面：建议使用 screen-host + screen-page
普通后台页面：不要使用 screen-host + screen-page
局部图表模块：通常不用 screen-host + screen-page
弹窗 / 卡片 / 表格：通常不用 screen-host + screen-page
```

### 完整大屏页面

如果你的页面是这种场景：

```text
1920 × 1080 设计稿
全屏展示
保持 16:9
不能拉伸变形
非 16:9 屏幕允许留边
```

建议使用：

```vue
<div class="screen-host">
  <div class="screen-page">
    页面内容
  </div>
</div>
```

### 普通局部模块

如果只是一个局部卡片、图表区域、弹窗或后台页面的一部分，不需要套 `screen-page`。

只需要正常写样式：

```scss
@import '@/styles/screen-unit';

.chart-card {
  width: su(460);
  height: su(280);
  padding: su(16);
  font-size: fs(18);
}
```

注意：局部使用 `su()` 时，也需要确保页面某处已经执行过 `createScreenUnitAdapter()`。

---

## 页面样式示例

```scss
@import '@/styles/screen-unit';

.screen-host {
  @include screen-host(#061426);
}

.screen-page {
  @include screen-page;
}

.screen-header {
  height: su(88);
  line-height: su(88);
  font-size: fs(36);
}

.screen-card {
  width: su(460);
  height: su(280);
  padding: su(16);
  border-radius: su(12);
}
```

---

## su() 是什么？

`su()` 是 screen unit 的缩写。

```scss
@function su($px) {
  @return calc(#{$px} * var(--screen-unit, 1px));
}
```

它的意思是：

> 把设计稿 px 转成当前屏幕下的实际尺寸。

设计稿上是多少 px，就写多少：

```scss
width: su(460);      // 设计稿 460px
height: su(280);     // 设计稿 280px
padding: su(16);     // 设计稿 16px
font-size: fs(18);   // 设计稿 18px
```

`var(--screen-unit, 1px)` 中的 `1px` 是兜底值。

逻辑是：

```text
JS 已执行：使用 JS 写入的 --screen-unit
JS 未执行：先按原始设计稿 px 显示，避免样式失效
```

---

## fs() 是什么？

`fs()` 是 font size 的缩写。

目前它等同于 `su()`：

```scss
@function fs($px) {
  @return su($px);
}
```

单独保留 `fs()` 是为了让代码语义更清楚：

```scss
font-size: fs(18);
```

而不是：

```scss
font-size: su(18);
```

---

## 为什么 screen-page 要 absolute？

`absolute` 不是必须的 class 写法，而是完整大屏的一种精确摆放方式。

当屏幕比例和设计稿不一致时，需要居中显示。

比如设计稿是：

```text
1920 × 1080
```

实际屏幕是带鱼屏：

```text
3440 × 1440
```

为了不拉伸变形，页面会按高度适配：

```text
实际内容区域：2560 × 1440
左右空白：440px + 440px
```

JS 会计算出：

```css
--screen-left: 440px;
--screen-top: 0px;
--screen-width: 2560px;
--screen-height: 1440px;
```

然后 `screen-page` 使用：

```scss
position: absolute;
left: var(--screen-left, 0px);
top: var(--screen-top, 0px);
width: var(--screen-width, 100vw);
height: var(--screen-height, 100vh);
```

这样就能把内容区域精确放在屏幕中间。

注意：

> 空边距不是 absolute 造成的，而是等比适配造成的；absolute 只是负责居中摆放。

---

## ECharts 如何使用？

如果页面里有 ECharts，建议使用 `bindEChartsResize()`。

```js
import * as echarts from 'echarts'
import { bindEChartsResize } from '@/utils/echartsResize'

export default {
  data() {
    return {
      chart: null,
      cleanupResize: null
    }
  },

  mounted() {
    this.chart = echarts.init(this.$refs.chartBox)

    this.chart.setOption({
      xAxis: { type: 'category', data: ['一月', '二月'] },
      yAxis: { type: 'value' },
      series: [{ type: 'line', data: [120, 200] }]
    })

    this.cleanupResize = bindEChartsResize(this.$refs.chartBox, this.chart)
  },

  beforeDestroy() {
    if (this.cleanupResize) {
      this.cleanupResize()
      this.cleanupResize = null
    }

    if (this.chart) {
      this.chart.dispose()
      this.chart = null
    }
  }
}
```

---

## JS 中怎么把设计稿 px 转成真实 px？

普通 CSS 用 `su()` 即可。

如果是 ECharts / Canvas / 地图 / three.js 这种 JS 配置，可以用：

```js
this.screenAdapter.toPx(18)
```

示例：

```js
const fontSize = this.screenAdapter.toPx(18)

chart.setOption({
  title: {
    textStyle: {
      fontSize
    }
  }
})
```

---

## 如何修改设计稿尺寸？

打开 `screenUnit.js`，修改顶部常量：

```js
const DESIGN_WIDTH = 1920
const DESIGN_HEIGHT = 1080
```

如果你的设计稿是 4K：

```js
const DESIGN_WIDTH = 3840
const DESIGN_HEIGHT = 2160
```

---

## 常见问题

### 1. 为什么不用 transform scale？

`transform: scale()` 是把整个 1920 × 1080 页面最后整体缩放。

这个方案是让每个元素本身就是适配后的真实尺寸。

相对来说：

- 字体更自然
- ECharts 容器尺寸更真实
- 鼠标坐标更自然
- 更适合写 `su(460)` 这种设计稿单位

---

### 2. 为什么非 16:9 屏幕会有空边？

因为当前方案默认完整显示并保持比例。

如果屏幕比例和设计稿比例不同，想不变形，就一定会出现空边或裁切。

本方案选择：

```text
完整显示 + 不变形 + 允许空边
```

不选择：

```text
铺满屏幕 + 拉伸变形
```

---

### 3. 能不能没有空边？

可以，但要接受其他代价：

1. `cover`：铺满但裁切内容
2. 拉伸：铺满但变形，不推荐
3. 响应式重排：不变形不留边，但开发成本高

这个极简版不做这些复杂模式。

---

### 4. 一个新页面必须使用 screen-page 吗？

不必须。

只有完整大屏页面建议使用。

普通页面或局部模块，只要使用 `su()` / `fs()` 即可。

---

## 推荐开发习惯

写大屏页面时，尽量遵守：

```scss
// 推荐
width: su(460);
height: su(280);
padding: su(16);
font-size: fs(18);

// 不推荐混用太多裸 px
width: 460px;
font-size: 18px;
```

如果是边框 1px，可以保留原始写法：

```scss
border: 1px solid rgba(0, 165, 246, 0.3);
```

如果是完整大屏页面，推荐：

```vue
<div class="screen-host">
  <div class="screen-page">
    页面内容
  </div>
</div>
```

如果是普通局部模块，不要强行套 `screen-page`。

---

## 最终记法

```text
screenUnit.js 负责算比例
su() 负责把设计稿 px 转成真实尺寸
screen-host / screen-page 只负责完整大屏页面的外层布局
普通局部模块只用 su() / fs() 即可
ECharts 用 bindEChartsResize() 兜底 resize
```
