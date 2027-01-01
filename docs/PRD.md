# XFormula 产品需求文档（PRD）

| 项目 | 内容 |
| --- | --- |
| 文档版本 | v0.5（草案，待评审） |
| 日期 | 2027-01-01 |
| 项目代号 | XFormula（正式名称待定） |
| 仓库 | `/Users/whoitao/cyber/github/xformula` |
| 技术栈 | pnpm + Monorepo + React + Next.js + Tailwind CSS + shadcn/ui + lucide-react + LaTeX（KaTeX）+ Tauri 2（Rust 桌面壳） |
| 产品形态 | Web（首发）+ Desktop（Tauri 2，M2）+ Chrome 扩展（M2）→ 富文本编辑器插件（P2） |
| 设计稿 | `docs/design/index.html`（v0.4：浅色默认 + 深色主题 + 中英切换 + 学段筛选；自定义公式页面为 P2，暂未出稿） |

---

## 1. 背景与问题

- 在 Word、飞书、Notion、微信公众号、Overleaf 等富文本/排版环境中手写 LaTeX 效率低、易错（反斜杠、花括号、环境名、定界符）。
- 常用公式高度重复：老师备课、学生作业与笔记、科研写作会反复输入同一批公式。
- 现有获取方式（搜索引擎、百科、LaTeX 教程、公式大全站）以阅读为主，缺少「按学科浏览 + 中文/符号搜索 + 一键复制成正确格式」的顺手工具。
- 公式本身是公开的通用知识，产品价值在于**整理质量、检索效率与复制体验**。

## 2. 产品定位与目标

**一句话定位**：面向教师、学生、科研人员的公式速查工具——搜到即复制，复制即正确。

### 2.1 目标用户

| 用户 | 典型场景 | 核心诉求 |
| --- | --- | --- |
| 中学生 / 大学生 | 作业、笔记、复习 | 手机/电脑快速找到公式，直接粘贴到富文本或 Markdown；看得懂、知道变量含义 |
| 教师 | 备课、课件、试卷 | 稳定排版；按教材章节/分类找；可复制带定界符或直接变成公式图片 |
| 科研人员 | 论文、报告、技术文档 | 纯 LaTeX / 块级环境；按 LaTeX 命令或符号检索；准确无误 |
| 内部内容编辑 | 批量录入与审校 | 低成本维护内容，质量可控（MVP 走 Git + PR 流程） |

### 2.2 产品目标（MVP）

1. 四大学科（数学、物理、化学、生物）核心常用公式 **≥ 500 条**，全部通过渲染校验。
2. **3 秒内完成「打开 → 搜索 → 复制」**：搜索响应 < 100ms，点击即复制并给出明确反馈。
3. 支持多种复制格式（原样、`$...$`、`$$...$$`、`\(...\)`、`\[...\]`），记住用户偏好；默认按公式类型自适应。
4. 全端响应式，手机与桌面均可用；核心页面可被搜索引擎收录（SEO）。
5. **零后端、零账号**即可使用；收藏与最近使用存本地。
6. **M2 提供桌面端（Tauri 2 Rust 壳）与 Chrome 扩展**，三端复用同一份公式数据、搜索与复制逻辑；桌面端与扩展均支持离线使用。
7. 支持 **浅色 / 深色** 两套主题与 **中文 / 英文** 界面切换：页头直接切换、偏好本地记住、三端一致。
8. 支持按 **学段（小学 / 中学 / 大学）** 与 **学科（数学 / 物理 / 化学 / 生物）** 两个正交维度组合筛选与检索；卡片与详情明确标注学段，输入学段名也可命中。

### 2.3 非目标（MVP 不做）

- 不做账号体系、云端同步、付费。
- 不做在线公式编辑器、求解/计算引擎、OCR 识别。
- 不做用户投稿与后台审核。
- 不做原生重写 App（桌面端为 Rust 壳加载 Web）；富文本编辑器插件放 P2。
- 不做中英以外的语言、RTL 语言与全量长文翻译（M1 仅中英界面与基础字段，英文长文按 M2 排期，见 6.12）。

## 3. 用户故事

| 编号 | 作为 | 我想要 | 以便 |
| --- | --- | --- | --- |
| US-1 | 学生 | 输入「勾股」「gsdl」或 `\int` 就能找到公式 | 快速复制到笔记里 |
| US-2 | 学生 | 点击卡片上的复制按钮，直接得到 `$a^2+b^2=c^2$` | 粘贴到富文本/Markdown 即可渲染 |
| US-3 | 教师 | 选择复制为 `$$...$$` 或纯 LaTeX | 粘贴到课件、试卷或公式编辑器 |
| US-4 | 教师 | 查看公式的变量含义、适用条件、易错点 | 讲清楚而不是只会抄 |
| US-5 | 科研人员 | 按学科分类 + LaTeX 命令检索并复制块级多行公式 | 写论文/文档不手敲 |
| US-6 | 用户 | 收藏常用公式并看到最近使用 | 不必每次重新搜索 |
| US-7 | 手机用户 | 在手机浏览器上同样能搜索、查看、复制 | 课堂/通勤随手查 |
| US-8 | 内容编辑 | 提交一条新公式后自动得到校验结果 | 避免格式/渲染错误上线 |
| US-9 | 用户 | 安装桌面端后，在无网络环境也能搜索并复制公式 | 课堂、考场、离线环境也能用 |
| US-10 | 桌面端用户 | 重启后窗口位置保留、再次启动聚焦已有窗口、有新版本自动提示 | 安装即用，持续获得修复与新公式 |
| US-11 | 用户 | 在页头一键切换浅色 / 深色主题，切换后立即生效并记住选择 | 白天看纸感、夜间不刺眼 |
| US-12 | 用户 | 在页头切换中文 / English，界面文案随之变化并记住选择 | 英文阅读或向他人演示更方便 |
| US-13 | 学生 / 教师 / 大学读者 | 按学段（小学 / 中学 / 大学）筛选或搜索，并与学科、关键词组合 | 只看自己学段适用的公式，不被超纲内容干扰 |

## 4. 竞品与差异化

| 类型 | 代表 | 不足 |
| --- | --- | --- |
| 搜索引擎 / 百科 | Google、百度、维基百科 | 覆盖广，但需要从页面抠公式、格式混乱，非 LaTeX 源码 |
| 公式大全类网站 | 各类 formula sheet | 以查阅/图片为主，中文检索与一键复制体验弱 |
| LaTeX 工具 | Overleaf、Detexify、Mathpix | 面向编写/识别，不是常用公式速查 |
| 公式编辑器 | MathType | 重型、付费、安装成本高 |

**差异化**：中文优先的多维检索（名称 / 别名 / 拼音 / LaTeX 命令 / 标签 + 学科 / 学段筛选）、一键多格式复制、四科统一覆盖、免登录极简体验、可离线使用的 Chrome 扩展与桌面端（Tauri 2）。

## 5. 功能范围与优先级

