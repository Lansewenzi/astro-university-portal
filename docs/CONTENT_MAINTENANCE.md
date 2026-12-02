# 📘 格物科技学院官网 · 内容更新与维护操作手册

> **适用项目**：`astro-university-portal`（Astro 7 中英双语静态门户）  
> **配套说明**：[← 返回项目总览（README.md）](../README.md)

本网站采用 **纯静态构建（Static Site Generation）** 架构：所有新闻、师资、招生计划、实验室信息、图片与页面文案均以 Markdown、TypeScript 数据或本地图片文件的形式存放在仓库中。每次修改后只需运行构建校验并推送至 GitHub `main` 分支，GitHub Actions 就会自动完成质检（Lint、类型检查、产物与断链检查）并发布上线。

---

## 目录

- [一、维护前准备与目录速查](#prep)
- [二、日常高频内容更新实操](#daily)
  - [2.1 发布、编辑、置顶与删除新闻](#news)
  - [2.2 新增、编辑、排序与下架导师简历](#faculty)
  - [2.3 更新招生计划与科研实验室数据](#data)
  - [2.4 修改页面固定文案、联系方式与提示语](#i18n)
  - [2.5 更换图片、横幅与校徽图标](#media)
- [三、进阶视觉、样式与部署域名配置](#advanced)
  - [3.1 调整品牌配色与深浅色主题](#theme)
  - [3.2 修改打印样式与 CSS 断点规范](#styles)
  - [3.3 更换正式域名与部署子路径](#domain)
- [四、本地预览、质量校验与发布上线流程](#release)
  - [4.1 方式一：本地开发与 Git 推送发布（推荐）](#release-git)
  - [4.2 方式二：GitHub 网页端在线更新（免装本地环境）](#release-web)
  - [4.3 手动触发部署与自托管服务器部署](#release-manual)
- [五、上线前检查清单 & 常见问题排查](#troubleshooting)

---

<a id="prep"></a>

## 一、维护前准备与目录速查

### 1.1 运行环境要求

- **仅发布新闻或修改 Markdown 正文**：可直接在 GitHub 网页端编辑提交（见 [4.2 节](#release-web)），无需本地安装环境。
- **在本地电脑修改、预览与校验**：
  - **Node.js**：`>= 22.23.4`（推荐 Node 24 LTS，当前使用 `astro@^7.4.14`）
  - **npm**：`>= 9.6.5`
  - **Git**：用于拉取与提交代码
  - 首次拉取仓库后先安装依赖：`npm install`

> 💡 **提示**：项目中的 `biome.json` 已刻意排除 `**/*.md` 和 `**/*.astro`，执行代码格式化 `npm run format` 时**不会**破坏新闻和导师 Markdown 文件的 YAML Frontmatter 格式。

### 1.2 改什么内容 → 找哪个文件

| 你想更新的内容             | 对应文件 / 目录                                                | 是否需要改页面逻辑 |
| :------------------------- | :------------------------------------------------------------- | :----------------- |
| **发布 / 修改 / 删除新闻** | `src/content/news/zh/*.md`、`src/content/news/en/*.md`         | 否                 |
| **新增 / 修改 / 下架导师** | `src/content/faculty/zh/*.md`、`src/content/faculty/en/*.md`   | 否                 |
| **招生计划与就业质量数据** | `src/data/admissions.ts`                                       | 否                 |
| **科研领域与重点实验室**   | `src/data/research.ts`                                         | 否                 |
| **导航、首页、概况等文案** | `src/i18n/zh.ts`、`src/i18n/en.ts`                             | 否                 |
| **搜索提示、表单报错文案** | `src/i18n/client.ts`                                           | 否                 |
| **移动端安装名称与简介**   | `src/lib/manifest.ts`                                          | 否                 |
| **校园、横幅、头像等图片** | `src/assets/images/`                                           | 同名覆盖时无需改   |
| **浏览器标签页图标与校徽** | `public/favicon.svg`、`public/favicon.ico`、`public/apple-touch-icon.png` | 否                 |
| **内联 SVG 矢量小图标**    | `src/components/Icon.astro`、`src/types/icon.ts`               | 仅增删图标类型时   |
| **主题色、深色模式颜色**   | `src/styles/base.css`                                          | 否                 |
| **打印与导出 PDF 样式**    | `src/styles/print.css`                                         | 否                 |
| **正式域名与默认子路径**   | `scripts/site-config.mjs`（或环境变量 `SITE_URL` / `BASE_PATH`） | 否                 |

---

<a id="daily"></a>

## 二、日常高频内容更新实操

<a id="news"></a>

### 2.1 发布、编辑、置顶与删除新闻

#### 1. 文件存放与双语配对规则

- 中文新闻放入：`src/content/news/zh/<slug>.md`
- 英文新闻放入：`src/content/news/en/<slug>.md`
- **文件名规范**：统一使用小写英文、数字和连字符（例如 `2026-robotics-award.md`），不要包含空格、中文或特殊符号。
- **双语关联机制**：中英文使用**完全相同的文件名**时，系统会自动生成对应的 `/news/<slug>/` 与 `/en/news/<slug>/`，并自动配对顶部语言切换按钮及 SEO `hreflang` 标签。
- **单语临时发布**：如果暂时只发中文版、英文版稍后补齐，`src/lib/news.ts` 中的 `hasNewsTranslation()` 会自动检测对应英文文件是否存在；若暂缺，语言切换会回退到英文新闻列表页 `/en/news/`，不会产生死链。

#### 2. Frontmatter 字段说明（受 `src/content.config.ts` 严格校验）

| 字段名        | 必填 | 类型 / 可选值                                        | 说明                                                         |
| :------------ | :--- | :--------------------------------------------------- | :----------------------------------------------------------- |
| `title`       | 是   | 字符串                                               | 新闻标题。若包含英文冒号 `:` 或引号，务必用双引号 `"..."` 包裹 |
| `locale`      | 是   | `"zh"` 或 `"en"`                                     | 必须与所在文件夹一致（`zh/` 填 `"zh"`，`en/` 填 `"en"`）     |
| `category`    | 是   | `"research"` / `"campus"` / `"notice"` / `"media"`   | 分别对应：学术科研 / 校园生活 / 通知公告 / 媒体报道          |
| `publishedAt` | 是   | `YYYY-MM-DD`（如 `2026-12-05`）                      | 发布日期，列表页、分类页与 RSS 均按此日期**倒序排列**        |
| `excerpt`     | 是   | 字符串                                               | 新闻摘要（用于列表卡片、详情页 SEO `description` 与 RSS 描述） |
| `author`      | 是   | 字符串                                               | 供稿单位或作者署名，如 `"科研处"` / `"Office of Research"`   |
| `image`       | 否   | 相对路径字符串，如 `"../../../assets/images/xxx.jpg"` | 封面配图路径；构建时会自动生成响应式 AVIF/WebP 及 1200px OG 图 |
| `imageAlt`    | 否   | 字符串（有 `image` 时强烈建议填写）                  | 图片无障碍替代文本；未填时页面会回退使用文章 `title`         |
| `featured`    | 否   | `true` 或 `false`（默认 `false`）                    | 是否优先展示在**首页“科研与学术动态”6 个推荐位**                   |

> 📌 **首页推荐与分页机制（定义于 `src/lib/news.ts`）**：
> - 首页固定展示 **6 条**新闻（`HOME_NEWS_LIMIT = 6`）：优先置顶展示 `featured: true` 且日期最新的文章；若 `featured: true` 不足 6 篇，则由其余最新文章按发布日期倒序自动补足 6 篇。想把旧热点撤下置顶，只需将其 `featured` 改为 `false`（或删除该行），并把新文章设为 `featured: true`。
> - 新闻列表每页固定显示 **10 条**（`NEWS_PAGE_SIZE = 10`），超过后会自动生成 `/news/page/2/` 等分页及分类分页、RSS 订阅（`/rss.xml`、`/en/rss.xml`）和全站搜索索引。

#### 3. 可直接复制的新闻模板

**中文新闻模板**（保存为 `src/content/news/zh/your-news-slug.md`）：

```markdown
---
title: "格物科技学院智能机器人团队斩获国际竞赛金奖"
locale: "zh"
category: "research"
publishedAt: 2026-12-05
excerpt: "我院智能机器人实验室研发的自适应灵巧操作算法在国际大赛中取得第一名。"
author: "科研处"
image: "../../../assets/images/news-ai-lab.jpg"
imageAlt: "智能机器人竞赛现场演示图"
featured: true
---

近日，格物科技学院智能机器人研究团队在国际自主系统挑战赛中获得最高奖项。

## 技术亮点与研究突破

团队围绕复杂非结构化环境下的实时抓取控制难题，提出了全新的多模态力触觉融合架构。

- **响应速度提升**：控制闭环延迟降至 5 毫秒以内。
- **泛化能力增强**：在未见过的工业异形零件上保持高成功率。

## 下一步应用规划

研究团队将继续推进该成果在精密装配与医疗辅助场景中的落地验证。
```

**英文新闻模板**（保存为 `src/content/news/en/your-news-slug.md`）：

```markdown
---
title: "GIT Robotics Team Wins Gold Medal at International Autonomy Challenge"
locale: "en"
category: "research"
publishedAt: 2026-12-05
excerpt: "The Intelligent Robotics Lab at GIT took first place with its adaptive dexterous manipulation algorithm."
author: "Office of Research"
image: "../../../assets/images/news-ai-lab.jpg"
imageAlt: "GIT robotics team demonstrating autonomous grasping"
featured: true
---

The Intelligent Robotics research team at Gewu Institute of Technology has won top honors at the International Autonomous Systems Challenge.

## Key Technical Highlights

Addressing real-time grasping in unstructured industrial environments, the team introduced a multimodal visuotactile control architecture.

- **Lower Latency**: Closed-loop control response under 5 ms.
- **Stronger Generalization**: High grasp reliability across previously unseen components.

## Next Steps

The team will continue validating the control stack for precision assembly and medical assistance scenarios.
```

#### 4. 正文编写必须遵守的规则

1. **禁止在正文中写 `# 一级标题`**：新闻详情页顶部已由系统自动渲染唯一的 `<h1>` 文章标题；正文请从 `## 二级标题` 开始，子章节使用 `### 三级标题`。
2. **禁止跳级写标题**：例如不能在 `## 二级标题` 下直接跳到 `#### 四级标题`，否则 `npm run verify:dist` 会直接拦截报错。
3. **禁止插入外部图片 URL**：所有配图必须先放入 `src/assets/images/` 再通过本地相对路径引用。

#### 5. 下架 / 删除新闻

1. 删除 `src/content/news/zh/<slug>.md` 与 `src/content/news/en/<slug>.md`。
2. 如果该新闻的封面图只被这篇文章使用、没有其他页面引用，请一并删除 `src/assets/images/` 下对应的图片文件，否则 `verify:dist` 会报告存在未引用图片（`unreferenced raster image`）。

---

<a id="faculty"></a>

### 2.2 新增、编辑、排序与下架导师简历

#### 1. 文件存放与命名规则

- 中文简历：`src/content/faculty/zh/<slug>.md`（建议用姓名拼音，如 `chen-ming.md`）
- 英文简历：`src/content/faculty/en/<slug>.md`（必须与中文版**同名**，实现中英文详情页自动互跳）

#### 2. Frontmatter 字段说明（受 `src/content.config.ts` 严格校验）

| 字段名          | 必填 | 类型 / 可选值                                           | 说明                                                             |
| :-------------- | :--- | :------------------------------------------------------ | :--------------------------------------------------------------- |
| `name`          | 是   | 字符串                                                  | 导师姓名及学位称谓，如 `"张文远 博士"` / `"Dr. Wenyuan Zhang"`   |
| `locale`        | 是   | `"zh"` 或 `"en"`                                        | 必须与所在目录一致                                               |
| `category`      | 是   | `"academician"` / `"distinguished"` / `"overseas"`      | 分别对应：两院院士 / 国家级领军人才 / 海外高层次人才             |
| `title`         | 是   | 字符串                                                  | 职称与导师资格，如 `"教授 / 博士生导师"`                         |
| `college`       | 是   | 字符串                                                  | 所属学院，如 `"人工智能与自动化学院"`                            |
| `email`         | 是   | 合法邮箱格式                                            | 系统使用 `z.email()` 校验，格式不合法会在构建时报错              |
| `office`        | 是   | 字符串                                                  | 办公地点，如 `"信息楼 A座 508室"`                                |
| `shortDesc`     | 是   | 字符串                                                  | 导师列表页卡片一句话简介及详情页 SEO 描述                        |
| `researchAreas` | 是   | YAML 字符串数组（`- "..."`）                            | 研究方向标签；`/faculty/` 页面实时搜索会根据姓名、头衔和该列表匹配 |
| `image`         | 是   | 相对路径字符串，如 `"../../../assets/images/faculty-chen.jpg"` | 导师证件/形象照路径（**必填**，缺失会导致构建失败）              |
| `order`         | 否   | 整数（默认 `100`）                                      | 排序权重，**数字越小排在越前面**（`order: 1` 在最前）            |

#### 3. 可直接复制的导师简历模板

**中文模板**（保存为 `src/content/faculty/zh/chen-ming.md`）：

```markdown
---
name: "陈明 博士"
locale: "zh"
category: "distinguished"
title: "教授 / 博士生导师"
college: "电子信息与量子工程学院"
email: "mchen@gewutech.edu.cn"
office: "理科楼 B座 312室"
shortDesc: "长期从事光子芯片与高速光互连系统研究，主持多项国家级科研课题。"
researchAreas:
  - "硅基光子集成芯片"
  - "高速光互连技术"
  - "量子光学器件"
image: "../../../assets/images/faculty-zhang.jpg"
order: 5
---

## 个人简介

陈明教授现任格物科技学院电子信息与量子工程学院教授、博士生导师，主要研究方向为硅基光子学与光互连系统。

## 教育与工作经历

- **2022年 — 至今**：格物科技学院 教授
- **2015年 — 2022年**：清华大学 电子工程系 工学博士、博士后

## 招生方向

每年招收电子信息、物理电子学方向博士生 1-2 名、硕士生 3-4 名，欢迎邮件联系。
```

**英文模板**（保存为 `src/content/faculty/en/chen-ming.md`）：

```markdown
---
name: "Dr. Ming Chen"
locale: "en"
category: "distinguished"
title: "Professor / Ph.D. Supervisor"
college: "School of Electronic Information & Quantum Engineering"
email: "mchen@gewutech.edu.cn"
office: "Science Building B, Room 312"
shortDesc: "Specializing in photonic integrated circuits and high-speed optical interconnect systems."
researchAreas:
  - "Silicon Photonics"
  - "High-Speed Optical Interconnects"
  - "Quantum Optical Devices"
image: "../../../assets/images/faculty-zhang.jpg"
order: 5
---

## Biography

Dr. Ming Chen is a Professor and Ph.D. Supervisor in the School of Electronic Information & Quantum Engineering at Gewu Institute of Technology.

## Education & Career

- **2022 – Present**: Professor, Gewu Institute of Technology
- **2015 – 2022**: Ph.D. & Postdoctoral Fellow, Department of Electronic Engineering, Tsinghua University

## Supervision

Recruiting 1-2 Ph.D. students and 3-4 Master's students annually in electronic information and photonics.
```

> ⚠️ **正文标题与 E2E 测试提醒**：
> - 正文同样不要使用 `# 一级标题`，应从 `## 二级标题` 开始且不可跳级。
> - `tests/e2e.spec.ts` 中有一项测试会搜索 `"固态锂电池"` 并断言 `"李雅琴"` 卡片可见；如果后续你删除或大幅改写了“李雅琴”的信息，记得同步更新 `tests/e2e.spec.ts`（详情见 [第五章](#troubleshooting)）。

---

<a id="data"></a>

### 2.3 更新招生计划与科研实验室数据

这两类结构化列表数据集中保存在 `src/data/` 下，已同时包含中英文字段：

#### 1. 更新招生计划与就业质量（`src/data/admissions.ts`）

- **`admissionPrograms`**：控制“招生就业”页面的重点专业招生计划表。每条记录包含 `zh`、`en`（`name` 专业名称、`track` 科类、`duration` 学制）及 `quota`（数字型计划人数）。
- **`employmentHighlights`**：控制“毕业生就业去向与深造质量”文字列表，按 `zh` / `en` 数组分别增删条目（`{ label, text }`）。

示例（向 `admissionPrograms` 新增一个专业）：

```ts
  {
    zh: { name: '机器人工程', track: '理工', duration: '4年' },
    en: { name: 'Robotics Engineering', track: 'Science & Eng.', duration: '4 Years' },
    quota: 60,
  },
```

#### 2. 更新科研领域与重点实验室（`src/data/research.ts`）

- **`researchAreas`**：控制“学术研究”页三大科研方向卡片。字段包括：
  - `icon`：当前支持 `'microchip' | 'leaf' | 'robot'`（如需增加新图标，请先在 `src/types/icon.ts` 与 `src/components/Icon.astro` 中补充 SVG 定义）。
  - `zh` / `en`：`{ title, description }`。
- **`keyLabs`**：控制省部级重点实验室列表（`zh` 与 `en` 两个字符串数组）。

> ✅ **改完 `.ts` 数据文件后**，建议依次运行 `npm run format` 和 `npm run check`，确保格式规范与 TypeScript 类型无误。

---

<a id="i18n"></a>

### 2.4 修改页面固定文案、联系方式与提示语

1. **页面静态双语文案（`src/i18n/zh.ts` 与 `src/i18n/en.ts`）**
   - 涵盖顶部联系方式与校训、导航菜单、Hero 巨幕标语、院长致辞、首页办学数据卡片、学院概况、学术/师资/招生/新闻/申请页固定文本、在线申请表单项与页脚地址/版权信息等。
   - **类型强约束**：中英文两个文件共同实现 `src/i18n/types.ts` 中定义的 `UiDictionary` 接口。如果你新增或重命名了某个字段，必须在中英文文件与 `types.ts` 中**同时修改**，否则 `npm run check` 会立刻提示缺失字段。
2. **浏览器端交互提示语（`src/i18n/client.ts`）**
   - 包括全站搜索状态文案（`searchLoading`、`searchCount`、`searchEmpty` 等）、师资筛选统计文案、在线申请表校验错误提示，以及深浅色切换按钮无障碍标签。
3. **Web App 清单元数据（`src/lib/manifest.ts`）**
   - 修改中英文站点添加到桌面/PWA 时显示的名称 `name`、短名称 `shortName` 与简介 `description`（对应生成 `/site.webmanifest` 与 `/en/site.webmanifest`）。

---

<a id="media"></a>

### 2.5 更换图片、横幅与校徽图标

全站采用本地图片编译管线（基于 `astro:assets` 与 `<ResponsivePicture />`），**禁止引用外部图床 URL**。构建时会自动将 `src/assets/images/` 中的原图压缩转换为响应式 **AVIF + WebP**（以及用于社交媒体分享卡片的 1200px OG JPEG）。

#### 1. 现有图片文件清单与用途

| 图片文件名 (`src/assets/images/`) | 对应页面 / 位置            | 建议尺寸与比例         |
| :-------------------------------- | :------------------------- | :--------------------- |
| `hero-campus.jpg`                 | 首页 Hero 巨幕背景 & 默认 OG 图 | 1600×1067（横向约 3:2） |
| `dean-welcome.jpg`                | 首页“院长致辞”右侧配图     | 1200×800（横向 3:2）   |
| `campus-library.jpg`              | “学院概况”页校园风光图     | 1200×800（横向 3:2）   |
| `banner-about.jpg`                | “学院概况”顶部横幅         | 1600×1067（横向 3:2）  |
| `banner-research.jpg`             | “学术研究”顶部横幅         | 1600×1067（横向 3:2）  |
| `banner-faculty.jpg`              | “师资队伍”顶部横幅         | 1600×1067（横向 3:2）  |
| `banner-admissions.jpg`           | “招生就业”顶部横幅         | 1600×1067（横向 3:2）  |
| `banner-news.jpg`                 | “新闻中心”及新闻详情页横幅 | 1600×1067（横向 3:2）  |
| `banner-apply.jpg`                | “在线申请”顶部横幅         | 1600×1067（横向 3:2）  |
| `faculty-*.jpg`                   | 导师列表与个人主页头像     | 600×900（竖向 2:3）    |
| `news-*.jpg`                      | 新闻卡片与新闻正文封面图   | 1200×800（横向 3:2）   |

#### 2. 替换图片的两种方式

- **方式 A：同名替换（最简单，推荐）**  
  直接用新照片（`.jpg` / `.png` / `.webp` 同格式同名，若原名为 `.jpg` 则保持 `.jpg`）覆盖 `src/assets/images/` 下同名文件。无需改任何代码，重新构建后页面会自动生效并重新生成 AVIF/WebP。
- **方式 B：新增图片名**  
  将新图片放入 `src/assets/images/` 后，在对应新闻或导师 Markdown 的 `image: "../../../assets/images/新文件名.jpg"` 中修改引用（如果是替换横幅，则在对应页面组件中更新 `import` 路径），并将不再使用的旧图删除，避免触发 `verify:dist` 的未使用图片报警。

#### 3. 更换校徽与网站图标（Favicon）

- 网站图标位于 `public/` 目录（替换后保持文件名不变即可）：
  - `public/favicon.svg`：现代浏览器矢量校徽图标
  - `public/favicon.ico`：兼容旧浏览器（建议包含 32×32）
  - `public/apple-touch-icon.png`：iOS 主屏及 WebManifest 使用的 PNG 图标（`180×180`）
- 导航栏与页脚 Logo 左侧的方形文字徽标（`格` / `G`）由 `src/i18n/zh.ts`、`src/i18n/en.ts` 中的 `brand.mark` 字段驱动，分别渲染于 `src/components/Header.astro` 与 `src/components/Footer.astro` 的 `.logo-icon` 容器中；如需改为图形校徽，可将这两处替换为本地校徽图片或内联 `<svg>`。

---

<a id="advanced"></a>

## 三、进阶视觉、样式与部署域名配置

<a id="theme"></a>

### 3.1 调整品牌配色与深浅色主题

全站语义化配色变量统一定义在 `src/styles/base.css`：

- **浅色模式变量**位于文件顶部的 `:root { ... }`：
  - `--primary-color`（主品牌深海蓝 `#002a5c`）、`--secondary-color`（亮蓝 `#00509e`）、`--accent-color`（哑光金 `#cba135`）
  - `--btn-primary-bg`、`--btn-primary-hover`、`--control-accent` 等交互控件令牌
- **深色模式变量**位于紧随其后的 `html[data-theme="dark"] { ... }`。
- **同步注意事项**：
  1. 修改配色时请确保文字与按钮背景满足 WCAG AA 对比度标准。
  2. 如果修改了主品牌色或深色顶栏底色（目前浅色 `#002A5C`、深色 `#0F172A`），建议同步更新 `src/layouts/BaseLayout.astro` 中的 `<meta name="theme-color">` 与内联脚本切换色值、`src/lib/manifest.ts` 中的 `theme_color`，以及 `tests/e2e.spec.ts` 中对 `theme-color` / 按钮底色的断言。

<a id="styles"></a>

### 3.2 修改打印样式与 CSS 断点规范

- 打印 / 导出 PDF 样式集中在 `src/styles/print.css`（隐藏顶栏、侧边栏、搜索框与页脚，强制白底黑字并保留表格与正文可读性）。
- 各页面独立样式位于 `src/styles/pages/`。
- **断点合并规范**：`scripts/verify-dist.mjs` 会校验 `src/styles/` 下每个 `.css` 文件——每个文件中 `@media (max-width: 768px)` 和 `@media (max-width: 1024px)` **各自最多只能出现 1 次**。新增响应式规则时，请将规则写进该文件已有的对应 `@media` 块内，不要另起第二个相同断点。

<a id="domain"></a>

### 3.3 更换正式域名与部署子路径

站点正式域名与部署路径（如根路径 `/` 或子路径 `/astro-university-portal`）已收口至统一配置模块：

- **默认兜底配置**：`scripts/site-config.mjs`（默认 `https://www.gewutech.edu.cn`，路径 `/`）。它同时驱动 `astro.config.mjs`、`robots.txt.ts`、`rss.ts`、`BaseLayout.astro` 的 canonical/hreflang/JSON-LD 以及 `verify-dist.mjs` 校验。
- **GitHub Pages 自动构建优先级**（定义于 `.github/workflows/deploy-pages.yml`）：
  1. 手动触发工作流时填写的 `site_url` / `base_path`
  2. GitHub 仓库变量 `Settings -> Secrets and variables -> Actions -> Variables` 中设置的 `SITE_URL` / `BASE_PATH`
  3. GitHub Pages 自动识别的仓库地址与路径（例如 `https://<username>.github.io` 与 `/<repo-name>`）
  4. `scripts/site-config.mjs` 默认值
- **本地验证指定域名 / 子路径构建**：

  PowerShell：
  ```powershell
  $env:SITE_URL = "https://www.example.edu.cn"
  $env:BASE_PATH = "/"
  npm run verify
  ```

  Bash / macOS / Linux：
  ```bash
  SITE_URL="https://www.example.edu.cn" BASE_PATH="/" npm run verify
  ```

---

<a id="release"></a>

## 四、本地预览、质量校验与发布上线流程

<a id="release-git"></a>

### 4.1 方式一：本地开发与 Git 推送发布（推荐）

每次准备更新上线，建议按以下 6 步操作：

1. **拉取最新代码**
   ```bash
   git pull origin main
   ```
2. **修改内容并启动开发预览**
   ```bash
   npm run dev
   ```
   浏览器打开终端提示的本地地址（默认 `http://localhost:4321`）实时查看排版、图片与多语言切换效果。
   > ⚠️ **注意**：全站搜索（Pagefind）索引仅在 `npm run build` 时生成，`npm run dev` 开发模式下点击搜索会提示“搜索索引尚未生成”，属于正常现象；如需测试搜索请执行第 4 步。
3. **格式化代码（仅当改动过 `.ts` / `.css` / `.astro` / `.mjs` 时）**
   ```bash
   npm run format
   ```
4. **执行完整静态构建与质检（必须通过）**
   ```bash
   npm run verify
   ```
   该命令会依次执行：
   - `npm run lint`（Biome 代码格式与静态检查）
   - `npm run check`（Astro 与 TypeScript 类型校验 + Content Collections Schema 校验）
   - `npm run build`（生成 `dist/` 纯静态文件 + Pagefind 双语搜索索引）
   - `npm run verify:dist`（全量校验 HTML 标题层级、SEO/JSON-LD、WebManifest、RSS、Sitemap、响应式 AVIF、0 断链/坏锚点、0 未引用图片、CSS 断点规范）

   看到终端输出 `[verify:dist] PASS — ...` 即表示构建产物完全健康。
5. **（可选）本地预览最终产物并运行 E2E 测试**
   ```bash
   # 预览真实构建产物（可完整测试 Pagefind 全站搜索、RSS 与 404）
   npm run preview

   # 运行 Playwright 端到端冒烟测试（首次需执行 npx playwright install chromium）
   npm run test:e2e
   ```
6. **提交并推送到 GitHub**
   ```bash
   git status
   git add .
   git commit -m "docs: 更新新闻/师资内容"
   git push origin main
   ```
   推送至 `main` 分支后：
   - `.github/workflows/ci.yml` 会自动跑通 Lint、类型检查、Playwright E2E 测试以及默认路径与子路径（`BASE_PATH=/astro-university-portal`）两套 `npm run verify`。
   - `.github/workflows/deploy-pages.yml` 会自动执行构建校验并重新部署 GitHub Pages。可在仓库页面顶部的 **Actions** 选项卡查看运行状态，待绿色对勾出现即已发布生效。

<a id="release-web"></a>

### 4.2 方式二：GitHub 网页端在线更新（免装本地环境）

如果只增删或修改 Markdown 新闻与导师内容，可以直接在浏览器中完成：

1. 在 GitHub 仓库打开目标目录（如 `src/content/news/zh/` 或 `src/content/faculty/zh/`）。
2. 点击右上角 **Add file -> Create new file**（新建文章/导师）或点击已有文件右上角铅笔图标 **Edit this file**。
3. 如果需要顺带上传配图，先进入 `src/assets/images/`，点击 **Add file -> Upload files** 上传图片后再在 Markdown Frontmatter 中引用。
4. 点击 **Commit changes...**：
   - **稳妥做法**：选择 **Create a new branch for this commit and start a pull request**，提交 PR 后等待 `CI` 自动校验通过（绿色对勾）再点击 **Merge pull request** 合并入 `main`，合并后 Pages 会自动部署。
   - **快捷做法**：确认 Frontmatter 和标题层级无误后，也可直接 Commit 到 `main` 触发自动构建发布；如果 Actions 报红失败，线上旧版本**不会被损坏版本覆盖**，按报错修复即可。

<a id="release-manual"></a>

### 4.3 手动触发部署与自托管服务器部署

- **GitHub Actions 手动部署**：进入仓库 **Actions -> Deploy to GitHub Pages -> Run workflow**，可按需填入自定义的 `site_url` 与 `base_path` 立即重新构建并部署。
- **自有服务器 / Nginx / CDN 部署**：在本地或 CI 中运行 `npm run verify`（配合所需 `SITE_URL` / `BASE_PATH`），将生成的 `dist/` 目录全量上传至 Nginx、Caddy、Cloudflare Pages、Netlify 或对象存储静态托管空间即可。若使用根目录部署且需启用双语 404 友好提示页，请将服务器 404 错误页映射至 `/404.html`（英文 `/en/` 下无匹配路由可按需回退至 `/en/404/index.html`）。

---

<a id="troubleshooting"></a>

## 五、上线前检查清单 & 常见问题排查

### 5.1 上线前 30 秒核对清单

- [ ] 新增新闻或导师的中英文 `.md` 文件名一致（或已确认单语时无需翻译）。
- [ ] Frontmatter 中的 `locale` 与所在目录（`zh` / `en`）匹配，`publishedAt` 格式为 `YYYY-MM-DD`。
- [ ] 所有图片均保存在 `src/assets/images/`，无外部链接，也未遗留不再被引用的旧图片。
- [ ] Markdown 正文从 `##` 开始，没有 `# 一级标题`，没有跳级标题（如 `##` 直接接 `####`）。
- [ ] 本地执行 `npm run verify` 输出 `[verify:dist] PASS`。

### 5.2 常见报错与解决对策

| 报错现象 / 提示信息                                          | 原因分析                                                       | 解决办法                                                                 |
| :----------------------------------------------------------- | :------------------------------------------------------------- | :----------------------------------------------------------------------- |
| `heading level skip: <h2> -> <h4>` 或 `expected strictly 1 <h1>` | Markdown 正文中写了 `# 一级标题`，或者从 `##` 直接跳到了 `####` | 删去正文中的 `# 一级标题`，把章节标题逐级整理为 `##` → `###` → `####`   |
| `Invalid input` / `Invalid email` / YAML 解析失败            | Frontmatter 必填字段缺失、日期/邮箱格式错误，或标题含冒号 `:` 未加引号 | 对照第二章字段表检查必填项，并用双引号 `"..."` 包裹含冒号或括号的文本    |
| `has broken internal link` 或 `has broken anchor target`     | 页面或正文里的站内链接路径写错、漏掉末尾斜杠 `/`，或 `#锚点` 不存在 | 检查链接路径是否与路由一致；确认目标页面确实存在对应 `id`                |
| `Found unreferenced raster image in dist/_astro/`            | `src/assets/images/` 或某页面导入了图片，但实际上并未被任何页面渲染 | 删除不再使用的图片文件，或检查 Frontmatter 中 `image` 路径是否正确       |
| `references banned third-party host`                         | 文案或页面中出现了禁用外链域名（如 Unsplash / Google Fonts / cdnjs） | 将所需图片下载保存到 `src/assets/images/` 并改为本地相对路径引用         |
| `has duplicate media breakpoints (768px=2, ...)`              | 同一个 `.css` 文件里出现了多个 `@media (max-width: 768px)` 或 `1024px` | 把同一断点下的样式合并到该文件原有的一个 `@media` 块内                   |
| 搜索弹窗提示 `搜索索引尚未生成`                              | 在 `npm run dev` 开发模式下使用搜索功能                        | 属于预期行为；先运行 `npm run build` 再运行 `npm run preview` 即可正常检索 |
| `npm run test:e2e` 在改完学校文案/导师/配色后失败            | `tests/e2e.spec.ts` 中包含若干针对默认示例数据的冒烟断言       | 按实际内容同步更新 `tests/e2e.spec.ts` 中的对应关键词（见下方提示）      |
| `npm install` 或 `npm run build` 报 Node 版本不支持          | 本地 Node.js 版本低于 `22.23.4`                                | 将本地 Node.js 升级至 `22.23.4`（推荐 Node 24 LTS）或以上版本           |

> 💡 **关于 `tests/e2e.spec.ts` 的联动维护**：  
> 当你把演示站点彻底改版为实际学校品牌、替换默认示例导师或调整品牌颜色时，请同步检查并更新 `tests/e2e.spec.ts` 中的这几处示例断言：
> - 首页中文/英文 `h1` 标题片段（`'科技引领未来'` / `'Leading with Technology'`）
> - 全站搜索关键词（`'格物'`）与隐藏确认文案排除校验（`'申请提交成功'`）
> - 师资筛选关键词与预期姓名（`'固态锂电池'` / `'李雅琴'`）
> - 深色模式/打印/申请回执按钮的预期颜色值（`#002A5C`、`#0F172A`、`rgb(43, 108, 176)`、`rgb(203, 161, 53)`）
