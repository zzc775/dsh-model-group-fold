# Changelog / 更新记录

## v0.2.0 — 2026-12-03

### English

- First release from the `zzc775/dsh-model-group-fold` fork, based on kuangry's original project.
- Refined the model picker into rounded provider cards with clearer model-row backgrounds and boundaries, using DSH light/dark theme tokens.
- Documented session-scoped folding, temporary expansion during search, and the locate-current-model action.
- Improved keyboard navigation and focus/highlight feedback; prevented folded, hidden models from being selected through the picker keyboard flow.
- Improved accessibility state synchronization and cleanup of listeners, timers, animation frames, and temporary DOM attributes.
- Added DOM regression tests and bilingual usage/development documentation. DOM tests do not verify real-browser visual layout.

### 中文

- 基于 kuangry 原始项目建立 `zzc775/dsh-model-group-fold` fork 的首个版本。
- 调整为圆角供应商卡片，增强模型项底色和边界，并使用 DSH 亮色/暗色主题变量。
- 完善会话内折叠状态、搜索时临时展开及定位当前模型的说明。
- 改进键盘导航与焦点/高亮反馈，避免通过键盘流程选中已折叠隐藏的模型。
- 改进辅助技术状态同步，并完善事件监听器、计时器、动画帧和临时 DOM 属性的清理。
- 增加 DOM 回归测试及中英文使用/开发文档。DOM 测试不验证真实浏览器视觉布局。