| 模块 | 功能 | 优先级 | 阶段 |
| --- | --- | --- | --- |
| 浏览 | 首页、学科/学段/分类导航、公式卡片列表 | P0 | M1 |
| 搜索 | 名称/别名/标签/LaTeX 命令/描述/分类/学段，拼音全拼与首字母，支持符号检索 | P0 | M1 |
| 学段 | 小学 / 中学 / 大学筛选，可与学科、分类、关键词组合（AND），卡片与详情显示学段标签 | P0 | M1 |
| 渲染 | KaTeX 实时渲染；化学式/反应式启用 mhchem | P0 | M1 |
| 复制 | 一键复制默认格式 + 5 种格式切换 + 复制反馈 | P0 | M1 |
| 详情 | 表达式、名称、说明、变量表、适用条件、易错点、示例（可选） | P0 | M1 |
| 本地能力 | 收藏、最近使用、复制格式偏好 | P0 | M1 |
| 响应式 | 手机/平板/桌面适配 | P0 | M1 |
| SEO | 详情页/分类页静态生成、sitemap、meta | P0 | M1 |
| 反馈 | 纠错/反馈入口（预填公式 id） | P0 | M1 |
| 扩展 | Chrome MV3 扩展（popup 搜索/分类/复制，离线内置数据） | P1 | M2 |
| 桌面端 | Tauri 2 Rust 壳加载 Web（内嵌静态站、离线可用、原生剪贴板、更新器、菜单/单实例/窗口状态） | P1 | M2 |
| 分发 | 官网下载页 + 桌面更新/下载清单（`/desktop/latest.json`、`/desktop/releases.json`） | P1 | M2 |
| 埋点 | 复制事件、无结果搜索词（匿名聚合） | P1 | M3 |
| 复制增强 | 复制为 MathML / PNG / SVG | P1 | M3 |
| 主题 | 浅色（默认）/ 深色主题，页头太阳/月亮图标按钮直接切换，偏好本地记住，三端一致 | P0 | M1 |
| 语言 | 中文（默认）/ English，页头语言选择框切换，界面文案与基础字段双语，偏好本地记住 | P0 | M1 |
| 体验增强 | 相关公式推荐、完整键盘操作 | P1 | M3 |
| 桌面增强 | 全局快捷键/托盘唤起快捷搜索、迷你搜索窗 | P1 | M3（按反馈） |
| 账号与同步 | 登录、收藏/自定义公式/偏好云同步 | P2 | 触发后 |
| 自定义公式 | 自定义页面 `/my/formulas`：登录后新增/编辑/管理个人公式，参与个人搜索与复制，导入导出 JSON | P2 | 用户系统后 |
| 内容平台 | 投稿、纠错审核、管理后台 | P2 | 触发后 |
| 编辑器插件 | TinyMCE / Quill / ProseMirror / Word / Google Docs | P2 | 触发后 |
| 协作 | 团队/教师公式集、分享列表、导出 | P2 | 触发后 |

## 6. P0 详细需求

### 6.1 信息架构与路由

| 路由 | 页面 | 说明 |
| --- | --- | --- |
| `/` | 首页 | 搜索框 + 四科入口 + 学段筛选 + 推荐/热门公式 + 最近使用（本地） |
| `/s/[subject]` | 学科页 | 分类筛选 + 该学科全部公式 |
| `/s/[subject]/[category]` | 分类页 | 二级分类列表 |
| `/f/[id]` | 公式详情页 | 静态生成，可分享、可收录 |
| `/favorites` | 收藏页 | 本地收藏 + 最近使用 |
| `/about` | 关于与反馈 | 产品说明、纠错入口 |

- 搜索为客户端实时交互，URL 同步 `?q=`，支持浏览器前进/后退与分享链接。
- 学段筛选以查询参数 `?stage=primary|secondary|university` 表达，与 `?q=`、学科 / 分类组合（AND）；从首页进入学科页 / 分类页时保留学段条件。
- 列表页进入详情再返回时，保留筛选条件（含学段）与滚动位置（history state + 滚动恢复）。
- P2 预留路由：`/my/formulas` 自定义公式页面（依赖账号体系，不在 M1–M3 范围，见 6.13）。

### 6.2 搜索

- 触发：搜索框实时检索（防抖 100–150ms）；`/` 或 `Ctrl/Cmd+K` 聚焦搜索框。
- 匹配范围：名称、别名/英文名、标签、LaTeX 命令、描述、分类名、学段名（小学 / 中学 / 大学，及英文 Primary / Secondary / University）。
- 输入兼容：
  - 中文：子串匹配；支持拼音全拼与首字母（如 `gsdl` → 勾股定理）。
  - 符号：`\frac` 与 `frac` 等价；输入 `frac`/`分数` 均可命中。
  - 多关键词以空格分隔，取 AND。
- 排序：字段权重（名称 > 别名 > 标签 > LaTeX 命令 > 描述）+ 轻量模糊；同分按内容 `order`。
- 学段组合：搜索结果同时受当前学段筛选约束（与关键词、学科、分类取 AND）；切换学段不丢失搜索词；输入学段名（如「小学」）直接命中该学段全部公式。
- 结果展示：卡片列表 + 命中高亮 + 结果总数。
- 空结果：展示「未找到」、相近推荐（如有）与「反馈缺失公式」入口。
- 性能：索引由构建期生成并随产物下发（MiniSearch）；1 万条内查询 < 50ms；千条级索引 gzip 目标 < 300KB。

### 6.3 分类与学段浏览

- 四大学科，每科设二级分类（由 `taxonomy.json` 维护，分类可显示条目数）。
- 初始分类参考（最终以内容团队 taxonomy 为准）：

| 学科 | 二级分类（参考） |
| --- | --- |
| 数学 | 代数、几何、三角、微积分、线性代数、概率统计、数列、集合与逻辑 |
| 物理 | 力学、热学、电磁学、光学、振动与波、近代物理 |
| 化学 | 无机化学、有机化学、物理化学、分析化学、反应方程式 |
| 生物 | 遗传学、细胞与生物化学、生理学、生态学、进化 |

- **学段**：小学（`primary`）、中学（`secondary`，含初中与高中）、大学（`university`）三个学段；每条公式必填一个学段（`stage`，单选）。示例：圆的面积 → 小学；勾股定理、理想气体状态方程 → 中学；欧拉恒等式、Logistic 种群增长模型 → 大学。
- **组合筛选**：学段与学科正交（AND），可与二级分类、关键词搜索叠加；桌面端（Web / 桌面客户端）统一由左侧「学科」「学段」两组侧栏导航过滤，列表上方不重复放页签或筛选条；移动端在搜索框下方用「科目」「学段」两个自绘下拉框（等宽并排，不用原生 select）；Chrome 扩展在搜索框下方同样使用「科目」「学段」两个自绘下拉框；各学段显示条目数与筛选后总数。
- **标识**：公式卡片（学科徽标旁）与详情页（学科徽标旁）显示学段标签；筛选结果为空时展示空态与「清除筛选」入口。
- 默认按推荐度（`order`）排序；可选按名称排序。

### 6.4 公式卡片与列表

- 卡片内容：渲染后的公式（主视觉）、名称、别名/标签摘要、学科色标（弱化）、学段标签、复制按钮。
- 交互：点击卡片进入详情；点击复制按钮仅复制、不跳转。
- 性能：首屏之后的公式延迟渲染（IntersectionObserver）或虚拟列表；骨架占位，避免布局跳动。
- 长公式：卡片内自适应缩放或截断，详情页完整展示。
- 列表空态：分类暂无内容时给出提示与相邻分类引导（正常上线后不应出现）。

### 6.5 公式详情

展示内容：

1. 公式本体（按 `displayMode` 行内/块级渲染）。
2. 名称（中文 + 英文如有）、学段、学科/分类路径、别名、标签。
3. 说明（1–3 句，讲清含义/用途）。
4. 变量表：符号、含义、单位（如有）、备注（如有）。
5. 适用条件 / 前提（如有）。
6. 易错点（如有）。
7. 示例（可选）。
8. 参考来源（可选）。
9. 复制区：格式选择器 + 当前将复制的内容预览 + 复制按钮。
10. 相关公式（同分类最多 6 条，P1 可选）。

### 6.6 复制（核心功能）

- **存储约定**：内容的 `latex` 字段不包含外层定界符；定界符由复制格式统一拼接。
- **默认格式**：自适应——`displayMode=inline` 用 `$...$`，`displayMode=block` 用 `$$...$$`；用户可手动固定为任意格式，选择结果本地持久化。
- 可选格式：

| 格式 | 示例（设 latex 为 `a^2+b^2=c^2`） |
| --- | --- |
| 原样（raw） | `a^2+b^2=c^2` |
| 行内 `$...$` | `$a^2+b^2=c^2$` |
| 块级 `$$...$$` | `$$\na^2+b^2=c^2\n$$` |
| 行内 `\(...\)` | `\(a^2+b^2=c^2\)` |
| 块级 `\[...\]` | `\[\na^2+b^2=c^2\n\]` |

- 块级多行公式（如 `\begin{aligned}`）在「原样」复制时保留其环境结构。
- 反馈：复制成功 toast「已复制（格式名）」；按钮短暂变为「已复制」。
- 失败兜底：Web 优先 `navigator.clipboard.writeText`，不可用时降级 `document.execCommand('copy')`；仍失败则弹出可全选复制的文本框。桌面端（Tauri）下优先经桥接调用原生剪贴板命令 `copy_text`，避免各平台 WebView 剪贴板策略差异，失败再走 Web 兜底。
- 卡片上提供快捷复制；详情页可选择格式后再复制。
- 复制时更新「最近使用」。

