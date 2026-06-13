# 项目目录结构

本文档描述 TalkSketch 项目的标准目录结构。

## 根目录结构

```
TalkSketch/
├── .github/                    # GitHub 配置
│   ├── workflows/             # GitHub Actions 工作流
│   │   ├── ci.yml            # 持续集成
│   │   ├── deploy.yml        # 自动部署
│   │   ├── pr-check.yml      # PR 检查
│   │   └── codeql.yml        # 安全扫描
│   └── dependabot.yml        # 依赖更新配置
│
├── .husky/                    # Git Hooks
│   └── pre-commit            # 提交前检查
│
├── docs/                      # 文档目录
│   ├── DESIGN.md             # 系统设计文档
│   ├── FRONTEND_GUIDE.md     # 前端开发规范
│   └── archive/              # 归档文件（覆盖率报告等）
│
├── src/                       # 源代码目录
│   ├── drawing/              # 绘图模块
│   │   ├── CanvasManager.ts # Canvas 管理器
│   │   └── history.ts       # 历史记录管理
│   │
│   ├── parser/               # 指令解析模块
│   │   ├── CommandParser.ts     # 指令解析器
│   │   └── CommandParser.test.ts # 单元测试
│   │
│   ├── speech/               # 语音模块
│   │   ├── SpeechRecorder.ts # 语音识别
│   │   └── TTS.ts           # 文本转语音
│   │
│   ├── styles/               # 样式文件
│   │   ├── reset.css        # 样式重置
│   │   ├── variables.css    # CSS 变量
│   │   ├── main.css         # 主样式
│   │   └── style.css        # 附加样式
│   │
│   ├── utils/                # 工具模块
│   │   └── constants.ts     # 常量配置
│   │
│   ├── App.vue               # 主组件
│   ├── main.ts               # 应用入口
│   ├── types.ts              # TypeScript 类型定义
│   └── vite-env.d.ts         # Vite 环境声明
│
├── .eslintignore              # ESLint 忽略配置
├── .eslintrc.cjs              # ESLint 配置
├── .gitignore                 # Git 忽略配置
├── .lintstagedrc.json         # lint-staged 配置
├── .prettierrc.cjs            # Prettier 配置
├── CHANGELOG.md               # 项目进展记录
├── README.md                  # 项目说明
├── index.html                 # HTML 入口
├── jest.config.js             # Jest 测试配置
├── package.json               # 项目依赖配置
├── tsconfig.json              # TypeScript 配置
├── tsconfig.node.json         # Node TypeScript 配置
└── vite.config.ts             # Vite 构建配置
```

## 目录说明

### 源代码目录 (`src/`)

采用功能模块化组织方式，每个模块负责单一职责：

#### 1. `drawing/` - 绘图模块

负责 Canvas 绘图相关功能：

- `CanvasManager.ts`: Canvas 管理器，封装绘图 API
- `history.ts`: 历史记录管理，支持撤销功能

#### 2. `parser/` - 指令解析模块

负责语音指令解析：

- `CommandParser.ts`: 指令解析器，解析自然语言
- `CommandParser.test.ts`: 单元测试（100% 覆盖率）

#### 3. `speech/` - 语音模块

负责语音交互：

- `SpeechRecorder.ts`: 语音识别封装
- `TTS.ts`: 文本转语音封装

#### 4. `styles/` - 样式模块

集中管理样式文件：

- `reset.css`: 浏览器样式重置
- `variables.css`: CSS 变量定义
- `main.css`: 主要样式
- `style.css`: 附加样式

#### 5. `utils/` - 工具模块

通用工具和配置：

- `constants.ts`: 常量定义（颜色、尺寸、位置等）

#### 6. 核心文件

- `App.vue`: Vue 3 主组件
- `main.ts`: 应用入口
- `types.ts`: TypeScript 类型定义
- `vite-env.d.ts`: Vite 环境类型声明

### 配置目录

#### `.github/` - GitHub 配置

- `workflows/`: GitHub Actions 工作流
  - `ci.yml`: 代码检查、类型检查、测试
  - `deploy.yml`: 自动部署到 GitHub Pages
  - `pr-check.yml`: PR 规范检查
  - `codeql.yml`: CodeQL 安全扫描
- `dependabot.yml`: 自动依赖更新

#### `.husky/` - Git Hooks

