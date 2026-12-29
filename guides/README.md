# 官网与博客文档索引（接任务先看这里）

> 本仓库（`agateon/agateon.github.io`）的全部开发者与编辑规范文档均放在 `guides/`（视觉规范源头在仓库根目录 [`DESIGN.md`](../DESIGN.md)）。
> `guides/**` 已被 `.vitepress/config.mts` 的 `srcExclude` 排除，**不发布到线上站点**，仅供维护者与 agent 参考。

## 必读（接任何官网 / 博客任务先读）

| 文档 | 管什么 |
|------|--------|
| [`../DESIGN.md`](../DESIGN.md) | **视觉与设计系统权威源**（遵循 `@google/design.md` 规范）：深浅双主题色板、本地字体、组件与交互规范 |
| [`SITE-ARCHITECTURE.md`](SITE-ARCHITECTURE.md) | **站点工程架构实录**：100% 本地字体与纹理、Logo 04 双主题切换、博客索引与阅读排版、Playwright 验收门禁 |
| [`MAINTENANCE-WORKFLOW.md`](MAINTENANCE-WORKFLOW.md) | **长期维护工作流（合头分尾）**：共享巡检与提案入口 → 官网 L1/L2/L3 分级演进流 + 博客四类支柱生产分发流 |
| [`CONTRIBUTING.md`](CONTRIBUTING.md) | **机械执行流程**：品牌资产同步、本地预览与构建、博客新增/修改/删除与 cross-post 命令 |
| [`BLOG-STANDARDS.md`](BLOG-STANDARDS.md) | **博客质量标准**：读者收益门槛、四类内容支柱、活人感规则、配图规范、中文重写与**独立盲审 gate** |

## 操作手册与视觉基准（按需）

| 文档 / 目录 | 什么时候读 |
|------|-----------|
| [`design-mockups/`](design-mockups/) | 改版或核对页面视觉时——存放 v4 深浅双主题主页、产品页、Forge 页与博客页的 6 张基准设计图（WebP） |
| [`publish-checklist.md`](publish-checklist.md) | **发布任何博客文章时照单打勾**（写稿 → 独立评审 PASS → 合并上线 → cross-post） |
| [`blog-topics.md`](blog-topics.md) | 规划/选题下一篇博客时——候选题按四类支柱入库这里（backlog） |
| [`devto-crosspost-playbook.md`](devto-crosspost-playbook.md) | 把文章发布或更新到 `dev.to` 时（含实测踩坑、UA 与 PNG 预渲染细节） |

## 新文档该放哪（规则）

- **站点开发者与运营文档一律放 `guides/`**：操作手册命名 `xxx-playbook.md`，新增后同步登记到本索引表。
- **视觉设计 token 与组件规范**统一维护在根目录 [`DESIGN.md`](../DESIGN.md)（改完须过 `designmd lint`）。
- **读者可见的站点内容**放在根目录对应路径（如 `index.md`、`product.md`、`forge.md`、`blog/`、`zh/`），不属于 `guides/`。