### 6.7 收藏与最近使用

- 存 `localStorage`，免登录；收藏与最近使用各上限 200 条，超出按最旧淘汰。
- 收藏页支持取消收藏、清空；最近使用按复制时间倒序、去重。
- localStorage 不可用（隐私模式等）时降级为仅复制，不阻塞主流程；清缓存丢失为可接受行为，需在关于页说明。

### 6.8 响应式与交互

- 断点：`< 768px` 手机单列 + 顶部搜索 + 抽屉筛选；`768–1024px` 双列；`≥ 1024px` 左侧分类导航 + 3–4 列网格；详情页桌面双栏、手机单栏。
- 触屏点击目标 ≥ 44px，复制按钮位于拇指可达区域。
- 浏览器支持：桌面 Chrome / Edge / Firefox / Safari 最近两个大版本；移动端 iOS Safari、Android Chrome、微信内置浏览器。
- 无障碍：键盘全链路可达、焦点可见、对比度达标；KaTeX 使用 `htmlAndMathml` 输出供读屏；按钮提供 `aria-label`。

### 6.9 SEO

- 详情页、学科页、分类页构建期静态生成（SSG）；设置 `title`、`description`、Open Graph、canonical。
- 生成 `sitemap.xml` 与 `robots.txt`。
- 结构化数据（可选）：公式详情页补充 Schema.org 标注。
- 站点语言：默认中文；M1 通过客户端偏好切换英文界面；M2 增加 `/en` 静态路由、`hreflang` 与英文 sitemap（见 6.12、第 11 节）。

### 6.10 反馈

- 全局页脚与公式详情页提供「纠错/反馈」入口（GitHub Issue 或邮件），详情页自动预填公式 `id`。

### 6.11 主题（浅色 / 深色）

- 默认**浅色**（暖纸底），支持**深色**（墨色底）；两套主题共用同一套设计 token（对应 `docs/design/styles.css` 的 `:root` 与 `html[data-theme='dark']`）。学科色、状态色在深色下使用提亮变体；正文、公式、代码块、Toast、浮层对比度满足 WCAG AA。
- **入口**：页头（Header）右侧的太阳 / 月亮**单图标按钮**，点击直接切换主题，不弹下拉菜单、无需二次选择；浅色显示太阳、深色显示月亮，`aria-label` / `title` 提示目标模式（「切换到深色模式 / 切换到浅色模式」）。
- **偏好持久化**：localStorage 版本化 key（如 `xf-theme`），默认 `light`；`<html data-theme>` 驱动样式；首屏在 `<head>` 内联脚本读取偏好并设置属性，避免主题闪烁（FOUC）。未手动选择时暂不自动跟随系统（见第 14 节）。
- **覆盖范围**：Web 全站、Chrome 扩展 popup、桌面端（标题栏与页面同步）；复制格式浮层、弹层、KaTeX 公式、学科徽标与样张底板均需深色适配。
- 切换主题不刷新页面、不改变滚动位置、搜索词与浮层状态。

### 6.12 语言（中文 / 英文）

- 默认**中文**（`zh-CN`），支持**英文**（`en`）；当前阶段仅这两种语言。
- **入口**：页头语言选择框（自绘下拉，不用原生 select），显示地球图标 + 当前语言简称（`中` / `EN`）+ 箭头；选项「中文」「English」，选中项带勾；点击外部或 `Esc` 关闭。选择后界面文案即时切换，`<html lang>` 同步为 `zh-CN` / `en`。
- **偏好持久化**：localStorage 版本化 key（如 `xf-lang`）；静态导出的首屏默认中文，客户端读取偏好后切换；M2 起英文页走 `/en` 静态路由（见第 11 节）。
- **文案范围**：
  - 界面文案（导航、按钮、搜索提示、空态、Toast、表头、复制面板、主题/语言控件、关于与反馈等）：M1 完成中英双语；
  - 基础字段：学科名、分类名（taxonomy 增加 `nameEn`）、学段名（小学 / 中学 / 大学；英文 Primary / Secondary / University）、公式名（已有 `nameEn`，缺失回落中文名）、标签英文：M1 覆盖；
  - 长文内容（说明、变量表、适用条件、易错点、示例、参考来源）：英文在 M2 按内容排期补齐，缺失时逐字段回落中文；不阻塞 M1。
- **工程约束**：所有界面文案集中到 `packages/i18n` 字典（`zh-CN` / `en-US`），禁止组件内硬编码；key 由 TypeScript 类型约束，CI 校验中英 key 一一对应、无缺失、无空值；新增语言只需新增字典与选项，不改组件。
- **三端一致**：Web、桌面端、Chrome 扩展共用字典与偏好 key；扩展 popup 与桌面端首屏同步语言偏好。
- **搜索**：中英文检索词均需命中（`aliases` 同时维护中英文与 LaTeX 命令）；界面语言不影响搜索索引构建。

### 6.13 自定义公式页面（P2 · 用户系统后）

> 本功能不进入 M1–M3；待账号体系与云端存储立项后，按用户系统同一里程碑排期与评审。

- **入口**：登录后页头 / 侧栏出现「我的公式」，进入 `/my/formulas`；未登录不展示入口，也不提供本地匿名版。
- **列表页**：展示本人创建的自定义公式（名称、LaTeX 预览、学科 / 学段、标签、更新时间），支持搜索、筛选、编辑、复制、删除与启停。
- **新建 / 编辑**：表单字段包括名称、LaTeX 表达式、显示模式（行内 / 块级）、学科、学段（可选，小学 / 中学 / 大学）、标签、说明、变量表、示例；提供实时 KaTeX 渲染预览与 5 种复制格式预览；保存前校验 LaTeX 可渲染与必填字段。
- **搜索与复制**：个人公式参与当前登录用户的搜索（结果标记「我的公式」，可开关是否包含），复制格式与公共公式一致；不写入公共静态索引，不影响 SEO 与其他用户。
- **可见性与审核**：个人公式默认仅本人可见并随账号云同步；公开分享 / 投稿需进入 P2 内容审核流程（见 5、第 9 节），不在本页面直接公开。
- **导入 / 导出**：支持 JSON 导入导出；导入经 zod 校验、大小限制与冲突提示（同 id 覆盖 / 跳过）；桌面端走系统文件对话框。
- **三端一致**：Web、桌面端、Chrome 扩展登录后共享个人公式（随账号同步），离线时读取最近同步缓存。
- **验收（用户系统立项后细化）**：登录后可完成「新建 → 预览 → 复制 → 搜索命中 → 编辑 → 删除」；个人公式不影响公共列表与他人的搜索结果；导入导出往返一致；未登录无法访问 `/my/formulas`。

## 7. P1 / P2 规划

### P1（M2：客户端）

- **Chrome 扩展（Manifest V3）**：工具栏 popup 复用 `packages/core`（搜索、分类、复制）；公式数据离线内置；权限最小化（`storage`、`clipboardWrite`，按需 `activeTab`）。可选 content script 页面内快捷唤起，视反馈决定。
- **桌面端 Desktop（Tauri 2，Rust 壳）**：内嵌 Web 静态导出产物离线运行，不写第二套界面；原生剪贴板、单实例、窗口状态记忆、应用/Edit 菜单、签名自动更新器、日志与「关于」面板；详见 8.3。
- **官网下载页与桌面分发**：`/download` 展示平台、版本、SHA256 与更新说明；`/desktop/[asset]` 路由代理 GitHub Release 的 `latest.json` / `releases.json`，与更新端点解耦。
- **主题与语言延伸**：Chrome 扩展 popup 与桌面端同步主题 / 语言偏好；补齐英文长文内容；Web 增加 `/en` 静态路由、`hreflang` 与英文 sitemap。

### P1（M3：增强）

- **复制为 MathML**：粘贴进 Word / Google Docs 等可直接成为公式。
- **复制为图片（PNG / SVG）**：服务教师做课件、试卷；需评估字体嵌入与体积。
- **相关公式推荐**、完整键盘操作（`↑` `↓` `Enter` 复制、`Esc` 关闭）。
- **桌面端可选增强**：全局快捷键/托盘唤起迷你搜索窗（搜索 → Enter 复制 → 自动隐藏），按用户反馈决定。
- **轻量分析**：无结果搜索词、复制排行（Plausible / Umami 等隐私友好方案）。

