# TalkSketch - AI语音绘图工具

> 🎨 用声音创作艺术 - 七牛云AI挑战赛作品

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)

## 📖 项目简介

TalkSketch 是一款创新的AI语音绘图工具，让用户通过纯语音指令完成绘图创作，无需鼠标和键盘操作。采用Apple极简设计风格，提供流畅自然的交互体验。

### 核心特性

- 🎤 **纯语音控制** - 完全通过语音完成所有操作
- 🎨 **智能指令解析** - 自然语言理解，支持组合指令
- ⚡ **实时反馈** - 即时语音确认和状态显示
- 🎯 **零成本部署** - 纯前端架构，无需服务器
- 📱 **响应式设计** - 支持桌面和移动设备
- 🌙 **深色模式** - 自动适配系统主题

## 🚀 快速开始

### 在线体验

```bash
# 克隆项目
git clone https://github.com/your-username/TalkSketch.git
cd TalkSketch

# 使用本地服务器打开（需要HTTPS或localhost）
# 方式1: Python
python -m http.server 8000

# 方式2: Node.js
npx serve

# 访问 http://localhost:8000
```

### 浏览器要求

- ✅ Chrome 90+（推荐）
- ✅ Edge 90+
- ✅ Safari 14+（macOS/iOS）
- ❌ Firefox（Web Speech API支持有限）

⚠️ **重要**: 语音识别需要HTTPS或localhost环境

## 💡 使用指南

### 基础操作

1. **按住麦克风按钮**并说话
2. **松开按钮**完成识别
3. 系统自动执行指令并语音反馈

### 支持的指令

#### 🖌️ 基础绘图
```
"画一条线"
"画一个圆"
"画一个方块"
```

#### 🎨 颜色控制
```
"设置颜色为红色"
"改成蓝色"
"变成绿色"
```

#### 📏 线条粗细
```
"线条变粗"
"线条变细"
```

#### 📍 位置指定
```
"在左边画一个圆"
"在中间画一条线"
"在上面画一个方块"
```

#### 🎯 组合指令
```
"画一个红色的大圆"
"在左边画一个蓝色的方块"
"在中间画一条粗线"
```

#### 🛠️ 操作控制
```
"清空画布"
"撤销"
```

### 支持的属性

| 类型 | 选项 |
|------|------|
| **图形** | 线条、圆形、矩形 |
| **颜色** | 红、蓝、绿、黄、黑、白、紫、橙 |
| **尺寸** | 小、中、大 |
| **位置** | 左边、右边、中间、上面、下面 |
| **线宽** | 细、中、粗 |

## 🏗️ 技术架构

### 技术栈

- **前端框架**: Vue 3 (CDN, Composition API)
- **绘图引擎**: Canvas 2D API
- **语音识别**: Web Speech API
- **语音合成**: Web Speech API (TTS)
- **设计风格**: Apple官网极简风格
- **架构模式**: 纯前端SPA

### 项目结构

```
TalkSketch/
├── index.html              # 主页面
├── css/
│   ├── reset.css          # CSS重置
│   ├── variables.css      # CSS变量
│   └── main.css           # 主样式
├── js/
│   ├── app.js             # Vue应用主文件
│   ├── composables/       # Vue组合式函数
│   │   ├── useCanvas.js   # Canvas绘图引擎
│   │   ├── useVoice.js    # 语音识别
│   │   └── useCommand.js  # 指令解析
│   └── utils/             # 工具函数
│       ├── constants.js   # 常量配置
│       └── parser.js      # 指令解析器
├── docs/
│   ├── DESIGN.md          # 系统设计文档
│   └── FRONTEND_GUIDE.md  # 前端开发规范
└── README.md
```

### 核心模块

#### 1. Canvas绘图引擎 (`useCanvas`)
- 基础图形绘制（线条、圆形、矩形）
- 历史栈管理（撤销功能）
- 颜色和线宽控制
- 画布状态快照

#### 2. 语音识别模块 (`useVoice`)
- Web Speech API封装
- 中文语音识别
- TTS语音反馈
- 错误处理

#### 3. 指令解析引擎 (`useCommand`)
- 规则引擎解析
- 自然语言理解
- 关键词提取
- 指令验证

## 📊 成本控制策略

### 零成本方案

本项目采用完全免费的技术方案：

| 组件 | 方案 | 成本 |
|------|------|------|
| 语音识别 | Web Speech API | ✅ 免费 |
| 语音合成 | Web Speech API | ✅ 免费 |
| 指令解析 | 本地规则引擎 | ✅ 免费 |
| 绘图渲染 | Canvas 2D API | ✅ 免费 |
| 托管部署 | GitHub Pages | ✅ 免费 |

**总成本**: 0元

### 性能优化

- ✅ Canvas操作使用requestAnimationFrame
- ✅ 历史栈限制20条（内存控制）
- ✅ 语音识别防抖处理
- ✅ 响应式Canvas尺寸

## 🎯 设计亮点

### Apple风格UI

- **极简主义**: 去除一切不必要的装饰
- **大量留白**: 让内容呼吸
- **柔和阴影**: 营造深度感
- **统一圆角**: 8px/16px/24px
- **流畅动画**: 200-300ms，cubic-bezier缓动

### 配色方案

```css
/* 主色调 */
--color-primary: #0071e3;      /* Apple蓝 */
--color-bg-primary: #fbfbfd;   /* 淡灰背景 */
--color-surface: #ffffff;      /* 纯白表面 */
--color-text-primary: #1d1d1f; /* 深灰文字 */
```

### 交互设计

- 🎤 **按住说话**: 直观的语音输入方式
- 💬 **即时反馈**: 实时状态显示和语音确认
- 🎨 **可视化状态**: 当前颜色和线宽预览
- ✨ **微动画**: 按钮悬停、脉冲效果

## 📝 开发文档

详细文档请查看：

- [系统架构设计](docs/DESIGN.md)
- [前端开发规范](docs/FRONTEND_GUIDE.md)
- [实施计划](IMPLEMENTATION_PLAN.md)

## 🔧 开发指南

### 本地开发

```bash
# 1. 克隆项目
git clone https://github.com/your-username/TalkSketch.git
cd TalkSketch

# 2. 启动本地服务器
python -m http.server 8000

# 3. 打开浏览器访问
open http://localhost:8000
```

### 代码规范

- ES6+ 语法
- Vue 3 Composition API
- 模块化设计
- 清晰的变量命名
- 关键逻辑添加注释

### Git提交规范

```
feat: 新功能
fix: Bug修复
refactor: 重构
style: 代码格式
docs: 文档更新
test: 测试相关
```

## 🎬 演示视频

📹 [观看演示视频](demo/video-link.txt)

演示内容：
- 基础绘图功能
- 语音指令识别
- 颜色和尺寸控制
- 位置指定
- 组合指令示例

## 🏆 比赛信息

- **赛事**: 七牛云AI挑战赛
- **时间**: 2026年6月12日 - 6月14日
- **议题**: AI语音绘图工具
- **特色**: 纯语音控制，无鼠标键盘操作

## 📄 许可证

本项目采用 [MIT License](LICENSE) 开源协议。

## 🙏 致谢

- Vue.js 团队 - 优秀的前端框架
- Web Speech API - 强大的语音能力
- Apple Design - 设计灵感来源
- 七牛云 - 提供比赛平台

## 👤 作者

**Santaz**

- GitHub: [@Santaz](https://github.com/Santaz)
- Email: santaz@example.com

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

---

**🎨 TalkSketch - 让创作更自由，让艺术触手可及**
