# TalkSketch 前端开发规范

## 技术栈
- **框架**: Vue 3 (CDN版本，无构建)
- **设计风格**: Apple-inspired (极简、优雅、高端)
- **语音**: Web Speech API
- **绘图**: Canvas 2D API

## 设计原则（Apple风格）

### 1. 视觉设计
- **极简主义**: 去除一切不必要的装饰
- **留白**: 大量空白空间，让内容呼吸
- **层次**: 清晰的视觉层次，通过大小和颜色区分
- **圆角**: 统一的圆角半径（8px/16px/24px）
- **阴影**: 柔和的阴影，营造深度感

### 2. 配色方案
```css
/* 主色调 */
--primary: #0071e3;      /* Apple蓝 */
--primary-hover: #0077ed;
--background: #fbfbfd;   /* 淡灰背景 */
--surface: #ffffff;      /* 纯白表面 */
--text-primary: #1d1d1f; /* 深灰文字 */
--text-secondary: #6e6e73; /* 次要文字 */
--border: rgba(0, 0, 0, 0.1); /* 淡边框 */

/* 渐变 */
--gradient-primary: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
--gradient-surface: linear-gradient(180deg, #ffffff 0%, #f5f5f7 100%);
```

### 3. 字体
- **San Francisco** (系统字体优先)
- 标题: 600-700 weight
- 正文: 400 weight
- 小字: 300 weight

### 4. 动画
- **缓动**: cubic-bezier(0.4, 0.0, 0.2, 1)
- **时长**: 200-300ms
- **流畅**: 60fps，使用transform和opacity

### 5. 布局
- **居中对齐**: 内容居中，最大宽度1200px
- **网格系统**: 12列栅格
- **间距**: 8px基准（8, 16, 24, 32, 48, 64）
- **响应式**: 移动优先

## Vue组件结构

```
App (根组件)
├── Header (顶部导航)
├── Canvas (画布区域)
├── VoiceControl (语音控制面板)
│   ├── VoiceButton
│   ├── StatusDisplay
│   └── ActionButtons
├── CommandHelp (使用提示)
└── Footer
```

## 开发要求

1. **代码规范**:
   - Vue 3 Composition API
   - 单文件组件风格（但在HTML中定义）
   - 响应式ref/reactive
   - 清晰的方法命名

2. **性能优化**:
   - Canvas操作使用requestAnimationFrame
   - 防抖/节流（语音识别）
   - 懒加载（非必要）

3. **可访问性**:
   - 语义化HTML
   - ARIA标签
   - 键盘导航支持
   - 高对比度文字

4. **浏览器兼容**:
   - Chrome 90+（主要）
   - Edge 90+
   - Safari 14+（Web Speech API支持）

## 文件结构

```
TalkSketch/
├── index.html           # 主页面（包含Vue组件定义）
├── css/
│   ├── reset.css       # CSS重置
│   ├── variables.css   # CSS变量（颜色、间距等）
│   ├── layout.css      # 布局样式
│   └── components.css  # 组件样式
├── js/
│   ├── app.js          # Vue应用主文件
│   ├── composables/    # Vue组合式函数
│   │   ├── useCanvas.js
│   │   ├── useVoice.js
│   │   └── useCommand.js
│   └── utils/          # 工具函数
│       ├── parser.js
│       └── constants.js
├── docs/
│   └── DESIGN.md
└── README.md
```

## PR拆分策略

1. **PR#1**: 项目初始化 + Apple风格基础CSS
2. **PR#2**: Vue应用骨架 + 响应式布局
3. **PR#3**: Canvas组件 + 绘图引擎
4. **PR#4**: 语音识别composable
5. **PR#5**: 指令解析器
6. **PR#6**: 系统集成
7. **PR#7**: UI细节优化
8. **PR#8**: 动画和交互增强
9. **PR#9**: 文档完善

## 设计要点

### Header
- 透明背景 + 毛玻璃效果
- Logo居中
- 极简导航

### Canvas区域
- 大尺寸画布（占据主要视觉空间）
- 柔和阴影
- 圆角容器
- 白色背景

### 语音按钮
- 大尺寸（易点击）
- 微妙渐变
- 按压动效
- 麦克风图标

### 状态显示
- 卡片式设计
- 半透明背景
- 流畅过渡动画

### 帮助面板
- 可折叠
- 分类清晰
- 图标 + 文字

---

**更新时间**: 2026-06-13
**状态**: 待实施