### P2（按触发条件启动，自定义公式在用户系统之后）

- 账号与云同步（收藏、偏好、个人自定义公式）。
- **自定义公式页面（`/my/formulas`）**：依赖用户系统先行；登录后新增/编辑/管理个人公式，参与个人搜索与复制，导入导出 JSON（桌面端走系统文件对话框）；详见 6.13。
- 用户投稿 / 纠错审核与管理后台（见第 9 节触发条件）。
- 富文本编辑器插件：TinyMCE / Quill / ProseMirror 插件（插入 LaTeX 或渲染结果），Word Add-in、Google Docs Add-on（先评估各编辑器对 LaTeX 粘贴的原生兼容性再取舍）。
- 团队/教师公式集、分享列表、批量导出 PDF。
- 新增更多语言（日、西、俄等，按访问数据与反馈决定；字典结构已预留扩展能力）。

## 8. 技术方案

### 8.1 总体架构（pnpm Monorepo）

```
xformula/
├─ apps/
│  ├─ web/            # 官网（React + Next.js App Router，静态导出）
│  ├─ desktop/        # 桌面端（Tauri 2 Rust 壳，加载内嵌 Web 静态产物；参考 snap3d/apps/desktop）
│  │  ├─ src-tauri/   # Rust：窗口/菜单/剪贴板/更新器/日志/权限能力
│  │  ├─ icons/       # 应用图标（tauri icon 生成）
│  │  └─ package.json # Tauri CLI 脚本与 desktop 版本号
│  └─ extension/      # (M2) Chrome MV3，WXT 或 Plasmo
├─ packages/
│  ├─ formulas/       # 公式 JSON 内容 + taxonomy + zod schema + 校验/索引构建脚本
│  ├─ core/           # KaTeX 配置与渲染、复制格式、搜索封装、本地存储、桌面壳桥接
│  ├─ i18n/           # 中英字典（zh-CN / en-US）、类型化 key、语言偏好工具
│  ├─ ui/             # 设计 tokens（Tailwind 主题，含浅色 / 深色两套）、shadcn/ui 源码组件与共享组件
│  └─ config/         # (可选) tsconfig / eslint / prettier 共享配置
├─ scripts/           # 桌面版本同步/校验、桌面清单生成等发布脚本
├─ .github/workflows/ # ci.yml + desktop.yml（桌面草稿发布）
├─ docs/PRD.md        # 后续补充 docs/desktop-release.md
├─ pnpm-workspace.yaml
└─ package.json
```

- 工具链：pnpm workspaces（Turborepo 可选）、TypeScript `strict`、ESLint + Prettier、Vitest。
- 构建链路：`packages/formulas` 校验并生成数据/索引 → `apps/web` 静态导出（`out/`）→ 同一份产物既用于官网部署，也作为桌面端 `frontendDist` 内嵌；Chrome 扩展复用同一份数据与 `packages/core`。
- 前端 UI 体系：Tailwind CSS + shadcn/ui（基于 Radix UI 原语，组件源码 copy-in 入库）+ lucide-react；设计稿 `docs/design/styles.css` 的颜色/字体/圆角/阴影 token 迁移为 Tailwind 主题变量（浅色 `:root` 与深色 `html[data-theme='dark']` 两套），Web、Desktop 与 Chrome 扩展共用 `packages/ui`。
- 主题与国际化：主题通过 `html[data-theme]` + CSS 变量（Tailwind 主题变量）切换，`packages/ui` 暴露 `ThemeProvider` / `useTheme`，`<head>` 内联脚本在首屏恢复 `data-theme` 与 `lang` 偏好以避免闪烁；界面文案由 `packages/i18n` 提供 `useI18n()` 与类型化字典，组件不硬编码文案。
- CI：schema 校验 + KaTeX 渲染测试 + 类型检查 + 构建（Web/扩展）；桌面构建与发布由独立的 `desktop.yml` 标签流水线负责。
- 内容数据、渲染/复制/搜索逻辑与 UI 解耦，Web、Desktop、Chrome 扩展共享 `packages/formulas`、`packages/core`、`packages/ui`。

### 8.2 关键技术选型

| 领域 | 选型 | 说明 |
| --- | --- | --- |
| LaTeX 渲染 | KaTeX + mhchem 扩展 | 同步渲染快、适合列表；不支持 siunitx 等宏包，通过编校规范规避 |
| Web 框架 | Next.js（React） | 静态生成利于 SEO，客户端交互承载搜索/收藏；静态导出部署，导出产物同时供桌面端内嵌 |
| 桌面端 | Tauri 2（Rust）+ 系统 WebView | macOS WKWebView / Windows WebView2；壳只负责窗口、原生能力与生命周期，界面完全复用 Web |
| 桌面端插件 | single-instance、window-state、clipboard-manager、dialog、updater | 参考 `snap3d/apps/desktop` 的成熟组合；权限与命令按最小化声明 |
| 搜索 | MiniSearch（构建期建索引，客户端检索） | 零后端、低延迟；拼音用 pinyin-pro 在构建期预处理 |
| 复制 | Clipboard API + 降级方案 | 统一封装在 `packages/core`；桌面端优先走原生 `copy_text` 命令，Web/扩展用 Clipboard API |
| 存储 | localStorage（版本化 key） | 收藏、最近使用、复制偏好、主题偏好、语言偏好；桌面端由 WebView 数据目录持久化，无账号 |
| 样式 | Tailwind CSS v4 | 设计 token（暖纸/卡面/墨/朱砂/学科色、字体、圆角、阴影）放入 Tailwind 主题变量；浅色 / 深色两套 token 以 CSS 变量 + `html[data-theme='dark']` 切换；响应式与主题统一，不引入大型组件库的样式体系 |
| 主题切换 | CSS 变量 + `html[data-theme]` + localStorage | 浅色默认 / 深色两套 token；页头太阳 / 月亮单图标按钮直接切换；`<head>` 内联脚本防闪烁；Web、桌面端、扩展共用同一偏好 key |
| 国际化 | 自建类型化字典（`packages/i18n`）+ React Context | `zh-CN` / `en-US` 字典，key 类型约束 + CI 校验完整性；不引入重型 i18n 框架；M2 起英文走 `/en` 静态路由 + `hreflang`（必要时可平滑替换 next-intl） |
| UI 组件 | shadcn/ui（基于 Radix UI 原语，源码 copy-in） | 按需复制 Popover、DropdownMenu、Toast、Dialog、Tooltip、Switch 等组件源码进 `packages/ui`，视觉按设计稿定制；无障碍与键盘交互由 Radix 保证；下拉统一自绘、不用原生 select。不采用 Ant Design / MUI 等重组件库（若未来触发管理后台再单独选型） |
| 图标 | lucide-react | 全站统一图标库，按需引入，控制 Web 与扩展包体 |
| 状态与校验 | React 内置状态 + localStorage、zod | 不引入全局状态库；收藏、最近使用、复制偏好本地持久化（版本化 key）；内容 schema 校验复用 zod |
| 测试 | Vitest + Playwright（关键流程） | 复制格式、搜索、路由、响应式关键路径；桌面端 macOS/Windows 真机冒烟 |
| 部署 | 静态托管（Vercel / Cloudflare Pages，见开放问题）+ GitHub Releases（桌面端） | Web 内容更新 = 构建部署；桌面端及内嵌内容更新 = 签名自动更新 |

### 8.3 桌面端方案（Tauri 2）

**定位**：Rust 壳加载 Web，不写第二套界面。桌面端复用 `apps/web` 的静态导出产物与共享 packages，仅原生能力与生命周期由 Rust 实现；整体模式参考 `snap3d/apps/desktop`（Tauri 2 + 最小插件集 + 签名更新器 + tag 触发的草稿发布流水线）。

**加载策略**：

