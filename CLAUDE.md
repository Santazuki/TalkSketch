# TalkSketch 项目开发规范

本文档为 Claude Code 提供项目开发规范和最佳实践指引。

---

## 项目概述

**项目名称**: TalkSketch - AI 语音绘图工具  
**技术栈**: TypeScript + Vue 3 + Vite + Web Speech API  
**开发规范**: 七牛云实训营作品提交规范

---

## Git 工作流规范

### 分支策略

#### 主分支（main）

- **用途**: 生产就绪的稳定代码
- **保护**: 禁止直接推送，所有改动必须通过 PR
- **合并**: 仅通过审查通过的 PR 合并

#### 功能分支（feature branches）

- **命名规范**:
  - `feat/功能名称` - 新功能开发
  - `fix/修复名称` - Bug 修复
  - `refactor/重构名称` - 代码重构
  - `docs/文档名称` - 文档更新
  - `test/测试名称` - 测试相关
  - `chore/任务名称` - 构建、配置等杂项

- **创建方式**:

  ```bash
  git checkout main
  git pull origin main
  git checkout -b feat/新功能名称
  ```

- **开发流程**:
  1. 从最新的 main 分支创建功能分支
  2. 在功能分支上进行开发
  3. 提交有意义的 commit
  4. 推送到远程仓库
  5. 创建 PR 请求合并到 main

### PR（Pull Request）规范

#### PR 创建要求

**1. 每个 PR 只做一件事**

- ✅ 好的例子：
  - PR #1: feat: 添加语音识别功能
  - PR #2: feat: 添加指令解析器
  - PR #3: test: 添加单元测试
- ❌ 坏的例子：
  - PR #1: 添加语音识别 + 指令解析 + 单元测试 + 文档

**2. PR 标题规范**
使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：

```
<type>: <description>

类型（type）：
- feat: 新功能
- fix: Bug 修复
- docs: 文档更新
- style: 代码格式化（不影响功能）
- refactor: 重构（既不是新功能也不是修复）
- test: 测试相关
- chore: 构建、配置、依赖等
- perf: 性能优化
```

**示例**：

- `feat: 添加语音识别功能`
- `fix: 修复 Canvas 绘图偏移问题`
- `docs: 更新 README 依赖列表`
- `refactor: 重构指令解析器为 TypeScript`
- `test: 添加 CommandParser 单元测试`

**3. PR 描述必须包含**

```markdown
## 功能描述

说明本 PR 新增/修改了什么功能，为什么需要这个改动。

## 实现思路

简要说明技术选型或核心实现逻辑。

- 使用了哪些技术
- 关键的设计决策
- 重要的文件变更

## 测试方式

如何验证该功能正常运行。
\`\`\`bash

# 示例命令

npm test
npm run dev
\`\`\`

## 符合规范

- [ ] 代码通过 ESLint 检查
- [ ] 代码通过 TypeScript 类型检查
- [ ] 添加了必要的测试
- [ ] 文档已更新
```

**4. PR 大小控制**

- 建议每个 PR 变更文件数 ≤ 20 个
- 建议每个 PR 代码行数 ≤ 500 行
- 大功能应拆分为多个小 PR

**5. PR 合并前检查**

- ✅ CI 检查全部通过（ESLint、TypeScript、Tests、Build）
- ✅ 代码审查通过
- ✅ 无冲突
- ✅ PR 描述完整

#### PR 合并流程

```bash
# 1. 创建功能分支
git checkout -b feat/新功能

# 2. 开发并提交
git add .
git commit -m "feat: 实现新功能"

# 3. 推送到远程
git push -u origin feat/新功能

# 4. 在 GitHub 上创建 PR
gh pr create --title "feat: 添加新功能" \
  --body "$(cat <<'EOF'
## 功能描述
...

## 实现思路
...

## 测试方式
...
EOF
)" --base main

# 5. 等待 CI 检查通过

# 6. 合并到 main（通过 GitHub 界面或 gh CLI）
gh pr merge <pr-number> --squash --delete-branch
```

---

## Commit 规范

### Commit Message 格式

```
<type>(<scope>): <subject>

<body>

<footer>
```

**示例**：

```
feat(parser): 添加颜色识别功能

- 支持 8 种基础颜色识别
- 添加颜色名称映射
- 更新测试用例

Closes #123
```