- `pre-commit`: 提交前自动运行 lint-staged

#### `docs/` - 文档目录

- `DESIGN.md`: 系统架构设计
- `FRONTEND_GUIDE.md`: 前端开发规范
- `archive/`: 归档文件（覆盖率报告等）

### 配置文件

| 文件                 | 用途                    |
| -------------------- | ----------------------- |
| `.eslintignore`      | ESLint 忽略规则         |
| `.eslintrc.cjs`      | ESLint 代码检查配置     |
| `.gitignore`         | Git 版本控制忽略规则    |
| `.lintstagedrc.json` | lint-staged 配置        |
| `.prettierrc.cjs`    | Prettier 格式化配置     |
| `jest.config.js`     | Jest 测试框架配置       |
| `tsconfig.json`      | TypeScript 编译配置     |
| `tsconfig.node.json` | Node.js TypeScript 配置 |
| `vite.config.ts`     | Vite 构建工具配置       |
| `package.json`       | npm 依赖和脚本配置      |

### 文档文件

| 文件           | 用途          |
| -------------- | ------------- |
| `README.md`    | 项目主文档    |
| `CHANGELOG.md` | 项目进展记录  |
| `index.html`   | HTML 入口文件 |

## 架构模式

### 模块化设计原则

1. **单一职责**: 每个模块只负责一个功能领域
2. **低耦合**: 模块之间通过接口通信
3. **高内聚**: 相关功能集中在同一模块
4. **可测试**: 每个模块可独立测试

### 依赖关系

```
App.vue (视图层)
    ↓
├── SpeechRecorder (语音识别)
├── TTS (语音合成)
├── CommandParser (指令解析)
│       ↓
│   constants (配置)
│
└── CanvasManager (绘图)
        ↓
    history (历史记录)
```

### 数据流

```
用户语音 → SpeechRecorder → CommandParser → CanvasManager → Canvas 渲染
                                    ↓
                                 TTS 反馈
```

## 文件命名规范

### TypeScript 文件

- 类文件: `PascalCase.ts` (例: `CanvasManager.ts`)
- 工具文件: `camelCase.ts` (例: `constants.ts`)
- 类型文件: `types.ts`

### 测试文件

- 单元测试: `*.test.ts` (例: `CommandParser.test.ts`)
- 集成测试: `*.spec.ts`

### Vue 组件

- 组件文件: `PascalCase.vue` (例: `App.vue`)

### 样式文件

- CSS 文件: `kebab-case.css` (例: `main.css`)

### 配置文件

- 配置文件: `.配置名.格式` (例: `.eslintrc.cjs`)

## 代码组织原则

### 1. 按功能模块组织

不是按文件类型（components/、utils/、services/），而是按功能领域（speech/、parser/、drawing/）

### 2. 测试与源码放在一起

测试文件与被测试文件在同一目录，方便维护

### 3. 样式独立管理

所有样式集中在 `src/styles/`，避免分散

### 4. 配置文件放在根目录

构建、测试、代码检查配置统一放根目录

## 新增模块指南

添加新功能模块时，遵循以下步骤：

1. **创建模块目录**: `src/新模块名/`
2. **添加主文件**: `ModuleName.ts`
3. **添加测试**: `ModuleName.test.ts`
4. **添加类型**: 在 `src/types.ts` 中定义
5. **添加常量**: 在 `src/utils/constants.ts` 中定义
6. **更新文档**: 更新本文档和 README.md

## 清理规则

### 应该保留

- `src/` 源代码
- `docs/` 文档
- `.github/` GitHub 配置
- `.husky/` Git hooks
- 所有配置文件
- `README.md`, `CHANGELOG.md`
- `package.json`, `index.html`

### 应该删除

- 旧的 `js/` 目录（已迁移到 `src/`）
- 旧的 `css/` 目录（已迁移到 `src/styles/`）
- `demo/` 临时目录
- 临时文档（`*_PLAN.md`, `*_SUMMARY.md`）
- 临时脚本（`fix-author.sh`）

### 应该忽略（.gitignore）

- `node_modules/` - 依赖
- `dist/` - 构建产物
- `coverage/` - 测试覆盖率
- `.claude/`, `.agents/` - 开发工具
- 临时文件、日志文件

---

**文档版本**: v1.0  
**最后更新**: 2026-06-13  
**维护者**: Santazuki