| 维度 | A. 内嵌静态站（推荐） | B. 远程加载（snap3d 同款） |
| --- | --- | --- |
| 离线可用 | 是，安装后全功能离线 | 否，需联网加载远程页面 |
| 启动速度 | 本地资源，秒开 | 依赖网络；需约 15s 启动看门狗与离线错误页 |
| 内容更新 | 随桌面版本经签名更新器发布 | 网页部署后立即生效，无需发桌面版 |
| 复杂度与安全面 | 低：仅本地资源，无需远程域名白名单与远程能力校验 | 中：需导航白名单、启动门禁、离线页、调用来源校验 |
| 适用前提 | 静态内容、低频更新 | 在线服务、高频更新 |

**决策：采用 A（内嵌静态站）**。XFormula 无后端、Web 为纯静态导出、公式内容低频更新，离线可用是桌面端核心价值之一；内容与界面更新随桌面版本一起通过签名更新器分发（发版脚本化，成本可控）。若未来引入账号或后台高频内容，再评估切换 B 或「远程优先 + 本地缓存」混合模式。

**壳能力（M2 MVP）**：

- **窗口与生命周期**：默认约 1200×820、最小 900×620、居中；位置/尺寸由 `window-state` 记忆；`single-instance` 保证再次启动时聚焦已有窗口。
- **原生剪贴板**：注册 `copy_text` 命令（`tauri-plugin-clipboard-manager`）；Web 在桌面壳内优先走该命令，规避各平台 WebView 对 `navigator.clipboard` 的权限/安全上下文差异。
- **页面桥接**：启动时注入脚本，标记 `<html data-shell="desktop">` 并暴露 `window.__XFORMULA_DESKTOP__`（`version`、`platform`、`copyText`、`openLogs`、`log`、`onMenu`）；Web 据此启用桌面端行为（复制走原生、隐藏「下载桌面端」入口、关于面板展示壳版本）。所有命令校验调用来源仅为本应用页面（开发态允许 localhost）。
- **菜单**：macOS 应用菜单（关于 XFormula、检查更新…、自动检查更新开关、打开日志目录、清除网站数据、退出）+ Edit 菜单（撤销/重做/剪切/复制/粘贴/全选，保证搜索框快捷键可用）+ View（重新加载）；Windows 提供等价精简菜单。
- **自动更新**：`tauri-plugin-updater` + `createUpdaterArtifacts`；启动 12 秒后自动检查、最多每 24 小时一次，手动「检查更新…」不受限；开关持久化在应用配置目录 `update.json`；Windows `installMode: passive`；验签失败拒绝安装并引导官网手动下载。
- **日志与可观测**：壳日志与页面错误（经 `log_web_event`，限长）写入应用日志目录；菜单可打开日志目录；「关于」同时显示壳版本与内容版本（Web build / 数据 `contentVersion`），便于区分壳问题与内容问题。
- **安全基线**：能力仅允许本地资源（不声明远程 URL）；不开放 shell 执行与任意文件系统访问；更新走 HTTPS + 公钥验签；自定义公式导入导出（P2，用户系统后）仅经系统文件对话框并校验扩展名与大小。
- **离线与外部链接**：公式数据、索引、KaTeX 资源全部内嵌，无网络即可完成搜索与复制；反馈等外链通过系统默认浏览器打开（`tauri-plugin-opener`）。

**打包与发布（沿用 snap3d 流程）**：

- **目标平台**：macOS 13+（Universal：Apple Silicon + Intel，产物 `.app.tar.gz` + `.dmg`）；Windows 10/11 x64（NSIS `*-setup.exe`，`webviewInstallMode: downloadBootstrapper` 自动补装 WebView2）；首期不支持 Linux。
- **配置**：`apps/desktop/src-tauri/tauri.conf.json`（`productName`、`identifier`、`version`、`frontendDist` 指向 Web 静态导出产物如 `../../web/out`、updater 公钥与端点）、`tauri.windows.conf.json`（nsis 目标）、`capabilities/desktop-main.json`（最小权限与命令白名单）、`icons/`（`tauri icon` 生成）。Rust 侧 `edition 2021`、`rust-version ≥ 1.77`、`autobins = false` + bin 名 `XFormula`（决定 macOS Dock 显示名）、release profile `lto` / `codegen-units = 1` / `opt-level = "s"` / `strip`；`build.rs` 跟踪 `icons/` 变更。
- **版本管理**：`apps/desktop/package.json` 版本由 Changesets 管理；`scripts/sync-desktop-version.mjs` 同步到 `tauri.conf.json`、`Cargo.toml`、`Cargo.lock`；`scripts/check-desktop-version.mjs` 校验 `desktop-vX.Y.Z` tag 与配置一致（CI 强制）。
- **发布流水线**：`.github/workflows/desktop.yml` 监听 `desktop-v*` tag → 校验版本 → 创建 **draft** Release → 矩阵构建（`macos-15` universal-apple-darwin、`windows-latest`）→ 上传安装包与 `.sig` → `scripts/desktop-manifest.mjs` 生成 `latest.json`（Tauri 更新清单）与 `desktop.json`（官网下载清单：版本、日期、大小、SHA256、下载链接）并回传 Release → 人工审阅草稿资产后手动 Publish。
- **签名与公证**：更新包签名私钥（`TAURI_SIGNING_PRIVATE_KEY` / `_PASSWORD`）只存 GitHub Secrets 并离线备份，公钥写入 `tauri.conf.json`。首期不做 OS 代码签名/公证：macOS 首次需右键「打开」，Windows 可能触发 SmartScreen，下载页明确写出步骤；后续再评估证书成本。
- **回滚**：草稿期发现问题删除草稿与 tag 重发；已发布但未升级 → 设为 prerelease（`releases/latest` 回退到上一稳定版）；已有用户升级 → 只能发布更高版本修复。
- **发布文档**：`docs/desktop-release.md`（一次性配置、发版步骤、回滚、已知限制、检查清单）与 `docs/desktop-release-notes.md`（版本说明，供 Release 与两个 manifest 复用）。

**官网下载与更新端点**：

- `/download` 下载页：展示版本、平台、大小、SHA256、更新说明与下载按钮；数据读取 `/desktop/releases.json`。
- `/desktop/[asset]` 路由：仅暴露 `latest.json`、`releases.json`（映射 Release 内 `desktop.json`），代理 GitHub Release 最新资产，使更新端点与 GitHub 域名解耦；仓库需为公开仓库（或改用自有对象存储/CDN）。
- 更新端点：`https://<最终域名>/desktop/latest.json`（域名定稿前为占位，写入 `tauri.conf.json` 后随首个版本固化）。

### 8.4 数据模型

```ts
type Subject = 'math' | 'physics' | 'chemistry' | 'biology';
type Stage = 'primary' | 'secondary' | 'university';   // 小学 / 中学 / 大学

interface Formula {
  id: string;                     // 全站唯一、稳定，格式 {subject}-{category}-{slug}
  name: string;                   // 展示名（中文优先）
  nameEn?: string;
  aliases?: string[];             // 别名、俗称、英文名、补充检索关键词
  subject: Subject;
  stage: Stage;                   // 学段：小学 primary / 中学 secondary / 大学 university，必填单选
  category: string;               // 学科内二级分类 slug，须存在于 taxonomy
  tags: string[];
  latex: string;                  // 纯 LaTeX，不含外层定界符
  displayMode: 'inline' | 'block';
  description?: string;           // 1–3 句说明
  variables?: Array<{
    symbol: string;               // 符号（可为 LaTeX，如 \Delta x）
    meaning: string;
    unit?: string;
    note?: string;
  }>;
  conditions?: string[];          // 适用条件 / 前提
  pitfalls?: string[];            // 易错点
  examples?: string[];            // 示例（可选）
  references?: string[];          // 来源 / 参考
  katexExtensions?: Array<'mhchem'>;
  status: 'published' | 'draft';
  order?: number;                 // 推荐排序权重（越小越靠前）
  createdAt: string;              // YYYY-MM-DD
  updatedAt: string;              // YYYY-MM-DD
  translations?: {                // (M2) 英文长文内容；缺省逐字段回落中文字段
    en?: {
      description?: string;
      variables?: Formula['variables'];
      conditions?: string[];
      pitfalls?: string[];
      examples?: string[];
      references?: string[];
    };
  };
}
```

