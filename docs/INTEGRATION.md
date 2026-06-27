# 集成指南

这份文档适合把 `screen-unit-adapter` 集成到已有 Vue2 / Vue3 / 普通 HTML 大屏项目中。

## 1. 复制文件方式

如果你不想发布 npm 包，可以直接复制以下文件到项目：

```text
src/utils/screenUnit.js
src/utils/echartsResize.js
src/styles/_screen-unit.scss
src/styles/screen-unit.css
```

推荐放置位置：

```text
src/
  utils/
    screenUnit.js
    echartsResize.js
  styles/
    _screen-unit.scss
    screen-unit.css
```

## 2. Vue2 项目

### 2.1 main.js

```js
import Vue from 'vue'
import App from './App.vue'

import { createScreenUnitAdapter } from '@/utils/screenUnit'
import '@/styles/screen-unit.css'

const screenAdapter = createScreenUnitAdapter({
  designWidth: 1920,
  designHeight: 1080,
  mode: 'contain'
})

Vue.prototype.$screenAdapter = screenAdapter

new Vue({
  render: h => h(App)
}).$mount('#app')
```

### 2.2 页面 SCSS

```scss
@use '@/styles/screen-unit' as *;

.screen-host {
  @include screen-host(#061426);
}

.screen-page {
  @include screen-page;
}

.card {
  width: su(460);
  height: su(280);
  padding: su(16);
  border-radius: su(12);
  font-size: fs(18);
}
```

## 3. Vue3 项目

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

## 4. iframe / 容器内大屏

如果大屏不是全屏窗口，而是在某个容器中展示，可以传 `container`：

```js
const container = document.querySelector('.dashboard-container')

createScreenUnitAdapter({
  designWidth: 1920,
  designHeight: 1080,
  container
})
```

如果容器尺寸需要自定义读取：

```js
createScreenUnitAdapter({
  designWidth: 1920,
  designHeight: 1080,
  container: () => {
    const el = document.querySelector('.dashboard-container')
    return {
      width: el.clientWidth,
      height: el.clientHeight
    }
  }
})
```

## 5. 路由缓存 / tab 切换

如果页面使用 `keep-alive` 或 tab 切换，页面重新显示时建议手动更新：

```js
activated() {
  this.$screenAdapter && this.$screenAdapter.update()
}
```

Vue3：

```js
import { onActivated } from 'vue'

onActivated(() => {
  screenAdapter.update()
})
```

## 6. ECharts 自适应

图表容器使用真实尺寸变化，推荐 `ResizeObserver`：

```js
import { bindEChartsResize } from '@/utils/echartsResize'

this.chart = echarts.init(this.$refs.chartRef)
this.stopResize = bindEChartsResize(this.$refs.chartRef, this.chart)
```

销毁：

```js
beforeDestroy() {
  this.stopResize && this.stopResize()
  this.chart && this.chart.dispose()
}
```

## 7. 常见问题

### 页面没有居中

检查 `.screen-page` 是否使用了：

```scss
@include screen-page;
```

或者手写：

```css
left: var(--screen-left);
top: var(--screen-top);
width: var(--screen-width);
height: var(--screen-height);
```

### su() 不生效

确认 SCSS 文件中引入了：

```scss
@use '@/styles/screen-unit' as *;
```

如果项目 Sass 版本较旧，不支持 `@use`，可以改成：

```scss
@import '@/styles/screen-unit';
```

### 字体太小

可以使用 `fsc()`：

```scss
.title {
  font-size: fsc(14, 18, 24);
}
```

意思是：最小 14px，按设计稿 18px 缩放，最大 24px。

### 超宽屏左右留边

这是 `contain` 模式的正常表现。它保证不变形、不裁切。

如果你希望铺满，可以切到 `cover`，但可能裁切内容：

```js
createScreenUnitAdapter({
  mode: 'cover'
})
```
