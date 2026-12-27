# 「顺意 · Accord」项目工程 Skills 与发布规范总结

> 本文档梳理本项目在开发、调试、版本管理与双端上线过程中沉淀的核心 **Agent Skills（技能规范）** 与实操经验，方便后续迭代或跨会话协作直接复用。

---

## 1. 核心自定义 Skills 总览

| Skill 名称 | 本地路径 | 核心职责与触发时机 |
| :--- | :--- | :--- |
| **`game-local-dev-workflow`** | `~/.gemini/config/skills/game-local-dev-workflow/SKILL.md` | **本地优先热更新 + 手动发布门禁**：每次改动保持本地 Vite HMR 运行，严禁未经用户指令擅自推送 GitHub 或部署服务器 |
| **`deploy-web-dual`** | `~/.gemini/config/skills/deploy-web-dual/SKILL.md` | **双端标准发布流**：一键同步腾讯云 Nginx（国内直连）与 GitHub 公开仓库 + GitHub Pages（HTTPS PWA） |
| **`github-keychain-push`** | `~/.gemini/config/skills/github-keychain-push/SKILL.md` | **macOS Keychain Git 推送排障**：解决全局 `usehttppath=true` 导致 `git push` 卡住索要账号的问题 |
| **`github`（内置插件）** | `~/.gemini/config/plugins/github/skills/github/SKILL.md` | **官方 `gh` CLI 启动器**：通过已绑定的 `Wayne529` OAuth 账号调用 GitHub REST / Git Data API 完成无感推送与 Pages 管理 |

---

## 2. 开发工作流规范：`game-local-dev-workflow`

适用于本机所有 H5 / Canvas / WebGL / PWA 互动项目：

1. **始终保持本地热更新服务运行**：
   - 使用守护进程运行 `npm run dev -- --port 5173 --host 127.0.0.1`，本地预览地址固定为 `http://127.0.0.1:5173/accord/`；
   - 每次修改代码后执行 `npx tsc -b` 校验零类型错误，Vite HMR 自动秒级热更新，无需重复启停服务。
2. **远程发布硬性门禁（Manual Deploy Gate）**：
   - 完成任何功能开发、样式调整或 Bug 修复后，**只停留在本地预览**，绝不自动 `git push` 或 `rsync` 到生产服务器；
   - 只有收到用户明确指令（如「提交部署」「发布上线」）后，才执行构建、提交与双端部署。

---

## 3. 双端部署规范：`deploy-web-dual`

本项目同时面向 **HTTPS 完整 PWA 体验（GitHub Pages）** 与 **国内极速直连（腾讯云）**，固定目标与标准步骤如下：

### 固定发布目标
- **GitHub 源码仓库**：`https://github.com/Wayne529/accord`（`--public`，`main` 分支存源码）
- **GitHub Pages（HTTPS / PWA）**：`https://wayne529.github.io/accord/`（`gh-pages` 分支存 `dist/` + `.nojekyll`）
- **腾讯云服务器（国内直连）**：`http://81.68.249.211/accord/`
  - SSH：`root@81.68.249.211`（密钥 `~/.ssh/id_rsa_deploy`）
  - Web 目录：`/var/www/accord/`
  - Nginx 配置：`/etc/nginx/conf.d/tcgame.conf`

### 标准发布四步曲

#### 第一步：生产构建与本地提交
```bash
cd /Users/liuwei/.gemini/antigravity/scratch/shunyi
npm run build
git add -A
git commit -m "<type>(<scope>): <summary>"
```
> 注意：`vite.config.ts` 中 `workbox.maximumFileSizeToCacheInBytes` 已设为 `5 * 1024 * 1024`（5 MiB），避免打包体积超过默认 2 MiB 时 Workbox 报错。

#### 第二步：同步至腾讯云服务器
```bash
rsync -avz --delete --exclude='.git' --exclude='.DS_Store' \
  -e "ssh -i ~/.ssh/id_rsa_deploy -o BatchMode=yes" \
  dist/ root@81.68.249.211:/var/www/accord/
ssh -i ~/.ssh/id_rsa_deploy -o BatchMode=yes root@81.68.249.211 \
  "chmod -R a+rX /var/www/accord && curl -sI http://127.0.0.1/accord/ | head -n 5"
```
确认返回 `HTTP/1.1 200 OK`。

#### 第三步：推送源码至 GitHub `main` 与发布 `gh-pages`
由于本机 macOS Keychain 旧 Token 可能导致普通 `git push` 鉴权失败，统一通过 GitHub 插件启动器 `/Users/liuwei/.gemini/config/plugins/github/skills/github/scripts/gh` 调用 **Git Data API**（支持二进制图片/字体、无需交互式密码）：
1. **`main` 分支增量更新**：读取 `git diff --name-status HEAD~1 HEAD`，并发调用 `/git/blobs` 上传变更文件 -> `POST /git/trees`（基于 `base_tree`）-> `POST /git/commits` -> `PATCH /git/refs/heads/main`。
2. **`gh-pages` 分支全量替换**：遍历 `dist/` 全部文件 + 空 `.nojekyll` 文件 -> 并发上传 `/git/blobs` -> 创建全新 `tree`（不传 `base_tree`，自动清理旧哈希产物）-> `POST /git/commits` -> `PATCH /git/refs/heads/gh-pages`（`force: true`）。

#### 第四步：线上校验
调用 `gh api repos/Wayne529/accord/pages` 检查 Pages 状态（`building` -> `built`），并同步汇报三个地址（GitHub Pages、腾讯云、GitHub 源码仓库）。

---

## 4. 项目实践沉淀的关键避坑清单（Lessons Learned）

1. **子路径资源加载**：所有 `public/` 下静态素材（塔罗牌画、MBTI SVG、分院帽、硬币纹理）必须通过 `${import.meta.env.BASE_URL}...` 拼接，切忌写死 `/tarot/...`，否则部署在 `/accord/` 子路径下会 404。
2. **第三方素材抓取**：部分站点（如 `16personalities.com`）对 Python `urllib` 存在 TLS 指纹拦截（403），改用 `curl -fsSL` 下载稳定无阻；静态图片去底在 macOS 14+ 上直接调用原生 Apple Vision `VNGenerateForegroundInstanceMaskRequest` 神经网络抠图，边缘远优于传统泛洪填充。
3. **移动端单屏防溢出**：
   - iOS 桌面独立 PWA 下切忌在 `html, body` 上写 `position: fixed; inset: 0;`，需在 `@media (display-mode: standalone)` 与 `html.ios-standalone` 下采用 `height: 100lvh !important;` 消除底部约 59px 空白带；
   - 交互操作区（掷圣杯、塔罗洗牌/翻牌、木鱼、答案之书）锁定外层 `overflow-hidden`，按钮固定底部永不滚动。
4. **零外部音频与零截图库**：
   - 所有音效用 Web Audio API 物理滤波噪声建模，离线秒播且无电子廉价感；
   - 所有朋友圈分享图用原生 Canvas 2D 绘制，彻底规避 `html2canvas` 的字体错位、毛玻璃失效与跨域污染问题。
5. **规避系统 Emoji 污染**：在天文星盘、三联规格卡及 Canvas 海报中禁止直接渲染 `♈–♓` 等 Unicode 符号（iOS/macOS 会强制渲染为紫底方块 Emoji），统一改用自定义 SVG Path + Canvas `Path2D` 纯矢量绘制。