- **id 规则**：`{subject}-{category}-{slug}`，全站唯一、发布后不改不复用，作为 URL 与扩展缓存的稳定主键。
- **taxonomy**：`{ subject, slug, name, nameEn?, order }` 列表，独立文件维护；分类改名不影响公式 id；`nameEn` 用于英文界面（M1）。
- **字段约定**：`latex` 不含 `$` 等外层定界符；含变量的公式必须填写 `variables` 且覆盖公式中出现的全部变量（同类可合并）；`aliases` 至少保证有可检索的中文/英文/命令关键词。
- **学段**：`stage` 必填且仅取 `primary` / `secondary` / `university`；每条公式只归一个学段，以首次系统学习的学段为准（跨学段内容在 `tags` 标注「进阶」）；学段名参与搜索命中，界面按当前语言显示中文名或英文名（Primary / Secondary / University）。
- **英文内容（M2）**：公式可选 `translations.en` 承载说明、变量表、适用条件、易错点、示例的英文文本；缺省逐字段回落中文；公式名与分类名的英文（`nameEn`）在 M1 先行使用。
- **个人自定义公式（P2，用户系统后）**：存云端数据库，按用户隔离；字段为 `Formula` 子集（`id`、`ownerId`、`name`、`latex`、`displayMode`、`subject?`、`stage?`、`tags`、`description`、`variables`、`examples?`、`enabled`、`createdAt`、`updatedAt`），不进入 `packages/formulas` 内容仓与公共静态索引，查询层按当前登录用户合并结果。

### 8.5 内容组织与编校规范

- 按学科拆分文件：`packages/formulas/data/{math,physics,chemistry,biology}/*.json`，每个文件 30–80 条、按分类分文件；不采用单个大 JSON（diff 冲突、体积和维护成本高）。
- `taxonomy.json` 定义学科与二级分类；构建脚本生成搜索索引与导出清单，仅 `status = published` 进入构建产物。
- 编校规范：
  - 多行公式用 `\begin{aligned}...\end{aligned}`，由 `displayMode` 控制行内/块级展示；
  - 函数名用 `\sin \cos \ln \log \lim` 等标准命令；文本用 `\text{}`；单位用 `\mathrm{}`（不使用 KaTeX 不支持或不完整的 siunitx）；
  - 化学式与反应方程式使用 mhchem 的 `\ce{}`，并在条目中声明 `katexExtensions: ['mhchem']`；
  - 变量符号风格统一（同一物理量在不同公式中保持同符号，差异在 `note` 说明）；
  - 每条必须有中文名、一句说明、检索关键词；有前提条件的必须写 `conditions`；
  - 内容原创表述为主，引用注明来源；不整表抄录受版权保护的教材/资料。
- 审校流程：PR 提交 → CI 校验 → 另一人复核（内容正确性 / 渲染 / 规范）→ 合并发布。

### 8.6 质量门禁（CI）

1. Zod schema 校验全部公式文件。
2. `id` 全局唯一、`subject/category/stage` 合法、`status` 合法、日期格式正确。
3. `latex` 非空且不以 `$` 开头/结尾（防止定界符重复拼接）。
4. 使用 KaTeX（含所需扩展）渲染每条公式无报错。
5. 含变量的公式 `variables` 非空；`name`、`description`、`tags` 非空；`stage` 必填。
6. 搜索索引生成成功，体积在阈值内。
7. `packages/core` 单测通过（复制格式、降级、搜索排序）。
8. i18n 字典校验：`zh-CN` / `en-US` key 一一对应、无缺失、无空值；界面组件无硬编码文案（lint 规则或快照检查）。
9. 主题冒烟：浅色 / 深色两套 token 下关键页面构建与截图回归通过（可在 M1 起启用）。

### 8.7 部署与发布

- **Web**：构建产物为纯静态资源，部署到 CDN 静态托管；内容更新 = 合并 PR → CI → 自动构建部署（约 1–3 分钟）。环境：PR Preview（staging）+ Production。
- **Desktop**：构建依赖 Web 静态导出产物；桌面发版走 8.3 的 `desktop-v*` 标签流水线（draft → 审阅 → Publish）。壳、内嵌 Web 与公式内容均随桌面版本更新，更新器经 `/desktop/latest.json` 分发；官网 `/download` 读取 `/desktop/releases.json`。
- **Chrome 扩展**：发布时重新打包内置公式数据；扩展版本号与数据版本（`updatedAt` 最大值或 `contentVersion`）对齐。
- **数据版本**：三端共用同一 `contentVersion`（如日期 + 序号），展示在关于/设置页，便于排查内容差异。

## 9. 内容存储方案评估：JSON vs 管理后台

### 9.1 候选方案

- **A. 纯 JSON（仓库即内容源）**：公式以 JSON 存在 monorepo 中，构建时打包进静态站、桌面端与 Chrome 扩展。
- **B. 管理后台 + 数据库**：独立后台与 DB，在线 CRUD、鉴权、审核、发布。
- **C. 混合/演进式**：MVP 用 A，同时按 B 的方向预留接口，命中触发条件后迁移。

### 9.2 评估矩阵

| 维度 | A. 纯 JSON | B. 管理后台 + DB | C. 混合演进 |
| --- | --- | --- | --- |
| 初始开发成本 | 低（仅 schema/校验脚本） | 高（后台 + API + DB + 鉴权，约多 2–4 周） | 低（A + 少量抽象） |
| 长期运维成本 | 极低（无服务、无 DB、无备份） | 中高（DB、备份、监控、安全更新、域名与账号） | 按需增长 |
| 内容发布速度 | 分钟级（构建部署） | 秒级（实时生效） | 初期分钟级 |
| 非技术编辑体验 | 弱（需 Git/PR；可加 Git-CMS 缓解） | 好 | 初期弱，后期好 |
| 版本审计与回滚 | 优（Git 天然记录，一键回滚） | 需自建审计日志/版本表 | 优 |
| 性能与 SEO | 优（纯静态、CDN） | 需额外做 SSG/ISR/缓存 | 优 |
| Chrome 扩展 / 桌面端离线可用 | 优（直接打包进扩展与桌面壳） | 需 API + 本地缓存同步 | 优 |
| 内容规模上限 | 几千条无压力（构建/索引体积可控） | 万级、多角色无压力 | 视阶段 |
| 多人协作与权限 | Git 分支/PR 审核 | 角色权限完善 | 初期 Git |
| 用户投稿 / 审核 / 纠错闭环 | 不支持 | 支持 | 后期支持 |
| 运营数据与个性化 | 需另接统计 | 原生支持 | 后期支持 |
| 数据迁移成本 | — | 若 schema 先行可平移 | — |

### 9.3 结论与建议

**推荐：MVP（M1）采用方案 A（纯 JSON），不做管理后台；按方案 C 的方式预留演进能力，命中触发条件后再立项后台。**

理由：

1. **规模与更新频率匹配**：公式是低频更新的静态知识库，首批 500+、可预见规模几千条，完全在静态构建能力内。
2. **成本与风险最低**：零后端、零数据库、零鉴权，无安全攻击面与运维负担；符合个人/小团队起步。
3. **内容质量可控**：Git + PR + CI 校验 + 人工复核，天然有审计、回滚与自动化质量门禁。
4. **性能与全端离线友好**：纯静态站 SEO/速度最优；Chrome 扩展与桌面端（内嵌静态站）可直接打包同一份数据，无网络也能搜索与复制。
5. **当前不存在后台刚需**：早期由研发/编辑通过 PR 维护内容足够；管理后台的投入在无 UGC、无多角色、无商业化前收益有限。

**为未来后台预留的 4 件事（M1 即落实，成本很低）**：

1. **Schema 先行且稳定**：字段、`id`、`status`、`updatedAt` 一次定义好；后台/DB 表结构直接映射。
2. **数据访问层隔离**：UI 只调用 `packages/formulas` 暴露的查询接口（按 id、按分类、搜索），不直接 import JSON 文件；未来换数据源不动 UI。
3. **内容按文件拆分 + 校验脚本**：未来可原样作为数据库 seed 导入。
4. **稳定 URL**：路由以 `id` 为主键，迁移数据源不改变任何链接。

**中期低成本替代**：若「非技术编辑」先成为问题，可接入 Git-based CMS（如 TinaCMS / Decap CMS）直接编辑仓库内 JSON/Markdown，仍无需数据库与后台服务。