### Commit 最佳实践

1. **原子性**: 每个 commit 只做一件事
2. **完整性**: 每个 commit 都应该是可编译、可运行的
3. **描述清晰**: 说明做了什么，为什么做
4. **频繁提交**: 小步快跑，便于回滚

---

## 代码规范

### TypeScript 规范

1. **启用 strict mode**

   ```typescript
   // tsconfig.json
   {
     "compilerOptions": {
       "strict": true
     }
   }
   ```

2. **明确的类型定义**

   ```typescript
   // ✅ 好
   function parseCommand(text: string): Command | null {
     // ...
   }

   // ❌ 坏
   function parseCommand(text: any): any {
     // ...
   }
   ```

3. **使用接口定义数据结构**
   ```typescript
   // src/types.ts
   export interface Command {
     type: string;
     params?: CommandParams;
   }
   ```

### Vue 3 规范

1. **使用 Composition API**

   ```vue
   <script setup lang="ts">
   import { ref, onMounted } from 'vue';
   // ...
   </script>
   ```

2. **Props 类型定义**

   ```typescript
   interface Props {
     title: string;
     count?: number;
   }

   const props = defineProps<Props>();
   ```

### 测试规范

1. **每个模块都应有测试**
   - 文件命名: `*.test.ts`
   - 测试覆盖率目标: ≥ 80%

2. **测试结构**

   ```typescript
   describe('ModuleName', () => {
     describe('methodName', () => {
       it('应该正确处理正常输入', () => {
         // arrange
         const input = 'test';

         // act
         const result = method(input);

         // assert
         expect(result).toBe('expected');
       });
     });
   });
   ```

---

## 开发流程

### 添加新功能

```bash
# 1. 从 main 创建功能分支
git checkout main
git pull origin main
git checkout -b feat/新功能名称

# 2. 实现功能
# - 编写代码
# - 编写测试
# - 更新文档

# 3. 本地验证
npm run type-check  # TypeScript 检查
npm run lint        # ESLint 检查
npm test            # 运行测试
npm run build       # 构建检查

# 4. 提交代码
git add .
git commit -m "feat: 添加新功能"

# 5. 推送并创建 PR
git push -u origin feat/新功能名称
gh pr create --title "feat: 添加新功能" --body "..." --base main

# 6. 等待 CI 通过和代码审查

# 7. 合并到 main
gh pr merge <pr-number> --squash --delete-branch
```

### 修复 Bug

```bash
# 1. 创建修复分支
git checkout -b fix/修复问题描述

# 2. 重现 Bug
# - 编写失败的测试用例

# 3. 修复 Bug
# - 修改代码
# - 确保测试通过

# 4. 提交并创建 PR
git add .
git commit -m "fix: 修复问题描述"
git push -u origin fix/修复问题描述
gh pr create --title "fix: 修复问题描述" --body "..." --base main
```

### 更新文档

```bash
# 1. 创建文档分支
git checkout -b docs/文档更新描述

# 2. 更新文档
# - README.md
# - CHANGELOG.md
# - docs/*.md

# 3. 提交并创建 PR
git add .
git commit -m "docs: 更新文档描述"
git push -u origin docs/文档更新描述
gh pr create --title "docs: 更新文档描述" --body "..." --base main
```

---

## CI/CD 流程

### GitHub Actions 工作流

#### 1. CI 检查（.github/workflows/ci.yml）

**触发时机**: 每次推送到任何分支，每个 PR

**检查内容**:

- ESLint 代码检查
- Prettier 格式检查
- TypeScript 类型检查
- Jest 单元测试
- Vite 构建验证
- 测试覆盖率上传（Codecov）

#### 2. PR 检查（.github/workflows/pr-check.yml）

**触发时机**: PR 创建或更新

**检查内容**:

- PR 标题语义化验证
- PR 描述完整性检查
- 文件变更数量提示

#### 3. 安全扫描（.github/workflows/codeql.yml）

**触发时机**: 推送到 main/develop，每周一自动运行

**检查内容**:

- CodeQL 安全分析
- 代码漏洞检测

#### 4. 自动部署（.github/workflows/deploy.yml）

**触发时机**: 推送到 main 分支

