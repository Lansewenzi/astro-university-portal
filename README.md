# 🎓 博雅科技学院官方网站 (Boya Institute of Technology)

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white)](https://developer.mozilla.org/zh-CN/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white)](https://developer.mozilla.org/zh-CN/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat-square&logo=javascript&logoColor=black)](https://developer.mozilla.org/zh-CN/docs/Web/JavaScript)
[![Responsive Design](https://img.shields.io/badge/Design-Responsive-success?style=flat-square)](#响应式设计)
[![License](https://img.shields.io/badge/License-MIT-blue?style=flat-square)](#开源协议)

> **博学慎思，雅正创新** —— 专为高校、科研院所量身定制的现代化、响应式门户网站前端模版。

---

## 📖 项目简介

**博雅科技学院（Boya Institute of Technology，BIT）官方网站**是一个采用纯原生技术（HTML5 + CSS3 + Vanilla JavaScript）打造的高校门户网站。

项目遵循当代高校与科研机构的视觉审美标准，融合深海蓝（科技与权威）与哑光金（人文与学术），具备高度组件化、轻量级、无打包依赖、自适应移动端等特点，非常适合作为大学、二级学院、科研团队或教育机构的官方门户及展示页面。

---

## ✨ 核心特性

- 🏛️ **庄重典雅的高校视觉规范**：
  - 精选深海蓝 (`#002A5C`)、明亮蓝 (`#00509E`) 与哑光金 (`#CBA135`) 经典学术配色。
  - 衬线体标题（宋体/Serif）彰显学术厚重感，无衬线正文提供舒适现代的阅读体验。
- 🧩 **原生组件化架构（Header / Footer 复用）**：
  - 借助 `components.js` 实现全局统一的页头与页脚动态注入，彻底免除多页面重复维护代码的痛苦。
  - 支持根据当前访问 URL 路径（`data-page`）自动匹配并激活对应的高亮导航栏菜单项。
- 📱 **全平台自适应响应式布局**：
  - 基于 Flexbox 与 CSS Grid 弹性网格布局，自适应 PC 端、平板、移动设备。
  - 移动端配备汉堡折叠导航菜单及防滚动遮罩体验。
- ⚡ **轻量且极速（零依赖构建）**：
  - 无需 Node.js、Webpack、Vite 等复杂构建流程，开箱即用，双击 HTML 即可在浏览器中预览。
- 📝 **完整实用的高校功能矩阵**：
  - 覆盖首页、学院概况、学术研究、师资队伍、招生就业、在线申请、新闻中心共 7 个完整页面。
  - `apply.html` 附带纯前端模拟提交交互（加载中状态、异步反馈、申请编号回执展示）。
- 🎨 **细腻的动效与视觉细节**：
  - 基于 `IntersectionObserver` 的滚动出现动画 (`.animate-on-scroll`)。
  - 深度定制的卡片悬浮浮动、图片缩放、平滑滚动及排版阴影。

---

## 📂 项目结构

```text
school_html/
├── index.html          # 门户首页（Banner轮播视觉、院长致辞、办学数据、科研动态）
├── about.html          # 学院概况（历史沿革、学科特色、师资概况、侧边导航）
├── research.html       # 学术研究（重点科研领域、省部级重点实验室、科研数据）
├── faculty.html        # 师资队伍（杰出教授/院士风采名片、教师检索与分类）
├── admissions.html     # 招生就业（招生计划表格、就业质量统计、咨询指南）
├── apply.html          # 在线入学申请（含交互式报名表单、字段校验、提交成功回执）
├── news.html           # 新闻中心（时间轴图文新闻流、分页条、新闻分类导航）
├── components.js       # 公共组件库（Header/Footer HTML 模版注入、导航高亮、移动端抽屉菜单）
├── script.js           # 全局业务脚本（IntersectionObserver 视口滚动进场动画）
├── style.css           # 全局核心样式表（CSS 变量、重置样式、网格布局、响应式断点）
└── README.md           # 项目说明文档
```

---

## 🖥️ 页面一览与功能说明

| 页面名称 | 文件名 | 核心模块 / 内容 |
| :--- | :--- | :--- |
| **首页** | [`index.html`](index.html) | 顶部快捷通栏、全屏 Hero 巨幕、院长致辞、核心成就统计（15个重点学科、1:8师生比等）、最新科研与学术动态、页脚 |
| **学院概况** | [`about.html`](about.html) | 双栏布局、历史沿革与发展愿景、特色学科、师资力量概况、校园图景、侧边子导航与联系方式 |
| **学术研究** | [`research.html`](research.html) | 科研经费与重大专项概况、重点研究领域（人工智能/新材料/机器人）、省部级重点实验室清单 |
| **师资队伍** | [`faculty.html`](faculty.html) | 知名学者/院士卡片式展示（含头像、职称、研究方向与简历链接）、教师姓名/方向即时搜索栏、师资分类 |
| **招生就业** | [`admissions.html`](admissions.html) | 重点专业年度招生计划明细表、毕业生就业去向统计、深造质量、招生热线与简章下载引导 |
| **在线申请** | [`apply.html`](apply.html) | 申请须知提醒框、个人基本资料输入、申请层次与专业意向选择、个人陈述、防抖提交交互与成功回执 |
| **新闻中心** | [`news.html`](news.html) | 日期徽章列表布局、新闻分类标签、摘要导读、分页选择器（Pagination）、分类侧边栏 |

---

## 🚀 快速开始

本项目为纯静态前端项目，无需配置任何构建环境。

### 方法一：直接双击运行

1. 下载或克隆本项目仓库至本地。
2. 使用任意现代浏览器（Chrome、Edge、Safari、Firefox 等）直接双击打开 [`index.html`](index.html) 即可预览。

### 方法二：使用本地静态服务器（推荐）

为了确保页面间路由跳转与静态资源加载顺畅，建议通过本地 HTTP 服务运行：

#### 1. 使用 VS Code Live Server 插件
在 VS Code 中安装 **Live Server** 插件，右键点击 [`index.html`](index.html)，选择 **Open with Live Server**。

#### 2. 使用 Python 自带服务器
在项目根目录下打开终端/命令行执行：
```bash
# Python 3
python -m http.server 8080
```
随后在浏览器中访问：`http://localhost:8080`

#### 3. 使用 Node.js 静态服务
```bash
# 无需全局安装，直接通过 npx 启动
npx serve .
```

---

## 🛠️ 二次开发与定制指南

### 1. 修改全局导航与页脚信息
由于导航栏和页脚均由 [`components.js`](components.js) 统一维护，无需逐页查找修改：
- **修改校徽/学校名称**：在 `components.js` 的 `headerContent` 中修改 `.logo` 区域。
- **添加/调整导航项**：在 `components.js` 的 `headerContent` 中的 `<nav class="nav-menu">` 添加 `<li><a href="new.html" data-page="new.html">新页面</a></li>`。
- **修改页脚版权/联系信息**：在 `components.js` 的 `footerContent` 中修改地址、电话、备案号等。

### 2. 更改主题配色
所有全局设计变量均收拢在 [`style.css`](style.css) 顶部的 `:root` 选择器中，根据你的机构 VI 进行替换即可：
```css
:root {
    --primary-color: #002A5C;   /* 主色调：深海蓝 */
    --secondary-color: #00509E; /* 辅助色：明亮蓝 */
    --accent-color: #CBA135;    /* 强调色：哑光金 */
    --text-color-dark: #222222; /* 正文标题深色 */
    --text-color-light: #555555;/* 正文说明文字色 */
    --light-bg: #F8F9FA;        /* 浅灰背景色 */
    --container-width: 1200px;  /* 内容容器最大宽度 */
}
```

### 3. 新建一个页面
1. 复制一份 `about.html` 并重命名为你所需的文件名（例如 `contact.html`）。
2. 保留页头占位符 `<div id="header-placeholder"></div>` 与页脚占位符 `<div id="footer-placeholder"></div>`。
3. 替换页面主体 `<section class="section">` 内的具体内容。
4. 确保在页面底部引入了核心脚本：
   ```html
   <script src="components.js"></script>
   <script src="script.js"></script>
   ```
5. 在 `components.js` 的导航条中添加对应 `data-page="contact.html"` 属性，脚本将自动处理选中高亮。

---

## 🌐 外部依赖与第三方资源

- **图标库**：[Font Awesome 6.0.0 CDN](https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css)（用于各类状态图标、操作按钮、社交媒体图标）
- **占位图片**：[Unsplash](https://unsplash.com)（学术、校园与会议场景高清免版权图片）

---

## 📄 开源协议

本项目基于 [MIT License](LICENSE) 开源，欢迎自由学习、定制或用于教育学术相关项目。