**启动管理后台（P2）的触发条件（满足任一）**：

- 非研发人员每周修改内容 ≥ 2 次，或编辑 ≥ 3 人协作；
- 需要用户投稿 / 纠错审核 / 发布工作流；
- 内容规模 > 约 3000 条且高频更新，或需要按环境/权限控制内容；
- 需要账号、云同步、运营分析或商业化能力。

**届时方案建议**：Supabase（Postgres + Auth + RLS）或独立 API + React 后台；JSON 作为 seed/回退；Web 改用 ISR/按需 revalidate；扩展通过 API 增量同步并本地缓存；桌面端评估切换「远程加载/混合 + 本地缓存」；管理后台另行出 PRD。

## 10. 非功能需求

| 类别 | 要求 |
| --- | --- |
| 性能 | 首页 LCP < 2.0s（桌面/4G 模拟），CLS < 0.1；搜索 < 50ms（1 万条内）；复制完成 < 100ms；600 条列表滚动流畅（延迟渲染/虚拟化） |
| 桌面端 | 内嵌资源离线全功能可用；冷启动 ≤ 2s（SSD）；窗口位置/尺寸记忆；单实例聚焦；更新包验签后安装；安装包目标 ≤ 30MB/平台（不含系统 WebView） |
| 可用性 | 纯静态无后端，托管层高可用；localStorage 不可用时降级为仅复制；桌面端断网不影响使用 |
| 安全与隐私 | 无账号、不收集个人信息；仅匿名聚合埋点（P1）；反馈预填不泄露隐私；扩展最小权限；桌面壳仅本地能力白名单 + 更新验签 + 调用来源校验 |
| 兼容性 | Web 见 6.8；桌面端 macOS 13+（Apple Silicon/Intel）与 Windows 10/11 x64（WebView2）；扩展面向最近两个大版本 Chrome |
| 可维护性 | 内容与代码分离；新增一条公式不需要改代码；CI 自动校验；桌面版本号由脚本单一来源同步 |
| 国际化 | M1 支持中文 / 英文界面与浅色 / 深色主题，偏好本地记住且三端一致；新增语言仅需新增字典与内容翻译；英文长文缺失时逐字段回落中文；学科名、分类名与学段名双语；深色下对比度达 WCAG AA |

## 11. 开发计划（里程碑与验收）

后续开发严格按本节顺序推进，以各里程碑的验收清单（DoD）为退出标准；上一里程碑验收未通过不进入下一里程碑。范围或优先级变更先更新本 PRD，再调整计划与排期。

| 里程碑 | 周期 | 目标 | 关键交付 |
| --- | --- | --- | --- |
| M0 | 第 1 周 | 项目骨架与链路打通 | Monorepo、主题与语言基础设施、样例内容、Tauri 最小壳、CI |
| M1 | 第 2–4 周 | MVP 上线 | 搜索 / 浏览（含学段筛选）/ 详情 / 复制、浅色 + 深色主题、中英切换、≥ 500 条内容、SEO |
| M2 | 第 5–7 周 | 客户端与分发 | Chrome 扩展、Tauri 桌面端、下载页与更新流水线、英文长文与 `/en` 路由 |
| M3 | 第 8 周起 | 增强与按需 | 复制增强、相关推荐、键盘操作、埋点 |

### 11.1 M0 项目骨架（第 1 周）

- 初始化 pnpm monorepo：Next.js Web、Tailwind CSS 主题与 shadcn/ui 基础组件（`packages/ui`）、`packages/formulas` / `core` / `i18n`、TS/ESLint/Prettier/Vitest/CI。
- **主题基础设施**：`packages/ui` 落地浅色 / 深色两套 token（对齐 `docs/design/styles.css` 的 `:root` 与 `html[data-theme='dark']`）；实现 `ThemeProvider` / `useTheme`（`html[data-theme]` + localStorage 版本化 key + `<head>` 内联防闪烁脚本）；页头太阳 / 月亮单图标切换按钮组件。
- **语言基础设施**：`packages/i18n` 建立 `zh-CN` / `en-US` 字典骨架、`useI18n()` 与 key 类型约束；页头语言选择框组件（自绘下拉，选项中文 / English）；CI 增加字典 key 完整性校验。
- 初始化 `apps/desktop` 最小 Tauri 2 壳（`tauri.conf.json`、capabilities、icons、`frontendDist` 指向 Web 静态导出产物），验证本机 Rust/Tauri 工具链与一次原生剪贴板复制。
- 定义 schema 与 taxonomy（含 `nameEn` 与 `stage` 学段枚举）；每科 10–15 条样例（共约 50 条，覆盖小学 / 中学 / 大学）贯通「JSON → 校验 → 渲染 → 列表 → 复制」。
- 验收：一条公式从 JSON 到页面渲染并复制结果正确；刷新页面主题与语言偏好保持且无闪烁；缺失翻译 key 时 CI 失败；`tauri dev` 能打开内嵌页面完成复制；CI 通过；预览环境可访问。

### 11.2 M1 MVP 上线（第 2–4 周）

- **功能**：搜索、分类与学段浏览（桌面端左侧导航过滤；移动端「科目」「学段」两个下拉框；可与关键词组合）、详情页、5 种复制格式、收藏 / 最近使用、响应式、SEO、反馈入口。
- **主题**：浅色（默认）/ 深色全站可用；页头单图标直接切换；覆盖首页、学科页、分类页、详情页、收藏页、关于页，以及复制格式浮层、Toast、KaTeX 公式与样张底板。
- **语言**：页头语言选择框切换中文 / English；界面文案全量双语（导航、按钮、搜索提示、空态、Toast、表头、复制面板、关于与反馈）；学科名、分类名（`nameEn`）、学段名（小学 / 中学 / 大学 ↔ Primary / Secondary / University）、公式名（`nameEn`，缺失回落中文）、标签英文同步覆盖；偏好持久化。
- **内容**：首批 **≥ 500 条**已审校公式（建议数学 ≈ 180、物理 ≈ 120、化学 ≈ 120、生物 ≈ 80，按实际调整），四科核心子类全覆盖，且小学 / 中学 / 大学三学段均有覆盖（参考分布：小学 ≈ 96、中学 ≈ 246、大学 ≈ 170）；含英文名与英文标签，CI 渲染错误为 0。
- 验收：
  - 桌面与手机完成「搜索 → 复制 → 粘贴」核心流程；
  - 主题：浅色 / 深色逐页检查无对比度或可读性问题，切换不刷新、不丢状态；刷新后偏好保持且无闪烁；
  - 语言：中文 / English 切换后界面文案与 `<html lang>` 同步，无残留硬编码中文；刷新后偏好保持；英文缺失长文回落中文不报错；
  - 学段：桌面端由侧栏导航、移动端由「科目」「学段」两个下拉框筛选，可与关键词组合；卡片与详情显示学段标签；输入「小学」等学段名可命中；URL 同步 `?stage=` 且返回列表后保留；
  - Lighthouse 性能 / SEO ≥ 90（首页与详情页）；
  - 复制成功率 ≥ 99%（含降级路径）；
  - 无阻断渲染错误；内容完成双人复核。

### 11.3 M2 客户端：Chrome 扩展 + Desktop（第 5–7 周）

