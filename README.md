# 折射放大镜 · 蓝调液态玻璃

面向 **DeepSeek Harness Web（DSH）** 的原创插件：全界面 DeepSeek 蓝调液态玻璃主题 + 侧边栏底部可拖动的真实光学折射放大镜。

折射数学与 SVG 滤镜管线受 MIT 许可的 [Sasivisvan/Glass-Morphism](https://github.com/Sasivisvan/Glass-Morphism) 启发，本插件为独立重写；归属与许可见 `NOTICE.md`、`LICENSE`。

## 功能

### 蓝调液态玻璃主题（启用即生效）

- 通过 DSH 官方 `ctx.theme.overrideTokens` 注册 50 组浅色 / 深色主题 token：DeepSeek 蓝极光背景、点阵纹理、半透明侧边栏 / 卡片 / 输入框 / 代码块 / 消息气泡、蓝色强调控件与滚动条。
- **真实折射（Chromium）**：启动时生成 4 组圆角矩形 Snell 位移 + 镜面高光贴图，注入 SVG 滤镜精灵，通过 `backdrop-filter: blur(0px) url(#rl-refract-…)` 应用到按钮、输入框、开关、选项卡、卡片、菜单、输入面板与设置面板；按下时切换更强折射滤镜。非 Chromium 自动退回普通模糊，不伪造折射。
- **全组件覆盖**：按钮、`[role="button"]`、选项卡、开关、输入框、文本域、下拉框、搜索框、卡片、标签 / 徽标 / 胶囊、菜单行、tooltip、listbox 均带玻璃高光、内发光与柔和阴影。
- **物理光感**：全屏流动极光层 + 跟随鼠标的柔光层；点击时组件执行弹性压缩回弹，并在点击处产生水滴高光与双层涟漪。
- **全圆角 + 文字留白**：所有组件统一圆角（默认 `16px`，胶囊 / 开关 / 标签 `999px`，面板 `18px`，输入面板 / 设置弹窗 `28px`），并保留文字内边距，避免文字贴在圆角上。
- **放大镜**：侧边栏底部按钮开关一个 168px 圆形透镜，可拖动或方向键移动；设置面板包含放大强度、雾化程度、颜色饱和度与恢复默认；`Esc` 关闭设置面板或透镜并恢复焦点。

## 安装

- **DSH 插件管理器**：Plugins → Add plugin，选择本目录。
- **DSH CLI**：`dsh plugin --profile web add <本目录绝对路径>`
- 本地开发链接：`node_modules/@local/refraction-loupe -> 本目录`

无需构建脚本、安装脚本或第三方依赖。客户端声明注入 `slots`、`locale`、`theme`，以及 `@deepseek-ai/dsh-client-locale`、`@deepseek-ai/dsh-client-ui-layout`、`@deepseek-ai/dsh-client-ui-sidebar`、`@deepseek-ai/dsh-client-ui-theme`（均为 DSH Web 基础组成）。

## 使用

- 侧边栏底部“折射放大镜”按钮：打开 / 关闭透镜。
- 拖动透镜或用方向键移动（`Shift + 方向键` 大步移动）。
- 透镜右上角齿轮按钮：打开设置面板；`Esc` 关闭设置面板或透镜；点击面板外关闭设置面板。
- 点击任意按钮 / 控件可看到水滴回弹反馈。

## 浏览器与辅助功能

| 环境 | 表现 |
| --- | --- |
| Chromium（Chrome / Edge / Brave / Opera 等） | SVG `feImage` + `feDisplacementMap` 局部真实折射 + 镜面高光 |
| Firefox / Safari / iOS 浏览器 | 仅 CSS 背景模糊降级；放大镜明确标注“雾化备选 · 不折射”，放大强度禁用 |
| `prefers-reduced-transparency: reduce` | 关闭模糊、极光漂移与指针柔光，表面恢复近不透明 |
| `prefers-reduced-motion: reduce` | 关闭极光漂移与水滴回弹动画 |

## 隐私

不读取页面文字、不截图、不访问剪贴板、不发起网络请求、不持久化设置与位置；所有状态仅保存在当前页面内存中。画布仅用于在本地生成 PNG Data URL 供 SVG `feImage` 引用。

## 文件

```text
package.json         # bundle 清单、dsh.client 声明、exports
cordis.patch.yml     # insert: refraction-loupe
index.js             # Host 空入口 export function apply() {}
client.js            # 全部浏览器实现（主题、折射、水滴、放大镜）
locale/en.json       # 插件元数据（英文）
locale/zh.json       # 插件元数据（中文）
icon.svg             # 原创 36×36 镜片图标
LICENSE              # 本插件 MIT 许可
NOTICE.md            # 上游归属与 MIT 许可全文
README.md            # 本说明
.gitignore
```

## 验证

仓库不含自动化测试依赖；发布前已通过 `node --check client.js`、`node --check index.js`、清单与资源存在性检查、主题 token 与滤镜定义生成检查。实际浏览器渲染与折射观感需在真实 DSH 窗口中确认。

## English summary

**Refraction Loupe · Blue liquid glass** is an original MIT-licensed DeepSeek Harness Web plugin. It applies a DeepSeek-blue liquid-glass theme with real Chromium SVG displacement refraction, pointer-following soft light, elastic water-drop click feedback, rounded corners with safe text padding, and a draggable optical loupe with magnification/frost/saturation controls. Non-Chromium browsers use a frosted fallback and explicitly label it as not refracting. No page text is read, no screenshots are taken, and nothing is persisted. See `NOTICE.md` for upstream attribution.
