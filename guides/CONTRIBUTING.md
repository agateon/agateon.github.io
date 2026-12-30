# 官网与博客维护流程

本仓库（`agateon/agateon.github.io`）是 Agateon 的独立官网与双语工程博客仓库（VitePress 站点，线上地址 `https://agateon.com`）。

> **文档结构**：开发者与编辑规范文档全部在 `guides/`（视觉规范在根目录 [`DESIGN.md`](../DESIGN.md)）——[`MAINTENANCE-WORKFLOW.md`](MAINTENANCE-WORKFLOW.md)（合头分尾长期维护流）+ 本文件（机械流程）+ [`BLOG-STANDARDS.md`](BLOG-STANDARDS.md)（质量标准）是**接任务先读**；总索引见 [`README.md`](README.md)。

## 核心原则

- **`main` 分支受保护，所有改动均走独立分支 + PR 合并**，严禁直推 `main`。
- **基本构建硬校验**：`npm run build` 必须零报错通过，且需通过对应 Playwright 校验脚本（`verify-portal.mjs` / `verify-blog.mjs`）。合并到 `main` 后由 `.github/workflows/deploy-pages.yml` 自动构建并部署到 GitHub Pages。
- **改动分级**：统一遵循 [`MAINTENANCE-WORKFLOW.md`](MAINTENANCE-WORKFLOW.md)：
  - **官网演进流（流 A）**：分为 **L1 内容与信息同步 / L2 模块与体验升级 / L3 视觉主题与风格演进** 三级轨道，L2/L3 合并前须下载并肉眼核查 Playwright CI 真实渲染截图。
  - **博客生产流（流 B）**：独立分支 + `BLOG-STANDARDS.md §7` 独立盲审硬门禁 + PR 合并 + `dev.to` 同步。

## 品牌资产与纹理同步

- 根目录 `brand/` 是**唯一权威源**（含 Logo 04 双主题 SVG/PNG、favicon 与 `brand/textures/` 背景纹理）；`public/` 是构建快照（不手工编辑）。
- `npm run dev` / `npm run build` 都会先运行 `node scripts/sync-brand.mjs` 自动同步，**无需手动拷贝**。
- 改品牌或背景纹理只在 `brand/` 下改，重新构建或部署时会自动同步到 `public/`。

## 本地预览与构建

```bash
npm ci           # 首次或更新依赖后执行（基于 package-lock.json）
npm run dev      # 本地预览 http://localhost:5173/
npm run build    # 产物在 .vitepress/dist/，CI 与部署都以此为准
```

如修改了根目录 `DESIGN.md`，同步运行规范校验确保 0 报错：

```bash
npx -y -p @google/design.md designmd lint DESIGN.md
```

## 发布路径

1. 从最新 `origin/main` 切出独立分支（官网：`site/l1-...` / `site/l2-...` / `site/l3-...`；博客：`blog/YYYYMMDD-slug`；纯文档：`docs/...`）。
2. 本地 `npm run build` 与对应 verify 脚本确认绿灯；commit 建议使用语义前缀（博客 `docs(blog):` / 官网 `feat(site):` / `fix(site):` / 文档 `docs:`）。
3. 推送分支并创建 PR，等待 GitHub Actions 校验通过（L2/L3 改动须核查 CI 生成的浏览器截图产物）后合并到 `main`。
4. 合并后 `deploy-pages.yml` 自动构建部署到 `https://agateon.com`。
5. 博客文章合并后再执行 cross-post：`dev.to`（使用预渲染 EN 亮版 PNG）+ HN（普通链接，不加 Show HN）+ 微信群。

## 博客工作流（agent 照此执行）

> 博客的新增、修改与发布由 agent 按本节逐项执行。
> **质量标准与配图规范见 [`BLOG-STANDARDS.md`](BLOG-STANDARDS.md)；发布前必须过独立评审（第 7 节 gate），PASS 才上线。**

### A. 新增博客文章