**部署内容**:

- 构建生产版本
- 部署到 GitHub Pages

### 本地开发检查

在推送前，确保本地通过所有检查：

```bash
# 完整检查流程
npm run type-check  # TypeScript 类型检查
npm run lint        # ESLint 检查
npm run format      # Prettier 格式化
npm test            # 运行所有测试
npm run build       # 构建检查
```

---

## 禁止的操作

### ❌ 绝对禁止

1. **直接推送到 main 分支**

   ```bash
   # ❌ 禁止
   git push origin main
   ```

2. **跳过 Git Hooks**

   ```bash
   # ❌ 禁止
   git commit --no-verify
   git push --no-verify
   ```

3. **Force Push 到 main**

   ```bash
   # ❌ 禁止
   git push --force origin main
   ```

4. **在 main 分支上直接修改代码**

   ```bash
   # ❌ 禁止
   git checkout main
   # 编辑文件
   git commit -m "直接修改"
   ```

5. **创建没有描述的 PR**
   ```bash
   # ❌ 禁止
   gh pr create --title "更新" --body ""
   ```

### ⚠️ 需要谨慎

1. **修改已推送的 commit**

   ```bash
   # ⚠️ 仅在功能分支上，且未创建 PR 前
   git commit --amend
   git push --force origin feat/分支名
   ```

2. **合并多个 commit**
   ```bash
   # ⚠️ 仅在功能分支上
   git rebase -i main
   ```

---

## 最佳实践

### 1. 保持 main 分支整洁

- 所有功能开发在独立分支
- 通过 PR 合并，保留审查记录
- 定期清理已合并的远程分支

### 2. 小步快跑

- 每个 PR 解决一个问题
- 频繁提交，便于回滚
- 及时合并，减少冲突

### 3. 代码质量优先

- 编写测试（TDD）
- 代码审查（Code Review）
- 自动化检查（CI/CD）

### 4. 文档同步更新（强制规则）

**每次功能/修复必须同步更新文档并推送到远程**

#### 文档更新清单

每个 PR 合并后，必须立即执行以下步骤：

1. **更新 CHANGELOG.md**

   ```markdown
   - 添加本次 PR 的记录
   - 更新项目统计数据
   - 记录重要的技术决策
   ```

2. **更新 README.md**（如果适用）

   ```markdown
   - 新增功能：更新功能列表
   - API 变更：更新使用示例
   - 依赖变更：更新依赖列表
   - 配置变更：更新配置说明
   ```

3. **更新 DESIGN.md**（如果适用）

   ```markdown
   - 架构变更：更新架构图
   - 模块变更：更新模块说明
   - 技术选型变更：更新技术栈
   ```

4. **更新相关技术文档**
   ```markdown
   - API 文档
   - 开发指南
   - 部署文档
   ```

#### 文档同步流程（强制执行）

```bash
# 1. PR 合并后，立即更新文档
git checkout main
git pull origin main

# 2. 更新相关文档
vim CHANGELOG.md    # 添加 PR 记录
vim README.md       # 更新功能说明（如需要）
vim docs/DESIGN.md  # 更新设计文档（如需要）

# 3. 提交文档更新
git add CHANGELOG.md README.md docs/
git commit -m "docs: 更新 PR #X 的相关文档

- 更新 CHANGELOG.md：添加 PR #X 记录
- 更新 README.md：添加新功能说明
- 更新项目统计数据

Co-Authored-By: Claude Opus 4.7 <noreply@anthropic.com>"

# 4. 立即推送到远程（强制）
git push origin main
```

#### 文档更新示例

**场景 1：添加新功能**

```bash
# PR #10: feat: 添加三角形绘制功能
# 合并后必须更新：

# CHANGELOG.md
### 2026-06-14 10:30 | 新功能：三角形绘制
- PR #10: feat: 添加三角形绘制功能
- 实现：支持"画一个三角形"指令
- 测试：添加 5 个单元测试

# README.md
#### 🖌️ 基础绘图
```

"画一条线"
"画一个圆"
"画一个方块"
"画一个三角形" ← 新增

```

# 然后推送
git add . && git commit -m "docs: 更新三角形功能文档" && git push origin main
```

**场景 2：修复 Bug**

