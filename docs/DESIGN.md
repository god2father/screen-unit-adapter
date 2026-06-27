# 设计说明

## 为什么用 su($px)

大屏设计稿通常是固定比例，例如 1920 × 1080。开发时如果直接写 px，在 1366 × 768、2560 × 1440、3840 × 2160 等屏幕上会出现尺寸不一致。

`su($px)` 的意义是：

```scss
.card {
  width: su(460);
}
```

这表示：

> 这个卡片在 1920 × 1080 设计稿里是 460px，实际显示时自动按屏幕比例换算。

## 核心公式

默认 `contain` 模式：

```js
scale = Math.min(
  realWidth / designWidth,
  realHeight / designHeight
)
```

如果设计稿是 1920 × 1080，实际屏幕是 3840 × 2160：

```text
scale = Math.min(3840 / 1920, 2160 / 1080) = 2
su(100) = 200px
```

如果实际屏幕是 1366 × 768：

```text
scale = Math.min(1366 / 1920, 768 / 1080) ≈ 0.711
su(100) ≈ 71.1px
```

## 和 transform: scale() 的区别

### transform 缩放

```css
.screen {
  width: 1920px;
  height: 1080px;
  transform: scale(0.711);
}
```

页面内部仍然是 1920 × 1080，只是最终整体缩放。

### su() 动态单位

```scss
.card {
  width: su(460);
  font-size: fs(18);
}
```

每个元素自己的真实尺寸就是适配后的尺寸，不依赖整体 transform。

## 适合场景

适合：

- 数据大屏
- 驾驶舱
- 监控看板
- 16:9 设计稿
- ECharts 大屏
- 工业流程图
- 数字孪生背景

不适合：

- 普通后台 CRUD 页面
- 移动端响应式页面
- 强交互表单页面
- 需要真正多端重排的页面

## 推荐项目规范

1. 大屏根容器统一使用 `.screen-host` 和 `.screen-page`。
2. 所有来自设计稿的尺寸统一使用 `su()`。
3. 字体建议用 `fs()` 或 `fsc()`。
4. 图表容器宽高使用 `su()` 或百分比。
5. ECharts 使用 `ResizeObserver` 做自适应。
6. 不使用 `scaleX` / `scaleY` 拉伸页面。
7. 超宽屏允许留边，不强行铺满导致变形。