1. **写稿与配图**：创建 `blog/YYYYMMDD/post-XX-slug.md`（`YYYYMMDD` = 发布日期，`XX` = 当日序号）。
   - 配图按 `BLOG-STANDARDS.md §6` 因内容选型，采用**中英各自原生 + 亮/暗成对自包含 SVG**（工程工艺参考 `blog/20261230/images/`，构图须按本文内容独立设计）：EN 放 `blog/YYYYMMDD/images/`，仅将 EN 亮版用 `rsvg-convert -w 1200 -h 630` / `-w 900 -h 490` 预渲染为同名 `.png` 随 PR 入库（供 `dev.to` 复用）。
   - 正文用 `<div class="ag-theme-figure">` 成对嵌入 `.ag-img-light` / `.ag-img-dark`；流程图/决策树用 ` ```mermaid ` 代码块。
2. **frontmatter**（文件顶部，基础四件套必须齐全，`pillar` 推荐显式填写以匹配博客首页四支柱筛选）：

   ```yaml
   ---
   title: "文章标题"
   date: YYYY-MM-DD
   description: 一句话摘要（供搜索/OG；中文内禁未转义 ASCII 双引号，请用全角“”）
   pillar: engineering   # 可选：product | architecture | protocol | engineering（省略时由 posts.ts 推断）
   tags:
     - 标签1
   ---
   ```

3. **无需手工登记**：博客首页索引、四支柱筛选、主页「最新文章」与文章上下篇导航全部由 `.vitepress/posts.ts` 自动扫描生成，发博客不用改 `blog/index.md` 或 `.vitepress/config.mts`（v4 已移除博客左侧 sidebar）。`.vitepress/posts.ts` 会自动识别 `cover.svg` / `cover-dark.svg` 渲染双主题封面。
4. **中文版与原生中文配图**：正文必须按 `BLOG-STANDARDS.md §9` 人工原生重写到 `zh/blog/YYYYMMDD/post-XX-slug.md`（禁止机翻）；中文配图直接原生制作到 `zh/blog/YYYYMMDD/images/`（亮/暗成对 SVG，**不再对新文章跑 `scripts/i18n-translate.mjs` 机翻 SVG**）。新文章在 frontmatter 下方须显式包含 `# H1` 标题。
5. **本地验证（必做）**：运行 `npm run build`，在后台启动 `npx vitepress preview --host 127.0.0.1 --port 4173` 后再执行 `PORTAL_ORIGIN=http://127.0.0.1:4173 node scripts/verify-blog.mjs`（跑完关闭 preview 进程；若容器内 headless Chrome 挂起，以 PR CI 的 Playwright 校验为准）。重点检查：
   - 新页面出现在 `.vitepress/dist/blog/YYYYMMDD/post-XX-slug.html`（英文）与 `.vitepress/dist/zh/blog/YYYYMMDD/post-XX-slug.html`（中文）
   - mermaid 块无语法报错
   - 亮/暗双主题 SVG 均正常解析且暗色模式下无多余白边
6. **提交与合并**：推送独立分支 → 开 PR → 等 CI 通过并经确认后合并 → 自动部署。
7. **cross-post（合并后）**：
   - `dev.to`：先用 `rsvg-convert` 预渲染 EN 亮版 PNG 并随文章 PR 合入 `main`（避免脚本触发 headless Chrome 挂起），确认已设置 `DEV_TO_API_KEY` 且当日未发过其他 cross-post 后，执行 `node scripts/crosspost-devto.mjs YYYYMMDD/post-XX-slug --no-push`（`--dry-run` 预览 body，`--update <id>` 更新已发布文章）。**详细实测步骤、已失效端点、UA 坑与验证清单见 [`devto-crosspost-playbook.md`](devto-crosspost-playbook.md)**——要点：图片用 GitHub raw PNG URL、POST 必须带浏览器 User-Agent（否则 403）、tag 用 `ai, llm, opensource, discuss`。如运行环境配置了 `HTTPS_PROXY`，脚本通过 `scripts/http.mjs`（curl 封装）走代理，避免 Node undici fetch 超时。
   - HN：普通链接提交（不加 Show HN），title 用文章标题，url 用 `dev.to` 链接。
   - 微信群：短文案（痛点开场 + 求讨论）。

### B. 修改博客文章

1. 改 `blog/YYYYMMDD/post-XX-slug.md`（改图则同步更新亮/暗成对 SVG 与预渲染 EN 亮版 PNG，改标题则同步 frontmatter `title`）。
2. 同步人工更新 `zh/blog/YYYYMMDD/post-XX-slug.md` 中文重写稿（确保数字、代码块、链接与 EN 一致），如改动了配图同步更新 `zh/blog/YYYYMMDD/images/` 下对应亮/暗成对中文 SVG（`rsvg-convert` 复检无重叠）。
3. 运行 `npm run build` 与 `verify-blog.mjs` 验证。
4. 独立分支 → PR → 合并自动部署。
5. 若该篇已发 `dev.to`：同步更新 `dev.to` 文章（`node scripts/crosspost-devto.mjs YYYYMMDD/post-XX-slug --update <id> --no-push`，图片用新 PNG URL）。

### C. 注意事项

- **改标题/日期/支柱**：改 frontmatter 即可，博客索引、主页精选与文章上下篇导航自动跟随（`.vitepress/posts.ts` 单一权威源）；中文版同步更新对应 frontmatter。
- **删文章** = 删英文 `.md` + 删 `zh/blog/` 对应 `.md` + 删 `images/` 中无引用的图（`dev.to` 上如已发布需手动撤回）。
- **发布节奏**：同一自然日最多 cross-post 1 条自己的内容，间隔发布。

## base 路径与自定义域名

- 当前 `base: '/'`（已绑定自定义域名 `https://agateon.com` 与 GitHub Pages）。
- 更换域名时需同步检查 `.vitepress/config.mts` 中的 `base`、`og:image` 与语言跳转配置，以及仓库 Settings → Pages → Custom domain 和 DNS 记录。
