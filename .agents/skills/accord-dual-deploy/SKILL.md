---
name: accord-dual-deploy
description: >-
  Production build and dual-target deployment runbook for 顺意 · Accord:
  commits locally, syncs dist/ to Tencent Cloud Nginx (81.68.249.211/accord/),
  and publishes main source + gh-pages dist/ to GitHub Wayne529/accord via gh Git Data API.
  ONLY invoke when the user explicitly requests deployment.
---

# Accord 双端发布手册（GitHub Pages + 腾讯云）

> **前置门禁**：仅在用户明确下达部署/发布指令时执行。

## 固定发布目标
- **GitHub 公开仓库**：`Wayne529/accord`（`main` = 源码，`gh-pages` = `dist/` + `.nojekyll`）
- **GitHub Pages（HTTPS / PWA）**：`https://wayne529.github.io/accord/`
- **腾讯云服务器（国内直连）**：`http://81.68.249.211/accord/`
  - SSH：`ssh -i ~/.ssh/id_rsa_deploy -o BatchMode=yes root@81.68.249.211`
  - Web 根目录：`/var/www/accord/`（Nginx 配置 `/etc/nginx/conf.d/tcgame.conf`）

## 发布步骤

### 1. 构建并提交本地 Git
```bash
npm run build
git add -A
git commit -m "<type>(<scope>): <message>"
```
> 若构建提示 Workbox 单文件超过 2 MiB 限制，确认 `vite.config.ts` 中 `workbox.maximumFileSizeToCacheInBytes` 为 `5 * 1024 * 1024`。

### 2. 同步至腾讯云服务器并校验
```bash
rsync -avz --delete --exclude='.git' --exclude='.DS_Store' \
  -e "ssh -i ~/.ssh/id_rsa_deploy -o BatchMode=yes" \
  dist/ root@81.68.249.211:/var/www/accord/
ssh -i ~/.ssh/id_rsa_deploy -o BatchMode=yes root@81.68.249.211 \
  "chmod -R a+rX /var/www/accord && curl -sI http://127.0.0.1/accord/ | head -n 5"
```
确认输出包含 `HTTP/1.1 200 OK`。

### 3. 推送 GitHub `main` 与 `gh-pages`
本机优先使用 GitHub 插件启动器 `/Users/liuwei/.gemini/config/plugins/github/skills/github/scripts/gh` 调用 **Git Data API**（避免 macOS Keychain 旧 Token 导致 `git push` 挂起）：
1. **`main` 增量推送**：基于 `git diff --name-status HEAD~1 HEAD` 并发上传变更文件 Blob → `POST repos/Wayne529/accord/git/trees`（携带 `base_tree`）→ `POST .../git/commits` → `PATCH .../git/refs/heads/main`。
2. **`gh-pages` 全量替换**：上传 `dist/` 全部文件 + 空 `.nojekyll` Blob → 创建全新 `tree`（不带 `base_tree`，自动清除旧哈希资源）→ `POST .../git/commits` → `PATCH .../git/refs/heads/gh-pages`（`force: true`）。

### 4. 回报线上地址
向用户汇报以下 3 个链接及最新 Commit 哈希：
- GitHub Pages：`https://wayne529.github.io/accord/`
- 腾讯云服务器：`http://81.68.249.211/accord/`
- GitHub 源码仓库：`https://github.com/Wayne529/accord`
