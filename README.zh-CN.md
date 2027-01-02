[English](README.md) | 简体中文

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/brand/v02/lockup-horizontal-dark.svg">
    <img src="docs/brand/v02/lockup-horizontal.svg" width="320" alt="XFormula">
  </picture>
</p>

<p align="center"><em>面向教师、学生与科研人员的离线友好公式速查工具</em></p>

覆盖数学、物理、化学、生物，搜到即复制，复制即正确，并支持离线使用。

官网：[xformula.whoitao.top](https://xformula.whoitao.top)

## 特性

- **1,171 条精选公式**：覆盖 4 大学科、24 个分类、3 个学段（小学、中学、大学）。
- **多维检索**：支持中英文名称、别名、拼音全拼与首字母、LaTeX 命令、标签与描述，并可与学科、学段、分类筛选组合。
- **KaTeX 渲染**：结合 `mhchem` 支持化学式与反应式。
- **9 种复制格式**：原始 LaTeX、`$...$`、`$$...$$`、`\(...\)`、`\[...\]`、按行内/块级自适应、MathML、SVG、PNG。
- **完整公式信息**：说明、变量表、适用条件、易错点、示例、参考来源与相关公式。
- **本地优先**：收藏、最近使用、复制格式偏好、主题与语言均保存在浏览器本地，无需账号与后端。
- **浅色 / 深色主题**、中英文界面与响应式布局。
- **三端形态**：Web、桌面端（Tauri 2，可离线使用）与 Chrome 扩展（Manifest V3，内置数据）。

## 界面截图

![XFormula Web 端](docs/images/web.png)

<p align="left">
  <img src="docs/images/extension.png" alt="XFormula Chrome 扩展 popup" width="320" />
</p>

## 项目结构

| 路径                | 说明                                               |
| ------------------- | -------------------------------------------------- |
| `apps/web`          | Next.js 静态导出站点，包含中英文路由、SEO 与下载页 |
| `apps/desktop`      | Tauri 2 桌面壳，复用 `apps/web` 的静态导出产物     |
| `apps/extension`    | Chrome MV3 扩展，提供可离线使用的 popup            |
| `packages/formulas` | 公式 JSON 数据、Zod 校验、校验脚本与搜索索引生成   |
| `packages/core`     | 搜索、渲染、复制/导出、埋点、存储与偏好逻辑        |
| `packages/i18n`     | 中英文文案与国际化 Provider                        |
| `packages/ui`       | 共享组件、样式、主题与品牌标志                     |

## 技术栈

- **Monorepo**：pnpm workspace
- **Web**：Next.js 16（静态导出）、React 19、Tailwind CSS 4
- **桌面端**：Tauri 2（Rust）
- **扩展**：Chrome Manifest V3、Vite
- **渲染与搜索**：KaTeX、MiniSearch、pinyin-pro
- **校验与工具**：Zod、TypeScript、ESLint、Prettier、Vitest

## 快速开始

### 环境要求

- Node.js 22+
- pnpm 12.21.0（建议使用 `corepack enable`）
- 仅桌面端需要 Rust 工具链与 Tauri 系统依赖

### 安装与运行

```bash
pnpm install
pnpm dev
```

`pnpm dev` 会先构建搜索索引，再在 `http://localhost:3500` 启动 Web 开发服务器。

构建生产静态产物：

```bash
pnpm build
pnpm --filter @xformula/web preview
```

静态产物输出到 `apps/web/out`。

### 桌面端与扩展

```bash
# 桌面端（需要 Rust 与 Tauri 系统依赖）
pnpm desktop:dev
pnpm desktop:build

# Chrome 扩展（在浏览器中加载 apps/extension/dist 为已解压扩展）
pnpm build:extension
```

## 常用脚本

| 命令                           | 说明                                                          |
| ------------------------------ | ------------------------------------------------------------- |
| `pnpm dev`                     | 构建搜索索引并启动 Web 开发服务器                             |
| `pnpm build`                   | 校验内容、构建索引并导出 Web 静态站点                         |
| `pnpm validate:content`        | 按 Schema 校验全部公式文件                                    |
| `pnpm build:index`             | 重新生成 `packages/formulas/generated` 下的公式数据与搜索索引 |
| `pnpm check:i18n`              | 校验中英文文案 key 是否一一对应                               |
| `pnpm lint`                    | 运行 ESLint                                                   |
| `pnpm typecheck`               | 对全部工作区执行 TypeScript 类型检查                          |
| `pnpm test`                    | 运行 Vitest 单元测试                                          |
| `pnpm format:check`            | 使用 Prettier 检查格式                                        |
| `pnpm verify`                  | 执行完整校验、构建、测试与冒烟检查流水线                      |
| `pnpm theme:smoke`             | 对静态导出产物执行主题冒烟检查                                |
| `pnpm desktop:version:check`   | 校验桌面端版本文件与发布 tag 是否一致                         |
| `pnpm extension:version:check` | 校验扩展版本文件与发布 tag 是否一致                           |

## 公式内容

公式定义以 JSON 文件存放在 `packages/formulas/data/{math,physics,chemistry,biology}` 下，构建时通过 Zod 校验并生成搜索索引。

新增或修改公式后执行：

```bash
pnpm validate:content
pnpm build:index
```

生成文件位于 `packages/formulas/generated/`，不纳入 Git 跟踪。

## 发布

- **Web**：`main` 分支由 Vercel 构建并部署静态导出站点。
- **桌面端**：推送 `desktop-vX.Y.Z` tag 触发草稿发布流水线（macOS Apple Silicon / Intel 与 Windows x64），详见 [docs/desktop-release.md](docs/desktop-release.md)。
- **扩展**：推送 `extension-vX.Y.Z` tag 触发构建、打包并上传到 GitHub 草稿 Release。

## 文档

- [产品需求文档](docs/PRD.md)
- [轻量埋点](docs/analytics.md)
- [Web 设计稿](docs/design/index.html)
- [品牌规范](docs/brand/brand-sheet.html)
- [桌面端发布指南](docs/desktop-release.md)