```bash
# PR #11: fix: 修复圆形绘制偏移问题
# 合并后必须更新：

# CHANGELOG.md
### 2026-06-14 11:00 | Bug 修复
- PR #11: fix: 修复圆形绘制偏移问题
- 问题：圆心计算错误导致位置偏移
- 修复：调整坐标计算逻辑

# 然后推送
git add . && git commit -m "docs: 记录 Bug 修复" && git push origin main
```

**场景 3：重构代码**

```bash
# PR #12: refactor: 重构绘图引擎
# 合并后必须更新：

# CHANGELOG.md + DESIGN.md
- 更新架构图
- 更新模块说明
- 记录重构原因和影响

# 然后推送
git add . && git commit -m "docs: 更新重构文档" && git push origin main
```

#### 检查清单（每次 PR 合并后）

- [ ] CHANGELOG.md 已更新
- [ ] README.md 已更新（如需要）
- [ ] DESIGN.md 已更新（如需要）
- [ ] 项目统计已更新
- [ ] 文档已推送到远程
- [ ] GitHub 仓库可以看到最新文档

#### 违反规则的后果

**❌ 禁止的行为**：

- PR 合并后不更新文档
- 文档更新但不推送到远程
- 多个 PR 合并后才批量更新文档

**✅ 正确的做法**：

- 每个 PR 合并后立即更新相关文档
- 更新完成后立即推送到远程
- 保持本地和远程文档同步

### 5. 持续集成

- 确保 CI 通过再合并
- 修复 CI 问题优先级高
- 定期更新依赖

---

## 紧急情况处理

### Hotfix 流程

紧急修复生产问题：

```bash
# 1. 从 main 创建 hotfix 分支
git checkout main
git checkout -b fix/hotfix-问题描述

# 2. 快速修复
# - 最小化改动
# - 添加测试

# 3. 快速 PR
gh pr create --title "fix: 紧急修复问题" \
  --body "紧急修复：..." \
  --base main

# 4. 快速审查和合并
gh pr merge <pr-number> --squash --delete-branch
```

---

## 工具配置

### Git Hooks（Husky）

**pre-commit** - 提交前自动检查：

- ESLint 检查暂存文件
- Prettier 格式化暂存文件
- TypeScript 类型检查（如果修改了 .ts 文件）

**配置位置**: `.husky/pre-commit`

### lint-staged

**作用**: 仅检查暂存的文件，提升检查速度

**配置位置**: `.lintstagedrc.json`

---

## 常见问题

### Q1: PR 冲突如何解决？

```bash
# 1. 切换到功能分支
git checkout feat/功能名称

# 2. 拉取最新 main
git fetch origin main

# 3. 合并 main 或 rebase
git merge origin/main
# 或
git rebase origin/main

# 4. 解决冲突后推送
git push origin feat/功能名称
```

### Q2: CI 检查失败怎么办？

1. 查看 GitHub Actions 日志
2. 本地复现问题
3. 修复后重新推送
4. CI 会自动重新运行

### Q3: 如何撤销错误的提交？

```bash
# 未推送的 commit
git reset --soft HEAD~1  # 保留改动
git reset --hard HEAD~1  # 丢弃改动

# 已推送的 commit（功能分支）
git revert <commit-hash>
git push origin feat/分支名
```

---

## 项目特定规则

### 1. 测试覆盖率要求

- 核心模块（parser、drawing、speech）: ≥ 80%
- 新增功能必须包含测试
- PR 不降低整体覆盖率

### 2. 文档更新要求

- 新增功能更新 README.md
- 重要变更记录到 CHANGELOG.md
- API 变更更新 docs/

### 3. 依赖管理

- 使用 `npm ci` 而不是 `npm install`
- 新增依赖在 PR 中说明原因
- 定期更新依赖（通过 Dependabot）

---

## 参考资源

- [Conventional Commits](https://www.conventionalcommits.org/)
- [Git Flow](https://nvie.com/posts/a-successful-git-branching-model/)
- [TypeScript 官方文档](https://www.typescriptlang.org/)
- [Vue 3 官方文档](https://vuejs.org/)
- [Jest 官方文档](https://jestjs.io/)

---

**文档版本**: v1.0  
**最后更新**: 2026-06-13  
**维护者**: Santazuki
