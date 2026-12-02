# 🖥️ 格物科技学院官网 · 自有服务器部署操作手册

> **适用项目**：`astro-university-portal`（Astro 7 纯静态双语门户）  
> **关联文档**：[← 返回项目总览（README.md）](../README.md) ｜ [📘 网站内容更新与维护操作手册](CONTENT_MAINTENANCE.md)

本项目采用 **Astro 7 纯静态生成架构（`output: 'static'`）**，所有页面、样式、AVIF/WebP 响应式图片、双语 RSS、Sitemap 与 Pagefind 全站搜索索引都在构建期打包到 `dist/` 目录中。

> ✅ **核心部署原则**：**生产服务器不需要安装 Node.js、PM2 或数据库**。只需一台支持静态托管的 Web 服务器（Nginx、Caddy、Docker 容器、宝塔/1Panel 等）托管 `dist/` 目录即可扛住高并发访问，同时彻底隔离后端风险。

---

## 目录

- [一、部署前准备与域名规划](#prep)
- [二、构建生产静态产物（`dist/`）](#build)
- [三、方案一：Nginx 生产级部署（推荐）](#nginx)
- [四、方案二：Caddy 极简部署（自动 HTTPS）](#caddy)
- [五、方案三：Docker / Docker Compose 容器化部署](#docker)
- [六、方案四：宝塔面板 / 1Panel 可视化部署](#panel)
- [七、零停机原子发布、一键回滚与 CI 自动同步](#zero-downtime)
- [八、上线验收清单 & 常见问题排查](#checklist)

---

<a id="prep"></a>

## 一、部署前准备与域名规划

### 1.1 服务器与网络要求

- **服务器配置**：任意主流 Linux 服务器（Ubuntu 22.04+ / Debian 12+ / Rocky Linux 9+ / Alibaba Cloud Linux 等），纯静态托管 1 核 1 GB 即可稳定运行。
- **端口放行**：防火墙与云安全组需放行入站 `80/tcp`（HTTP 重定向与证书校验）与 `443/tcp`（HTTPS）。
- **域名解析**：提前将目标域名（例如 `www.gewutech.edu.cn`）的 `A` / `AAAA` 记录解析至服务器公网 IP。

### 1.2 构建期域名与子路径绑定（关键）

站点正式域名与挂载路径由 `scripts/site-config.mjs` 统一解析（默认 `https://www.gewutech.edu.cn`、根路径 `/`），并在**构建期**写入以下核心产物：

- 全站资源引用路径（`/_astro/*`、`favicon.*`、`apple-touch-icon.png`）与 Pagefind 搜索 `baseUrl`
- `<link rel="canonical">`、`hreflang`（`zh-CN` / `en` / `x-default`）、Open Graph / Twitter Card 图片完整 URL
- `@graph` JSON-LD 结构化数据（`CollegeOrUniversity` / `WebSite` / `BreadcrumbList`）
- `robots.txt` 中的 `Sitemap` 指令、`sitemap-index.xml`、双语 `rss.xml` 与双语 `site.webmanifest`

因此，**上传到自有服务器的 `dist/` 必须使用目标生产环境的 `SITE_URL` 和 `BASE_PATH` 重新构建**：

| 部署场景             | `SITE_URL` 示例              | `BASE_PATH` 示例 | 说明                                   |
| :------------------- | :--------------------------- | :--------------- | :------------------------------------- |
| **独立域名根路径**   | `https://www.example.edu.cn` | `/`              | 最常见生产部署，如 `https://www.example.edu.cn/` |
| **二级子路径部署**   | `https://www.example.edu.cn` | `/portal`        | 如挂在 `https://www.example.edu.cn/portal/` |

---

<a id="build"></a>

## 二、构建生产静态产物（`dist/`）

推荐优先在**本地电脑**或 **CI 流水线**完成构建校验，仅把最终 `dist/` 目录上传到线上服务器（服务器保持轻量干净）；也可直接在服务器上安装 Node.js 构建。

### 方式 A：本地 / 打包机构建后上传（推荐）

**环境要求**：Node.js `>= 22.23.4`（推荐 Node 24 LTS）、npm `>= 9.6.5`。

1. **安装依赖并执行完整构建与质检**：

   Linux / macOS（Bash）：
   ```bash
   npm ci
   SITE_URL="https://www.example.edu.cn" BASE_PATH="/" npm run verify
   ```

   Windows（PowerShell）：
   ```powershell
   npm ci
   $env:SITE_URL = "https://www.example.edu.cn"
   $env:BASE_PATH = "/"
   npm run verify
   ```

   确认终端输出以下通过标识（切勿跳过校验）：
   ```text
   [verify:dist] PASS — ... 0 broken links/anchors, 0 unused images.
   ```

2. **将 `dist/` 传输至服务器**（示例使用 `rsync` 或压缩上传）：

   ```bash
   # 方式 1：rsync 增量同步（推荐）
   rsync -avz --delete dist/ deploy@your-server-ip:/var/www/university-portal/

   # 方式 2：Windows / 无 rsync 环境打压缩包上传
   tar -czf dist.tar.gz -C dist .
   scp dist.tar.gz deploy@your-server-ip:/tmp/
   ```

   在服务器解压到站点目录：
   ```bash
   sudo mkdir -p /var/www/university-portal
   sudo tar -xzf /tmp/dist.tar.gz -C /var/www/university-portal
   rm -f /tmp/dist.tar.gz
   ```

### 方式 B：直接在 Linux 服务器拉取源码构建

```bash
# 1. 安装 Node.js 24 LTS（Ubuntu/Debian 示例，如已安装可跳过）
curl -fsSL https://deb.nodesource.com/setup_24.x | sudo -E bash -
sudo apt-get install -y nodejs git

# 2. 拉取仓库并构建
git clone https://github.com/Lansewenzi/astro-university-portal.git /opt/astro-university-portal
cd /opt/astro-university-portal
npm ci
SITE_URL="https://www.example.edu.cn" BASE_PATH="/" npm run verify

# 3. 复制产物到 Web 根目录
sudo mkdir -p /var/www/university-portal
sudo rsync -a --delete dist/ /var/www/university-portal/
```

---

<a id="nginx"></a>

## 三、方案一：Nginx 生产级部署（推荐）

### 3.1 安装 Nginx 与 HTTPS 证书工具（Ubuntu/Debian 示例）

```bash
sudo apt-get update
sudo apt-get install -y nginx certbot python3-certbot-nginx
```

### 3.2 申请 Let's Encrypt 免费 HTTPS 证书

```bash
sudo certbot certonly --nginx -d www.example.edu.cn
# 测试自动续期是否正常
sudo certbot renew --dry-run
```

### 3.3 根目录部署完整 Nginx 站点配置（`/etc/nginx/sites-available/university-portal.conf`）

本配置已针对当前项目完成专项优化：
- 强制 **HTTP → HTTPS 301 重定向** + HTTP/2
- 显式声明 **`image/avif`**、**`image/webp`**、**`application/wasm`**（Pagefind 搜索必需）与 **`application/manifest+json`** MIME 类型（避免老版本 Nginx 缺失导致搜索或 WebManifest 失效）
- 配置**原生双语 404 路由**（中文返回 `/404.html`、英文 `/en/*` 返回 `/en/404/index.html`，且返回真实 HTTP `404` 状态码，绝不用 `index.html` 假 200 兜底）
- 分级缓存：`/_astro/` 带内容哈希永久缓存 1 年，`pagefind/` 短缓存，HTML/XML/Manifest 禁止强缓存以便发版即时生效

```nginx
# /etc/nginx/sites-available/university-portal.conf

server {
    listen 80;
    listen [::]:80;
    server_name www.example.edu.cn;

    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name www.example.edu.cn;

    # 1. TLS 证书（请替换为你的实际证书路径）
    ssl_certificate     /etc/letsencrypt/live/www.example.edu.cn/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/www.example.edu.cn/privkey.pem;
    ssl_protocols       TLSv1.2 TLSv1.3;
    ssl_session_cache   shared:SSL:10m;
    ssl_session_timeout 1d;

    # 2. 静态产物根目录（指向 dist/ 的全部内容）
    root /var/www/university-portal;
    index index.html;
    charset utf-8;

    # 3. 补充现代静态资源 MIME 类型（确保 AVIF 图片、Pagefind WASM 与 Manifest 正常）
    include /etc/nginx/mime.types;
    types {
        image/avif                  avif;
        image/webp                  webp;
        application/wasm            wasm;
        application/manifest+json   webmanifest;
        application/rss+xml         rss xml;
    }

    # 4. Gzip 压缩（WASM / HTML / CSS / JS / RSS / SVG）
    gzip on;
    gzip_vary on;
    gzip_proxied any;
    gzip_comp_level 6;
    gzip_min_length 512;
    gzip_types
        text/plain
        text/css
        text/xml
        application/javascript
        application/json
        application/manifest+json
        application/rss+xml
        application/xml
        application/wasm
        image/svg+xml;

    # 5. 基础安全响应头
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;
    add_header Permissions-Policy "camera=(), microphone=(), geolocation=()" always;

    # 6. 原生双语 404 页面（保留真实 HTTP 404 状态码）
    error_page 404 /404.html;

    location = /404.html {
        internal;
        add_header Cache-Control "no-cache" always;
    }

    location ^~ /en/ {
        try_files $uri $uri/ =404;
        error_page 404 /en/404/index.html;
    }

    location = /en/404/index.html {
        internal;
        add_header Cache-Control "no-cache" always;
    }

    # 7. 带 Hash 的静态资源（JS / CSS / AVIF / WebP / JPEG）长期不可变缓存
    location ^~ /_astro/ {
        expires 1y;
        add_header Cache-Control "public, max-age=31536000, immutable" always;
        access_log off;
    }

    # 8. Pagefind 全站检索分片与 WASM（短缓存并校验更新）
    location ^~ /pagefind/ {
        expires 1h;
        add_header Cache-Control "public, max-age=3600, must-revalidate" always;
    }

    # 9. HTML 页面与 Sitemap / RSS / Manifest / Favicon：每次协商校验，确保新内容即时上线
    location ~* \.(?:html|xml|txt|webmanifest)$ {
        add_header Cache-Control "no-cache" always;
    }

    location / {
        try_files $uri $uri/ =404;
    }
}
```

> 💡 **关于 CSP 安全头**：如需额外配置 `Content-Security-Policy`，请注意 [BaseLayout.astro](../src/layouts/BaseLayout.astro) 中包含防闪烁主题初始化内联 `<script>` 与 `application/ld+json` 结构化数据；请勿直接配置无放行的严格 `script-src 'self'`，否则深色模式首屏预设、滚动进场与英文 404 回退脚本会被浏览器拦截。

### 3.4 启用配置并重启 Nginx

```bash
sudo ln -s /etc/nginx/sites-available/university-portal.conf /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 3.5 子路径部署（例如 `BASE_PATH="/portal"`）补充片段

如果网站不是部署在根域名下，而是挂载在 `https://www.example.edu.cn/portal/`（构建时已传入 `BASE_PATH="/portal"`），在已有 `server { ... }` 块中改为使用 `alias`（**注意目录末尾与 `location` 路径的斜杠对齐**）：

```nginx
location = /portal {
    return 301 /portal/;
}

location ^~ /portal/_astro/ {
    alias /var/www/university-portal/_astro/;
    expires 1y;
    add_header Cache-Control "public, max-age=31536000, immutable" always;
    access_log off;
}

location ^~ /portal/en/ {
    alias /var/www/university-portal/en/;
    try_files $uri $uri/ =404;
    error_page 404 /portal/en/404/index.html;
}

location ^~ /portal/ {
    alias /var/www/university-portal/;
    index index.html;
    try_files $uri $uri/ =404;
    error_page 404 /portal/404.html;
}
```

---

<a id="caddy"></a>

## 四、方案二：Caddy 极简部署（自动 HTTPS）

如果不希望手动维护 Certbot 证书与繁琐 Nginx 配置，推荐使用 **Caddy v2**——它会自动申请并续期 Let's Encrypt HTTPS 证书，且原生支持 HTTP/2、HTTP/3 与 Zstd/Gzip 压缩。

`/etc/caddy/Caddyfile` 示例：

```caddyfile
www.example.edu.cn {
    root * /var/www/university-portal
    encode zstd gzip

    header {
        X-Content-Type-Options "nosniff"
        X-Frame-Options "SAMEORIGIN"
        Referrer-Policy "strict-origin-when-cross-origin"
        Permissions-Policy "camera=(), microphone=(), geolocation=()"
    }

    @immutable path /_astro/*
    header @immutable Cache-Control "public, max-age=31536000, immutable"

    @pagefind path /pagefind/*
    header @pagefind Cache-Control "public, max-age=3600, must-revalidate"

    @revalidated path *.html *.xml *.txt *.webmanifest / /en/
    header @revalidated Cache-Control "no-cache"

    file_server

    handle_errors {
        @404 expression `{err.status_code} == 404`
        handle @404 {
            @en path /en /en/*
            rewrite @en /en/404/index.html
            rewrite * /404.html
            file_server
        }
    }
}
```

校验并启动：

```bash
sudo caddy validate --config /etc/caddy/Caddyfile
sudo systemctl reload caddy
```

---

<a id="docker"></a>

## 五、方案三：Docker / Docker Compose 容器化部署

适合统一容器编排或内网 K8s / Portainer 交付。采用 **多阶段构建（Multi-stage Build）**，最终镜像只包含 Nginx 与静态 `dist/`（体积约 50–60 MB，无 Node.js 运行时与源码残留）。

### 5.1 多阶段 `Dockerfile`（示例放置于部署目录或单独运维仓库）

```dockerfile
# Stage 1: 构建并运行完整质检
FROM node:24-alpine AS builder
WORKDIR /app

ARG SITE_URL=https://www.example.edu.cn
ARG BASE_PATH=/
ENV SITE_URL=${SITE_URL}
ENV BASE_PATH=${BASE_PATH}

COPY package.json package-lock.json ./
RUN npm ci

COPY . .
RUN npm run verify

# Stage 2: 极简 Nginx 运行时
FROM nginx:1.27-alpine AS runtime
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s \
  CMD wget -qO- http://127.0.0.1/robots.txt >/dev/null || exit 1
```

配套 `deploy/nginx.conf`（由宿主机反向代理或云负载均衡终结 HTTPS，容器内监听 80）：

```nginx
server {
    listen 80;
    server_name _;

    root /usr/share/nginx/html;
    index index.html;
    charset utf-8;

    include /etc/nginx/mime.types;
    types {
        image/avif                  avif;
        image/webp                  webp;
        application/wasm            wasm;
        application/manifest+json   webmanifest;
        application/rss+xml         rss xml;
    }

    gzip on;
    gzip_vary on;
    gzip_comp_level 6;
    gzip_types text/plain text/css text/xml application/javascript application/json application/manifest+json application/rss+xml application/xml application/wasm image/svg+xml;

    error_page 404 /404.html;

    location ^~ /en/ {
        try_files $uri $uri/ =404;
        error_page 404 /en/404/index.html;
    }

    location ^~ /_astro/ {
        add_header Cache-Control "public, max-age=31536000, immutable" always;
        access_log off;
    }

    location ^~ /pagefind/ {
        add_header Cache-Control "public, max-age=3600, must-revalidate" always;
    }

    location ~* \.(?:html|xml|txt|webmanifest)$ {
        add_header Cache-Control "no-cache" always;
    }

    location / {
        try_files $uri $uri/ =404;
    }
}
```

### 5.2 `docker-compose.yml`

```yaml
services:
  portal:
    build:
      context: .
      args:
        SITE_URL: "https://www.example.edu.cn"
        BASE_PATH: "/"
    container_name: astro-university-portal
    restart: unless-stopped
    ports:
      - "127.0.0.1:8080:80"
```

构建并启动：

```bash
docker compose up -d --build
```

*(如直接对外暴露而非前接宿主 Nginx/Traefik，可将端口改为 `80:80` 并配好 TLS。)*

---

<a id="panel"></a>

## 六、方案四：宝塔面板 / 1Panel 可视化部署

如果服务器装有 **宝塔面板** 或 **1Panel**：

1. **创建纯静态网站**：
   - 网站类型选择 **纯静态**（无需 PHP / Node 版本）。
   - 绑定正式域名，网站根目录设为 `/www/wwwroot/www.example.edu.cn`。
2. **申请并开启 SSL**：
   - 在站点设置 -> SSL 中申请 Let's Encrypt 免费证书，并开启“强制 HTTPS”。
3. **上传静态文件**：
   - 本地运行 `SITE_URL="https://www.example.edu.cn" BASE_PATH="/" npm run verify`。
   - 将 `dist/` 目录内的**全部文件和子文件夹**（注意不是嵌套一层 `dist/dist`）上传解压到网站根目录。
4. **补充 MIME、缓存与双语 404**：
   - 打开面板中该站点的 Nginx 配置文件，将第三节配置中的 `types { ... }`、`error_page 404`、`location ^~ /en/`、`location ^~ /_astro/` 与 `location ^~ /pagefind/` 片段粘贴进去保存并重载 Nginx。

---

<a id="zero-downtime"></a>

## 七、零停机原子发布、一键回滚与 CI 自动同步

### 7.1 为什么不要直接往正在访问的目录 `rm -rf && cp`？

每次构建后 `dist/_astro/` 下的文件名哈希都会随改动变化。如果直接覆盖线上目录，同步到一半时，正在访问旧 HTML 的用户请求新资源或新 HTML 请求旧资源会出现瞬时 `404`。**大厂标准做法是使用软链接（`current`）原子切换**：

```text
/var/www/university-portal/
├── releases/
│   ├── 20261202-163000/     # 上一版本
│   └── 20261202-171000/     # 本次新版本 dist/
└── current -> /var/www/university-portal/releases/20261202-171000
```

Nginx 的 `root` 指向 `/var/www/university-portal/current`；每次上线只需把新版本放到新的时间戳目录，最后一条 `ln -sfn` 在微秒级完成切换：

```bash
# 服务器发布脚本示例：deploy-release.sh
set -euo pipefail
APP_DIR="/var/www/university-portal"
REL_DIR="$APP_DIR/releases/$(date +%Y%m%d-%H%M%S)"

mkdir -p "$REL_DIR"
tar -xzf /tmp/dist.tar.gz -C "$REL_DIR"
ln -sfn "$REL_DIR" "$APP_DIR/current"
rm -f /tmp/dist.tar.gz

# 仅保留最近 5 个版本，自动清理更早目录
ls -1dt "$APP_DIR/releases"/* | tail -n +6 | xargs -r rm -rf
```

**1 秒回滚**：如发现内容误发布，只需将软链接指回上一个版本目录：

```bash
ln -sfn /var/www/university-portal/releases/20261202-163000 /var/www/university-portal/current
```

### 7.2 通过 GitHub Actions 自动构建并同步到自有服务器（可选）

如果希望继续“推送 `main` 即自动发布”，但托管目标不是 GitHub Pages 而是自己的服务器，可新增工作流 `.github/workflows/deploy-server.yml`（仓库 **Settings -> Secrets and variables -> Actions** 中预先配置 Secrets：`SERVER_HOST`、`SERVER_USER`、`SERVER_SSH_KEY`、`SERVER_DEPLOY_DIR`）：

```yaml
name: Deploy to Self-Hosted Server

on:
  push:
    branches:
      - main
  workflow_dispatch:

jobs:
  build-and-sync:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          cache: npm

      - run: npm ci

      - name: Build and verify static output
        env:
          SITE_URL: https://www.example.edu.cn
          BASE_PATH: /
        run: npm run verify

      - name: Rsync dist to server
        env:
          SSH_KEY: ${{ secrets.SERVER_SSH_KEY }}
          SERVER_HOST: ${{ secrets.SERVER_HOST }}
          SERVER_USER: ${{ secrets.SERVER_USER }}
          SERVER_DEPLOY_DIR: ${{ secrets.SERVER_DEPLOY_DIR }}
        run: |
          mkdir -p ~/.ssh
          printf '%s\n' "$SSH_KEY" > ~/.ssh/deploy_key
          chmod 600 ~/.ssh/deploy_key
          ssh-keyscan -H "$SERVER_HOST" >> ~/.ssh/known_hosts
          rsync -avz --delete -e "ssh -i ~/.ssh/deploy_key" dist/ "${SERVER_USER}@${SERVER_HOST}:${SERVER_DEPLOY_DIR}/"
```

---

<a id="checklist"></a>

## 八、上线验收清单 & 常见问题排查

### 8.1 上线后 1 分钟命令行验收

将 `www.example.edu.cn` 替换为你的正式域名执行验证：

```bash
# 1. 验证 HTTP 301 重定向到 HTTPS
curl -I http://www.example.edu.cn/

# 2. 验证中英文首页、RSS、WebManifest 与 Sitemap 均为 200 且指向正确正式域名
curl -fsS https://www.example.edu.cn/robots.txt
curl -I https://www.example.edu.cn/rss.xml
curl -I https://www.example.edu.cn/en/site.webmanifest

# 3. 验证 Pagefind WASM MIME 类型（应看到 application/wasm）
curl -I https://www.example.edu.cn/pagefind/wasm.zh.pagefind

# 4. 验证双语 404 状态码与独立内容（两条都必须返回 HTTP/2 404，而不是 200！）
curl -I https://www.example.edu.cn/nonexistent-check
curl -I https://www.example.edu.cn/en/nonexistent-check
```

再打开浏览器人工抽查 **3 项**：
1. 按 `Ctrl+K` / `⌘K` 搜索“格物”和切换到 `/en/` 搜索“Gewu”，确认全站检索出结果且跳转正常；
2. 切换深色模式后刷新页面，确认无白屏闪烁；
3. 按 `Ctrl+P` / `⌘P` 打开打印预览（如“招生就业”页），确认隐藏顶栏与页脚且表格排版整洁。

### 8.2 常见部署问题排查表

| 现象                                     | 常见原因                                                               | 解决对策                                                                 |
| :--------------------------------------- | :--------------------------------------------------------------------- | :----------------------------------------------------------------------- |
| 首页样式全无、图片裂开、控制台报 404     | 构建时未匹配服务器挂载路径（如部署在 `/portal/` 却用了默认根路径 `/` 构建） | 重新执行 `SITE_URL=... BASE_PATH=/portal npm run verify` 后覆盖上传      |
| 点击搜索一直提示加载或控制台报 WASM 错误 | Nginx/Web 服务器未识别 `.wasm` 为 `application/wasm`，或漏传 `dist/pagefind/` | 按 3.3 节在 `types {}` 补充 `application/wasm wasm;`，确认 `pagefind/` 目录完整上传 |
| 乱输 URL 没显示 404 或状态码变成 200     | Nginx 配置成了单页应用惯用的 `try_files $uri $uri/ /index.html;`       | 改为 `try_files $uri $uri/ =404;` 并按 3.3 节配置中英文双 `error_page 404` |
| 发布新文章后老用户仍看到旧页面           | Web 服务器或前置 CDN 对 `.html` 文件设置了长期强缓存                   | HTML/XML/Manifest 强制响应 `Cache-Control: no-cache`，如有 CDN 需刷新目录缓存 |
| 分享链接预览图或 `canonical` 仍是旧域名  | 构建时未传入 `SITE_URL`，使用了 `scripts/site-config.mjs` 的默认域名   | 构建命令传入生产 `SITE_URL="https://你的域名"`，或直接修改 `scripts/site-config.mjs` |
| 英文 404 页面只显示中文文案              | 未配置 `location ^~ /en/` 的独立 `error_page 404 /en/404/index.html`   | 即使未配，根 `/404.html` 的内联脚本也会在 `/en/*` 自动切换为英文；配好 Nginx 独立规则体验更无闪烁 |
