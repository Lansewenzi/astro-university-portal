# 🎓 Astro University Portal

[![Astro](https://img.shields.io/badge/Astro-7.x-BC52EE?style=flat-square&logo=astro&logoColor=white)](https://astro.build)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![i18n](https://img.shields.io/badge/i18n-zh%20%2F%20en-success?style=flat-square)](#双语路由架构)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](LICENSE)
[![Live Demo](https://img.shields.io/badge/Demo-GitHub%20Pages-002A5C?style=flat-square&logo=githubpages&logoColor=white)](https://lansewenzi.github.io/astro-university-portal/)

> **格物致知，明德创新** —— 基于 Astro 7 构建的中英双语高校门户静态站点。

🔗 **在线预览**：[https://lansewenzi.github.io/astro-university-portal/](https://lansewenzi.github.io/astro-university-portal/)（[English](https://lansewenzi.github.io/astro-university-portal/en/)）  
📘 **维护操作手册**：[《网站内容更新与维护操作手册》](docs/CONTENT_MAINTENANCE.md)（新闻发稿、导师维护、图片替换、域名配置与发布上线完整指南）  
🖥️ **自有服务器部署**：[《自有服务器部署操作手册》](docs/SELF_HOSTED_DEPLOYMENT.md)（Nginx / Caddy / Docker / 宝塔面板、HTTPS、双语 404 与零停机发布指南）

---

## 📖 项目简介

**格物科技学院（Gewu Institute of Technology，GIT）官方网站**已从早期纯静态 HTML 模版平滑升级为 **Astro 7 纯静态站点架构（`output: 'static'`）**：

- **编译期静态直出**：Header、Footer、导航高亮与多语言内容在构建时直接渲染进 HTML，彻底消除首屏布局偏移与运行时拼接闪烁。
- **原生双语独立目录（`/` + `/en/`）**：基于 Astro 内置 `i18n` 路由策略，中文站位于根目录 `/`，英文站位于 `/en/`，并自动生成规范的 `canonical`、`hreflang`（`zh-CN` / `en` / `x-default`）、Open Graph / Twitter Card、`CollegeOrUniversity` JSON-LD 结构化数据、双语 RSS（`/rss.xml` 与 `/en/rss.xml`）、双语 Web App Manifest（`/site.webmanifest` 与 `/en/site.webmanifest`）、`sitemap-index.xml`、`robots.txt` 与双语 `404` 页面。
- **零外部字体、零外链图片、全站检索与深色模式**：全站图标采用按需内联 SVG 组件（`Icon.astro`）及 SVG 校徽 Favicon；内置 **Pagefind 双语静态全站搜索**（顶栏搜索按钮 / `Ctrl+K` / `⌘K` 键盘导航）、**深浅色主题切换**（无闪烁 `<head>` 初始化 + 持久化）与 **`@media print` 打印导出样式**；所有校园、师资与新闻图片均本地存放于 `src/assets/images/` 并经由 `astro:assets` 在构建期转为响应式 AVIF / WebP（及 OG 分享用 JPEG），配合 Biome Lint 与 Playwright 端到端冒烟测试实现 100% 离线可用与零外部资源请求。

---

## 📂 项目结构

```text
astro-university-portal/
├── .github/
│   └── workflows/
│       ├── ci.yml               # push/PR 自动执行 lint + check + build + verify:dist + Playwright E2E + 子路径校验
│       └── deploy-pages.yml     # 推送 main 自动构建校验并部署至 GitHub Pages（支持手动触发与域名覆盖）
├── docs/
│   ├── CONTENT_MAINTENANCE.md    # 网站内容更新与维护操作手册（新闻/师资/图片/域名/发布/排障）
│   └── SELF_HOSTED_DEPLOYMENT.md # 自有服务器部署操作手册（Nginx/Caddy/Docker/宝塔/HTTPS/零停机）
├── astro.config.mjs             # Astro 7 静态构建、SITE_URL 环境变量与双语路由配置
├── package.json                 # 项目依赖与 dev / build / preview / lint / check / verify / test:e2e 脚本
├── tsconfig.json                # TypeScript 严格配置
├── public/
│   ├── apple-touch-icon.png     # iOS 主屏校徽图标 (180x180)
│   ├── favicon.ico              # 兼容旧浏览器的 ICO 校徽图标
│   └── favicon.svg              # 学院 SVG 校徽图标
├── src/
│   ├── assets/
│   │   └── images/              # 本地校园、师资、横幅与新闻图片（经 astro:assets 优化）
│   ├── content.config.ts        # Astro 7 Content Collections Schema (news, faculty)
│   ├── content/
│   │   ├── faculty/
│   │   │   ├── zh/              # 中文 Markdown 导师简历
│   │   │   └── en/              # 英文 Markdown 导师简历
│   │   └── news/
│   │       ├── zh/              # 中文 Markdown 新闻文章
│   │       └── en/              # 英文 Markdown 新闻文章
│   ├── lib/
│   │   ├── banner.ts            # 响应式 Banner 断点与 AVIF/WebP 质量配置
│   │   ├── faculty.ts           # 师资集合查询、排序与详情路径生成器
│   │   ├── manifest.ts          # 中英文双语 Web App Manifest 生成器
│   │   ├── news.ts              # 新闻集合查询、排序、日期与分页路径生成器
│   │   └── rss.ts               # 双语新闻 RSS 2.0 订阅生成工具
│   ├── i18n/
│   │   ├── config.ts            # Locale 类型、路由拼接 (localePath) 与 JSON-LD 根标识工具
│   │   ├── client.ts            # 客户端脚本所需双语字典
│   │   ├── types.ts             # 全站双语 UI 字典 TypeScript 接口约束
│   │   ├── zh.ts                # 中文文案字典
│   │   ├── en.ts                # 英文文案字典
│   │   └── ui.ts                # 统一导出 getUi(locale)
│   ├── data/
│   │   ├── admissions.ts        # 招生计划与就业质量双语数据
│   │   └── research.ts          # 科研领域与重点实验室双语数据
│   ├── layouts/
│   │   └── BaseLayout.astro     # 全局文档骨架、主题预设、SEO/OG/hreflang/@graph JSON-LD
│   ├── components/
│   │   ├── Header.astro         # 顶部通栏、吸顶导航、搜索弹窗与深色切换
│   │   ├── Footer.astro         # 全局页脚
│   │   ├── Icon.astro           # 按需内联 SVG 图标组件
│   │   ├── PageBanner.astro     # 子页横幅与面包屑组件
│   │   ├── ResponsivePicture.astro # AVIF/WebP 双编码独立质量响应式图片组件
│   │   └── pages/               # 共享双语页面（含 NotFoundPage.astro）、新闻与导师详情视图组件
│   ├── pages/                   # 中文站路由 (含 /news/page/[page]/、/news/category/...、详情页、rss.xml.ts、site.webmanifest.ts 等)
│   │   └── en/                  # 英文站路由 (含 /en/news/page/[page]/、/en/news/category/...、详情页、rss.xml.ts、site.webmanifest.ts 等)
│   ├── scripts/
│   │   ├── site.ts              # 全局交互入口（抽屉菜单、深色模式、全站搜索、滚动动画）
│   │   └── modules/             # 按职责/按页面按需加载的交互模块（apply-form/faculty-filter/scroll-spy 等）
│   └── styles/
│       ├── base.css             # 设计变量、排版重置、公共按钮与无障碍样式
│       ├── layout.css           # 顶部通栏、吸顶/抽屉导航、搜索弹窗与 Footer 样式
│       ├── print.css            # `@media print` 打印与 PDF 导出样式表
│       ├── subpages.css         # 子页横幅、面包屑、双栏布局与侧边栏组件样式
│       └── pages/               # 按页面/路由按需加载的模块化样式表（home/news/faculty/detail/apply/404 等）
├── scripts/
│   ├── site-config.mjs          # 站点域名与 BASE_PATH 公共解析模块
│   └── verify-dist.mjs          # 静态构建产物完整性、SEO 与双语 Manifest 校验脚本
├── tests/
│   └── e2e.spec.ts              # Playwright 端到端冒烟测试
├── biome.json                   # Biome 代码格式化与 Lint 规则配置
├── playwright.config.ts         # Playwright 测试配置
├── LICENSE                      # MIT 开源协议
└── README.md                    # 项目说明文档
```

---

## 🌐 双语路由架构

| 页面         | 中文路由                      | 英文路由                            | 核心功能                                                           |
| :----------- | :---------------------------- | :---------------------------------- | :----------------------------------------------------------------- |
| **首页**     | `/`                           | `/en/`                              | Hero 巨幕、院长致辞、办学统计数据、科研动态卡片                    |
| **学院概况** | `/about/`                     | `/en/about/`                        | 历史沿革、学科特色、师资概况、校园图景、侧边锚点与联系方式         |
| **学术研究** | `/research/`                  | `/en/research/`                     | 科研经费概况、重点研究领域、省部级重点实验室                       |
| **师资队伍** | `/faculty/`                   | `/en/faculty/`                      | Markdown 内容集合、实时搜索、分类筛选、空状态提示                  |
| **导师简历** | `/faculty/<slug>/`            | `/en/faculty/<slug>/`               | 独立导师个人主页、`Person` JSON-LD、研究方向与中英文互跳           |
| **招生就业** | `/admissions/`                | `/en/admissions/`                   | 2026 年重点专业招生计划表、毕业生就业深造质量                      |
| **新闻中心** | `/news/`<br>`/news/page/<n>/` | `/en/news/`<br>`/en/news/page/<n>/` | Markdown 内容集合、原生 `paginate()` 静态分页、`rel="prev"/"next"` |
| **新闻分类** | `/news/category/<cat>/`       | `/en/news/category/<cat>/`          | 按类别静态拆分并支持独立分页（旧 `?category=` 自动跳转）           |
| **新闻详情** | `/news/<slug>/`               | `/en/news/<slug>/`                  | 独立文章页、`NewsArticle` SEO、上下篇导航与中英文互跳              |
| **在线申请** | `/apply/`                     | `/en/apply/`                        | 原生表单校验、500 字实时计数、模拟提交与动态编号回执               |

---

## 🚀 快速开始

### 环境要求

- Node.js `>= 22.23.4`（推荐 Node 24 LTS，当前使用 `astro@^7.4.14`）
- npm `>= 9.6.5`

### 常用命令

```bash
# 安装依赖
npm install

# 启动本地开发服务器
npm run dev

# 运行 Biome 代码格式与规范检查（自动修复可执行 npm run format）
npm run lint

# 运行 Astro 与 TypeScript 类型检查
npm run check

# 构建纯静态产物到 dist/
npm run build

# 校验构建产物（SEO、@graph JSON-LD、WebManifest、Sitemap、响应式 AVIF、0 坏链/冗余图）
npm run verify:dist

# 运行 Playwright 端到端冒烟测试
npm run test:e2e

# 一键执行完整质检（Lint + 类型检查 + 静态构建 + 产物校验）
npm run verify

# 本地预览构建产物
npm run preview
```

### 静态部署与 CI/CD 自动化

- **自有服务器部署**：执行 `npm run verify` 后直接托管生成的 `dist/`（服务器无需 Node.js）。完整 Nginx / Caddy / Docker / 宝塔面板配置、HTTPS、双语 404 与零停机发布请参阅独立手册：[《自有服务器部署操作手册》](docs/SELF_HOSTED_DEPLOYMENT.md)（直达：[Nginx](docs/SELF_HOSTED_DEPLOYMENT.md#nginx) · [Caddy](docs/SELF_HOSTED_DEPLOYMENT.md#caddy) · [Docker](docs/SELF_HOSTED_DEPLOYMENT.md#docker) · [零停机发布](docs/SELF_HOSTED_DEPLOYMENT.md#zero-downtime) · [上线验收与排障](docs/SELF_HOSTED_DEPLOYMENT.md#checklist)）。
- **自动持续集成（[ci.yml](.github/workflows/ci.yml)）**：向 `main` 推送或发起 PR 时，自动执行 Biome Lint、Astro 类型检查、Playwright 端到端冒烟测试以及默认根路径与子路径（`BASE_PATH=/astro-university-portal`）两套 `npm run verify` 质检。
- **GitHub Pages 自动发布（[deploy-pages.yml](.github/workflows/deploy-pages.yml)）**：在仓库启用 Pages（Source 选 `GitHub Actions`）后，向 `main` 推送将自动构建并部署站点，也支持在 Actions 手动触发；默认自动适配仓库 Pages 地址与子路径（如 `/astro-university-portal`），同时支持通过 `SITE_URL` / `BASE_PATH` 覆盖正式域名或挂载路径。

---

## 📝 内容维护指南

> 📘 **需要日常更新网站文字、图片、新闻或上线发布？**  
> 详细字段模板、图床规范、Git/GitHub 网页端发布流程与报错排查已拆分至独立操作手册：[《网站内容更新与维护操作手册》](docs/CONTENT_MAINTENANCE.md)。

常见维护目标与对应文件速查如下（修改后运行 `npm run verify` 即可验证）：

| 修改目标                  | 编辑位置                                                       | 说明                                                                                              |
| :------------------------ | :------------------------------------------------------------- | :------------------------------------------------------------------------------------------------ |
| **文案、联系方式与提示语** | `src/i18n/zh.ts`、`src/i18n/en.ts`<br>`src/i18n/client.ts`、`src/lib/manifest.ts` | 修改双语固定文案、前端搜索/表单校验提示与 PWA 应用信息（受 `types.ts` 类型约束）                  |
| **发布 / 编辑新闻**       | `src/content/news/zh/*.md`<br>`src/content/news/en/*.md`       | 中英文使用相同文件名即可自动关联互跳，分页、分类页与 RSS 自动生成                                 |
| **新增 / 编辑导师**       | `src/content/faculty/zh/*.md`<br>`src/content/faculty/en/*.md` | 按 `order` 升序排列；`category` 可选 `academician` / `distinguished` / `overseas`                 |
| **招生计划与实验室**      | `src/data/admissions.ts`<br>`src/data/research.ts`             | 增删招生专业配额、就业亮点、研究方向卡片与重点实验室条目                                          |
| **替换图片与校徽**        | `src/assets/images/`<br>`public/favicon.*`                     | 同名覆盖 `src/assets/images/` 原图即可自动重编为 AVIF/WebP，无需改代码                            |
| **品牌配色与打印样式**    | `src/styles/base.css`、`src/styles/print.css`                  | 在 `base.css` 顶部 `:root` / `html[data-theme="dark"]` 调整颜色与主题令牌                         |
| **更换正式域名 / 子路径** | `scripts/site-config.mjs`                                      | 或在构建 / GitHub Actions 变量中设置 `SITE_URL`、`BASE_PATH` 覆盖正式域名与挂载子路径             |

### 常用维护章节直达

- 📰 [发布、编辑、置顶与删除新闻（含模板与 Frontmatter 说明）](docs/CONTENT_MAINTENANCE.md#news)
- 👨‍🏫 [新增、编辑、排序与下架导师简历](docs/CONTENT_MAINTENANCE.md#faculty)
- 🖼️ [更换图片、横幅与校徽图标规范](docs/CONTENT_MAINTENANCE.md#media)
- 🌐 [更换正式域名与 `BASE_PATH` 子路径配置](docs/CONTENT_MAINTENANCE.md#domain)
- 🚀 [本地预览、质检与 Git / GitHub 网页端发布上线流程](docs/CONTENT_MAINTENANCE.md#release)
- 🛠️ [上线前检查清单 & 常见问题排查](docs/CONTENT_MAINTENANCE.md#troubleshooting)

---

## 📄 开源协议

本项目基于 [MIT License](LICENSE) 开源。