- **Chrome 扩展**：MV3，popup 搜索 / 分类 / 学段 / 复制，离线内置数据。
- **桌面端 Desktop**：Tauri 2 壳内嵌 Web 静态导出产物；离线可用；原生剪贴板复制、单实例、窗口状态记忆、应用 / Edit 菜单、签名自动更新器、日志与「关于」面板（壳版本 + 内容版本）。
- **主题与语言延伸**：扩展 popup 与桌面端同步主题 / 语言偏好并提供切换入口；补齐英文长文内容（说明、变量表、适用条件、易错点、示例，`translations.en`）；Web 增加 `/en` 静态路由、`hreflang` 与英文 sitemap。
- **分发与流水线**：Web `/download` 下载页 + `/desktop/[asset]` 清单路由；`scripts/sync-desktop-version.mjs` / `check-desktop-version.mjs` / `desktop-manifest.mjs`；`.github/workflows/desktop.yml`；`docs/desktop-release.md` 与发布说明。
- 验收：
  - 扩展：最新版 Chrome 安装成功、断网可用；主题与语言切换正常且刷新保持；学科 / 学段筛选可用；至少验证一种常用目标编辑器（Word / 飞书 / Notion）粘贴可用；Chrome Web Store 审核通过。
  - 桌面：`desktop-vX.Y.Z` tag 流水线产出 macOS Universal + Windows NSIS 草稿 Release，安装包、`.sig`、`latest.json`、`desktop.json` 齐全；安装后断网可完成搜索与复制；原生剪贴板粘贴到至少一种编辑器正确；重启保留窗口位置、重复启动聚焦已有窗口；从旧版本升级验证签名与版本变化；审阅并 Publish 后 `/desktop/latest.json`、`/desktop/releases.json` 可用；下载页 SHA256 与资产一致。
  - 英文：`/en` 页面可访问并被收录，与中文页互标 `hreflang`；英文长文覆盖首批高频公式，缺失项回落中文。
  - 首期无 OS 签名 / 公证的首次打开步骤（macOS 右键打开 / Windows SmartScreen）已写入下载页与发布说明。

### 11.4 M3 增强与按需（第 8 周起）

- **P1 增强**：复制为 MathML / PNG / SVG；相关公式推荐；完整键盘操作；轻量埋点；桌面端可选增强（全局快捷键 / 托盘唤起居中搜索窗，按反馈决定）。
- **语言扩展**：按访问数据与反馈评估新增语言（新增字典与内容翻译即可，不改组件）。
- **P2（按触发条件）**：账号云同步 / 管理后台 / 投稿审核 / 富文本编辑器插件：命中第 9.3 节任一触发条件后另行立项 PRD。
- **自定义公式页面（`/my/formulas`）已从 M3 移出**，放在用户系统（P2）之后；届时按 6.13 单独立项与排期。

## 12. 成功指标

| 类别 | 指标 |
| --- | --- |
| 北极星 | 周复制次数（有效复制事件） |
| 内容 | 公式条数、四科/分类覆盖率、渲染错误率（目标 0）、无结果搜索率（目标 < 10%） |
| 体验 | 搜索 P95 延迟、复制成功率、LCP/CLS |
| 留存 | 7 日回访率、收藏率、扩展周活与「打开 → 复制」转化率 |
| 桌面 | 安装量、月活、更新成功率、桌面端复制占比 |
| 运营 | 反馈纠错响应与处理周期、内容更新频率 |

## 13. 风险与对策

| 风险 | 影响 | 对策 |
| --- | --- | --- |
| 公式准确性 / 学术规范 | 失去信任 | 双人审校 + 来源引用 + 公开纠错入口；字段化适用条件与易错点 |
| KaTeX 宏包能力边界（siunitx、复杂宏） | 部分公式无法渲染 | 编校规范限定支持子集 + CI 渲染校验；必要时单条降级为图片（不首选换 MathJax） |
| 化学/生物表达不统一 | 质量参差 | 按学科制定规范模板；首批重点复核 mhchem、单位、符号 |
| 冷启动内容量不足或质量参差 | 产品无价值 | 按学科高频清单驱动（教材目录/常用公式清单），先精后广；500 条达标才上线 |
| 国内访问静态托管速度不稳定 | 首屏慢、体验差 | M0 评估 Vercel / Cloudflare Pages；必要时国内对象存储 + CDN（需备案） |
| 目标编辑器不识别粘贴的 LaTeX | 核心价值打折 | 明确支持矩阵；P1 提供 MathML / 图片复制与编辑器插件 |
| Chrome 扩展审核与权限争议 | 上线延迟 | MV3、最小权限、隐私说明齐全；放 M2，不阻塞 Web 首发 |
| 桌面端 WebView 差异（WKWebView / WebView2） | 剪贴板、字体渲染、样式不一致 | 复制统一走原生剪贴板命令；macOS + Windows 真机冒烟；CI 双平台构建 |
| 桌面端未签名/未公证 | 首次启动被系统拦截导致流失 | 下载页写明 macOS 右键「打开」与 Windows SmartScreen 步骤；后续评估 Apple/Windows 代码签名成本 |
| 桌面端内嵌 Web 更新需发版 | 内容或界面修复滞后 | 发版脚本化、批量节奏；内容修复与桌面版本解耦评估（必要时切远程/混合加载） |
| 更新签名密钥丢失 | 老版本无法验证新包、只能手动重装 | 私钥仅存 GitHub Secrets 并离线备份；明确轮换即公钥变更的一次性手动升级成本 |
| 桌面版本号漂移（package / tauri / Cargo / Cargo.lock） | 构建失败或更新异常 | `sync-desktop-version` / `check-desktop-version` 脚本 + CI 强制一致 |
| 无后台导致编辑效率低 | 内容更新慢 | Git 工作流 + 可选 Git-CMS；命中触发条件即启动后台 |
| 深色主题对比度 / 公式可读性不达标 | 可读性差、用户放弃深色 | 两套 token 同步维护；深色下公式、代码块、Toast、浮层逐项检查；对比度达 WCAG AA |
| 中英字典 key 漂移或硬编码文案回流 | 英文界面残缺、出现中英混排 | key 类型约束 + CI 完整性校验 + 禁止硬编码的 lint 规则；PR 检查清单；新增文案必须同时提交中英译文 |
| 学段归类争议（同一公式跨小学 / 中学 / 大学） | 筛选结果与用户预期不符 | 单一学段规则，以首次系统学习学段为准；编校规范写明归类示例；审校复核 `stage` 字段 |
| 自定义公式质量参差或滥用（P2） | 错误公式误导、版权或不当内容 | 默认仅本人可见；公开分享/投稿必须走审核；LaTeX 与字段 zod 校验、导入大小限制与举报入口 |
| 英文长文内容滞后 | 英文界面信息不完整 | M1 先保证界面与基础字段双语并回落中文；M2 按高频公式优先补齐长文翻译 |
| 范围膨胀 | 里程碑延期 | 严格遵守非目标；P1/P2 逐里程碑放行 |

## 14. 开放问题

1. 正式名称、中文名与域名（XFormula 为代号）。
2. 未手动选择主题时是否跟随系统 `prefers-color-scheme`（当前设计默认浅色，深色需手动切换）。
3. 托管与国内访问策略（Vercel / Cloudflare Pages / 国内云备案）需在 M0 确认。
4. 首批内容的编校人员与节奏（是否邀请学科老师复核）。
5. Chrome 扩展入口形态：仅 popup，还是同时支持页面内快捷唤起（建议 M2 先做 popup，按反馈再加 content script）。
6. 「复制为图片」默认规格：透明底/白底、分辨率、深色模式适配。
7. 埋点选型（Plausible / Umami / Vercel Analytics）与是否在 MVP 即接入。
8. 桌面端加载策略确认：建议 A（内嵌静态站，离线优先）；若希望桌面内容随 Web 即时更新则选 B（远程加载，需补导航白名单、启动看门狗与离线页）。
9. 桌面产品名与 `identifier`（建议与最终域名反向一致的 `top.<domain>.desktop`）；是否投入 macOS 公证 / Windows 代码签名证书及预算。
10. 桌面端全局快捷键/托盘快捷搜索是否进入 M2 或 M3，默认快捷键候选 `Cmd/Ctrl+Shift+K`。
11. 是否支持 Linux 桌面（建议首期仅 macOS / Windows）。
12. 官网下载与更新清单分发：GitHub Releases 代理（需公开仓库）还是自有 CDN/对象存储（国内访问与稳定性评估）。
13. 英文长文内容（说明、变量表、易错点等）的翻译排期与复核人；是否接受 M2 才补齐（当前计划）。
14. 英文页是否建独立 `/en` 静态路由与 `hreflang`（当前 M2 计划为是；若不建则英文界面不被搜索引擎单独收录）。
15. 学段是否需要在「小学 / 中学 / 大学」基础上再拆分初中 / 高中（当前 `secondary` 合并中学六年初高中；如教学大纲差异明显再评估）。
16. 自定义公式（P2）的配额（个人最多条数）、是否允许公开分享及审核流程、是否与会员/付费绑定，待用户系统立项时确定。
