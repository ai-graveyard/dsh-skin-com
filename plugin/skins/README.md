# 主题源文件

这里的所有主题由 `dsh-skin-com` 加载。每个目录包含 `skin.json`、`skin.css`、明暗配色、预览、图标和双语说明。

`skin.json` 提供主题顺序和明暗预览元数据。`tokens.json` 与 `tokens.dark.json` 分别提供浅色和深色配色，`skin.css` 随 Harness 的实际明暗状态切换。单独打开的 `preview.html` 展示原始设计所用的明暗配色。

新增或修改主题后，在仓库根目录运行 `pnpm run build:plugin` 生成 `plugin/client.js`，再运行 `pnpm run check`。安装步骤和贡献指南见[项目说明](../../README.md)和[贡献指南](../../CONTRIBUTING.md)。

### 新会话动效

在 `skin.json` 中设置 `"motion": true` 后，网站、桌面插件和独立预览共用同目录的 `motion.svg`。SVG 使用透明背景和自包含的 SMIL 动画。经典主题的画布为 256 × 80，插画主题的画布为 432 × 224，原画位于底部居中的 184 × 184 区域。场景随原画等比缩放。

[motion.css](../motion.css) 负责定位和系统「减少动态效果」适配。插件构建时将 SVG 嵌入客户端。独立预览页在自己的样式中引用相对路径，以便直接打开 `preview.html`。更新网站使用的客户端截图后，请检查中英文标题与插画的对齐位置。
