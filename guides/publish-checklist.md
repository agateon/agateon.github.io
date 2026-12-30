# 博客发布 Checklist（agent 照此逐项打勾，漏一步 = 不允许上线）

> **硬 gate：第 12 项「独立评审 PASS」之前，一切免谈。**
> 本清单是机械流程，质量标准看 `BLOG-STANDARDS.md`，细节命令看 `CONTRIBUTING.md`。
> 状态标记：`[ ]` 未做 / `[x]` 完成 / `[-]` 不适用。
> **现行双管线约束**：EN 定稿前过 voice pass（§2.1），zh 正文人工重写不机翻（§9），配图统一采用**中英独立 + 亮/暗成对自包含 SVG**（§6，代码范本见 `blog/20261230/images/` 与 `zh/blog/20261230/images/`）。

## A. 写稿与配图

- [ ] 1. 建目录 `blog/YYYYMMDD/post-XX-slug.md`（`YYYYMMDD`=发布日期，`XX`=当日序号）
- [ ] 2. frontmatter 四件套齐全：`title` / `date`（=目录日期）/ `description` / `tags`（3-4 个），推荐显式填写 `pillar`（`product | architecture | protocol | engineering`），正文首行显式包含 `# H1` 标题
- [ ] 3. 开头 hook ≤3 句；篇幅服从信息密度不注水（短记无需 TL;DR；>1000 词论证长文配 TL;DR 或导览），避免套用固定骨架模具（§3）
- [ ] 4. 关键概念一图一意（§6）：封面（`1200×630`，标签 `≥ 20px`，亮/暗成对）+ 按内容需要配 **0–4 张**正文图（概念 SVG `900×490` 标签 `≥ 16.5px`、真实截图或 `mermaid`，不硬凑固定 2 张）；SVG 用 `<div class="ag-theme-figure">` 嵌入，仅 EN 亮版 `.png` 经 `rsvg-convert` 预渲染随 PR 入库
- [ ] 5. 每张图通过 §6.6 配图质检硬清单（图即信息非卡片堆、无 AI 生图文字、字号达标、无 CSS `var()`、直线渐变含 `gradientUnits="userSpaceOnUse"`、`rsvg-convert` 渲染无重叠、暗色无白边、alt 准确）
- [ ] 6. 每个外链 / 内链实测存在（外链 HTTP 200；内链对应文件存在）

## B. 本地与评审

- [ ] 7. `npm run build` 通过、无 mermaid 报错，且本地 preview（或 PR CI）下 `PORTAL_ORIGIN=http://127.0.0.1:4173 node scripts/verify-blog.mjs` 通过
- [ ] 8. 术语首现必解释（gate / rung / BDD 等，对齐同系列文章的措辞）
- [ ] 9. 风格自检：诚实、无营销腔、主动暴露局限（对照 BLOG-STANDARDS §2）+
       **voice pass**（§2.1 活人感硬规则：警句 ≤2、节奏起伏、第一人称现场、列表克制）
- [ ] 10. 中文版：**zh 正文人工重写**到 `zh/blog/YYYYMMDD/post-XX-slug.md`（§9）；**zh 配图原生制作**到 `zh/blog/YYYYMMDD/images/`（亮/暗成对 SVG，全角标点、自然中文短标、`rsvg-convert` 验通，**禁止用 `i18n-translate.mjs` 机翻新图**）
- [ ] 11. 中文版 build 通过（`zh/` 页面产出、`html lang="zh-CN"`）+
       zh 重写稿按 §9.2 自查（无翻译腔、数字与 EN 一致、站内链接指 `/zh/blog/`）

## C. 评审 gate（硬 gate）

- [ ] 12. **独立评审 PASS**：全新 subagent（无作者上下文）按 BLOG-STANDARDS §7（含 §1.1 读者收益、§2.1 活人感、§6.6 配图硬门禁与 §9 中文重写）逐项核验；
       FAIL → 按意见迭代 → 复核，直到 PASS 才允许提交。

## D. 上线

- [ ] 13. 独立分支提交（`docs(blog): ...`）→ 开 PR → 等 CI（含 `verify-blog.mjs`）绿灯并确认后合并到 `main`
- [ ] 14. 线上验证：en 与 zh 页面 URL 均 HTTP 200，亮/暗主题配图切换正常且暗色无多余白边

## E. cross-post（合并部署后必查项，不得静默跳过）

- [ ] 15. **节奏检查：今天是否已 cross-post 过自己的内容？**（一天最多 1 条，见 CONTRIBUTING C）
       `[-]` 若今天已发过 → 顺延到第二天。
- [ ] 16. dev.to：确认预渲染 EN 亮版 PNG 已合入 `main` 且 `DEV_TO_API_KEY` 已设置后，运行 `node scripts/crosspost-devto.mjs YYYYMMDD/post-XX-slug --no-push`
       （先加 `--dry-run` 验 body：`node scripts/crosspost-devto.mjs YYYYMMDD/post-XX-slug --dry-run --no-push`；改已发布加 `--update <id>`）
- [ ] 17. HN：普通链接提交（不加 Show HN），title 用文章标题，url 用 dev.to 链接
- [ ] 18. 微信群：短文案（痛点开场 + 求讨论）

---

**2026-08-28 记录（post-03 evidence-ladder）**：A1-9 ✓ 10-11 ✓ 12 ✓（评审 FAIL→迭代→PASS）13-14 ✓
15 今日 post-02 已发 dev.to → **cross-post 顺延** 16 待 08-28 执行（dry-run 已验 body）17-18 待同日。

**2026-08-30 记录（post-04 right-to-look-away）**：A1-9 ✓ 10-11 ✓（zh 图 OCR 过；zh title 混入 "#" 已修+管道加防）12 ✓
（评审 FAIL 2 项：thin 路径方向写反+ceremony 未解释 → 复核 PASS）13-14 ✓（双语 200）
15 当日未 cross-post 过 → 可发 16 ✓（dev.to id 见仓库）17-18 待手动。

**2026-08-31 记录（post-05 we-break-our-own-gates）**：A1-9 ✓ 10-11 ✓ 12 ✓（评审 FAIL 1 项：
hook 4 句超限 → 修复+可选 ceremony 释义 → 复核 PASS）13-14 ✓（双语 200）15 当日未发 → 16 今日发。

**2026-09-03 记录（post-06 you-cant-delegate-what-you-cant-verify，愿景北极星篇）**：A1-9 ✓ 10-11 ✓（zh 图 OCR 双过）12 ✓（评审 PASS→修正 A1 事实口径/A2 语气越界/A4 断句/A5 与 post-04 归属 → 复核 PASS）13-14 ✓（双语 200，站点日期 20260903）15 当日未 cross-post 过 → 可发 16 ✓（dev.to id 4557758，canonical→agateon.com）17-18 待手动。

**2026-09-05 记录（post-07 give-your-ai-agent-a-flight-recorder，数字复盘·重构版）**：A1-9 ✓（写稿前数据核读：2 次 exit-1 归属 TAG0027 P4 + git 零痕迹验证 + 零回退修正 + PAUSED 仪表盲区发现）10-11 ✓（zh 图 OCR 双过）12 ✓（首轮 FAIL 2 必修：TL;DR 72%→74% 数字事故 + gate 首现定义；2 建议采纳：时间精度 + TAG0027 账本复现链接 → 复核 PASS，含 raw 账本 grep "exit":1=2 自洽验证）13-14 ✓（双语 200，站点日期 20260905）15 当日未 cross-post 过 → 可发 16 ✓（dev.to id 4579285，canonical→agateon.com）17-18 待手动。

**2026-09-05 补记（活人感管线落地 + post-07 zh 重做）**：用户反馈 blog 有 AI 味、zh 机翻腔重 → 三处固化：① i18n 脚本正文停用机翻（缺失/过期只告警，绝不生成绝不覆盖，死代码 translateMarkdown/chunk 机制清除）② BLOG-STANDARDS 新增 §2.1 活人感硬规则（警句 ≤2/节奏起伏/第一人称现场/列表克制）+ §9 中文重写规范（禁用词表/链接指 /zh/blog//数字零漂移）+ §7 评审加活人感与翻译腔两项 ③ publish-checklist 9/10/11 项更新。post-07 zh 正文按 §9 人工重写（机翻稿弃用）、zh 双图文案人工润色重渲染 OCR 过、build 过。

**2026-09-05 补记二（存量 zh 重写批次）**：post-01~06 六篇 zh 版按 §9 全部人工重写（6 并行 subagent，重写不翻译），13 张 zh SVG 文案润色+重渲染+OCR 双过。我方 QC（禁用词 0/内链全通/占位符 0/build 过）+ 批量独立评审 PASS（6/6，代码块与外链零漂移；3 处数字多集差异均判定为拼写转换非漂移）。9 处意见全采纳：P1 gate 补释义、P2/P3 内链锚统一为目标篇 zh 标题（P6→P5 经核 EN 锚本为行文变体，保持）、P3 语气词降到 2、TL;DR 引导符统一"——"、P6 凭空第一人称经历泛指化（评审正确拦截虚构作者经历）。

**2026-09-07 记录（post-08 no-agent-grades-its-own-homework，角色分离机制篇）**：A1-9 ✓（写稿前事实批重跑：TAG0027 链 23:31:44/23:33:00→02:56:45 + P4-review 三轮链 + retries 17/32 + MAX_JUDGE_VERDICT_EVENTS=2 + T016 三次空返回教训）10-11 ✓（双图 OCR+布局质检；cover 墙标签与副标题重叠已修）12 ✓（评审三轮：FAIL 插图未插正文+警句 5 超配额+术语首现 → FAIL 剩 L42 一句 → PASS；**期间事故：并行会话 git clean 清掉未提交的 20260907 目录，凭上下文全量重建，此后改完即 commit**）13-14 ✓（双语 200，站点日期 20260907）15 当日未 cross-post 过 → 可发 16 ✓（dev.to id 4597664，canonical→agateon.com，公开 200）17-18 待手动。流程教训：①插图引用进 md 后才 grep dist 双图（曾二犯 post-07 同款漏插）②共享 checkout 上未提交产物随时可能被并行会话清掉。

**2026-09-11 记录（post-09 a-new-session-is-not-a-new-perspective，模型多样性篇，配 v0.71.0 发布位）**：A1-9 ✓（写稿前事实批：局限 2/ADR-006 原文含改造前"无解"历史口径 git show 核、§0 五步+两不变量原文、DISPATCH_ROUTE_REASONS 三值枚举、BDD-40 零变更测试、本仓 routing 空配置诚实点、两轮外部评审 FAIL→PASS 复述、v0.71.0 tag）10-11 ✓（**vision-engine 后端故障：OCR deferred，SVG 源核验 + 像素 sanity + 几何 bbox 粗检兜底，评审 subagent 按替代口径核 SVG；发布前后端恢复，4 图 OCR 补齐全过**）12 ✓（评审 2 轮：FAIL 警句 ≥9 超配额 → 修 10 处 → PASS；非阻塞 anaphora 合并顺手落）13-14 ✓（双语 200，站点日期 20260911）15 当日未 cross-post 过 → 可发 16 ✓（dev.to id 4630568，canonical→agateon.com，公开 200）17-18 待手动。**坑记录**：zh frontmatter description 内 ASCII 双引号截断 YAML（parseMatter 报错）→ 换全角引号；插图 4.7KB 超 Vite 内联阈值出 assets 文件（先例 post-07，文件名 grep 字符类记得含 `-`）。

**2026-09-19 记录（post-10 should-your-agent-workflow-use-a-protocol，决策框架篇）**：A1-9 ✓（写稿前事实批：算分源码五信号/tier 合成、真实算分输出、check-routing 单向性原文 L19/L21、thin 四要素、成本数字全量重跑、账本 exit 语义按 phases.yaml gate_pass_exit 重算）10-11 ✓（双图 OCR+布局质检；zh SVG 双重转义 `&amp;#183;`/`&amp;#8594;` 已修重渲染）12 ✓（**评审 3 轮**：首轮 FAIL 5 处必改——exit 2 被写成"不适用"（实为 P0-P3/P5/P6/P8 的正常通过码，与 post-07 口径冲突）、工期 35h 口径与分母矛盾、账本分母 37→14、代码块标称 real 却含英译、单向性"never less"过度概括；二轮 FAIL 4 处**新引入**——35h 子集口径建立在 git 迁移断层（54fdb02）上属把 artifact 当事实、description 仍旧口径且进 meta、zh SVG 实体双重转义、第一人称归属"我们"→"我"；三轮 PASS 含 2 处非阻塞顺手修）13-14 ✓（双语 200，站点日期 20260919）15 当日未 cross-post 过 → 可发 16 ✓（dev.to id 4692755，canonical→agateon.com，公开 200）17-18 待手动。**核心教训**：主张"数字必须对源"的文章，评审价值全在数字——本轮评审抓出的 5+4 处里，最严重的是作者自己算错/口径混淆的数，且其中一处（35h）源自"采纳评审上轮建议但没核根因"，说明建议也要验证而非照抄。

**2026-09-19 补记（post-10 二轮重写——读者视角修正）**：用户反馈①"blog 围绕自身 agate-workspace 数据、目标/建议以 Agateon 为坐标，别的项目不关心你们怎么 dogfooding，只关心用 Agateon 能不能带来收益" → 诊断：把**素材来源**（我们的数据）当成了**主题**（读者收益）；dogfooding 数据是好论据不是好主题。修复①：BLOG-STANDARDS 新增 §1.1 读者收益门槛（选题硬门槛：读者能拿走什么/脱离 Agateon 是否成立/自指数据配额）+ §7 评审项 + §8 自检项（PR #348）。用户反馈②（对首轮重写）："加'你到底得到什么'节太模式化、欲盖弥彰，读者看完自有判断，整篇要考虑受众" → 修复②：删显式收益节，收益融回论证（hook 交易框架/静默失败 vs 崩溃/评审位置/注意力是价格），推销腔清零（you can steal / the payoff 等），章节名回归陈述式。最终评审 PASS：主题归位（读者的决策）、收益自然浮现于论证、自指数据仅剩成本校准服务论点、事实全对源。**方法教训**：①"被指出读者视角缺失"的**错误反应**是加一节"收益声明"——那正是营销体；真为读者写的文章不需要 declare 收益 ②收益必须长在论证里（hook 立交易、正文证代价、结尾给可搬走的东西），显式 declare = 正文没长在读者位置上 ③`"不推销" ≠ "没价值"`：删节不能删到只剩机制，静默失败/评审位置/注意力价格这些点必须还在（只是不说破）。

**2026-10-09 记录（post-11 the-switches-nobody-reads，配置有效性篇）**：**首次在 worktree 中完成全流程**（主 checkout 被其他 agent 占用；`.worktrees/blog-post11`，分支 `docs/blog-post11` 从 origin/main 起——隔离生效，主 checkout 零污染）。A1-9 ✓（写稿前事实批：六旋钮逐个「声明处 vs 消费方」实测、94% 口径复现、派发成本工具实跑、18h/3.5M 可核性分级）10-11 ✓（双图 OCR；cover 放大镜压住「4 dead」已修、zh cover「悬在半空」压机器已修）12 ✓（**评审 3 轮 PASS**：首轮 FAIL 3 必改（zh 漏 1 内链、警句 ≥4、第一人称现场缺失）+ 3 应改/小改；二轮 FAIL 2 必改（警句仍 4 条——作者漏判 L68/L74 的对称句、hook 实际 5 句）+ 1 小改；三轮 PASS）13-14 ✓（双语 200，站点日期 20261009）15 当日未 cross-post 过 → 可发 16 ✓（dev.to id 见仓库，canonical→agateon.com）17-18 待手动。**方法教训**：①**评审限时**——首个评审 subagent 跑 40 分钟无产出（疑卡在跨仓库全量扫描），中断后重发**收紧范围 + 明确限时 + 禁止全量扫描 + 改抽查**的评审，19 分钟出结论 ②**"自己数句数"会错**——作者两次误判 hook 句数与警句数（评审实测 hook=5 句而非 3、警句 4 条而非 2），硬规则计数应由评审机械核 ③**§1.1 读者收益门槛首次实战**：主题定为「读者的三步自查法」而非「我们的复盘」，自指数据仅作例证——评审 §1.1 五项全 PASS，证明该门槛可操作。

**2026-11-04 记录（post-12 when-is-the-review-done，评审停止规则篇）**：A1-9 ✓（写稿前事实批：post-08/10/11 三轮评审记录逐条核对、评估报告 v1→v2→v3 自更正史、post-11 三轮发现的严重度分类）10-11 ✓（双图 OCR；cover 自检发现「三行都是 findings 但 CRITICAL=0」逻辑矛盾已改为 cosmetic 标注）12 ✓（**评审 2 轮 PASS**：首轮 FAIL 7 必改（封面 alt 描述的是另一张图、警句 5>2、第一人称悬空、hook 5 句、采样器主张三处绝对化、全文零链接、ten errors 无分母）+ 4 应改（反向误判缺失、description 自指、prose budget 模糊、TL;DR 术语未释）+ 5 小改；二轮 PASS，评审独立验证 slug/链接 200/文件存在）13-14 ✓（双语 200，站点日期 20261104）15 当日未 cross-post 过 → 可发 16 ✓（dev.to id 见仓库，canonical→agateon.com）17-18 待手动。**方法教训**：①**改图必须同步改 alt**——我改完 cover 图没改 alt，被评审抓出「描述的是另一张图」（对读屏用户是误导）②**绝对化措辞是最易被一句话打掉的地方**——「always yields a different set」在温度 0/缓存下不成立，改为「usually」并承认「空轮确实可能发生」后论证反而更强 ③**「我们自己的数据」也要给分母**——评估报告明写「10 处是已报告子集、错误率不可计算」，我写成「ten errors」正好犯了本文自己定义的 important 缺陷 ④两个独立判断（编辑视角/领域专家）提前否掉了原选题的硬伤（主证据不成立、与 post-11 同轴），省掉一轮返工。

**2026-11-23 记录（post-13 where-does-your-agent-spend-its-time，效率实测篇）**：A1-9 ✓（写稿前事实批：DSH 会话日志三条数据独立复现——上下文×9.6 而步耗时平 r=−0.03 / 工具 pooled 23.7%·中位 2.1% / 派发 r=0.48；样本 147 会话·13,578 步）10-11 ✓（双图 OCR+布局；cover 三处修正：tools 标注贴边、duration flat 压线、副标题去口号）12 ✓（**评审 6 轮 PASS**，是本系列最长的修订链：①轮 FAIL——我把 26.3%↔5.5% 归因于"工具结果回注"，实测回注窗口仅 0.4–1.5% 不可能解释 5 倍差；真机制是**聚合口径+长尾**（top10% 周期占 94% 工具时间）；②轮 FAIL——示范代码本身犯错（`tools[-1]` 全局栈错配并行调用 + zip 两个不等长列表），且 128/12,248 口径不可复现；③轮 FAIL——数字未落到全部载体（正文/description/TL;DR/封面/4 张图仍旧数）；④轮 FAIL——zh TL;DR 仍写"每个 step 周期"；⑤轮 FAIL——zh 缺两个整块（中间带落地段 + Python 代码块）；⑥轮 PASS（结构 11 项全对等、代码去注释后逐行 identical））13-14 ✓（双语 200，站点日期 20261123）15 当日未 cross-post 过 → 可发 16 ✓（dev.to id 见仓库）17-18 待手动。**核心教训（三型）**：①**归因前必须实测机制**——我为两处差异（工具占比、符号翻转）编造了机制解释，两处都被评审实测推翻；这正是本篇批判的"没量就下机制结论"，自己犯了两次 ②**改一处必须全载体扫**——数字改了正文没改图/没改 TL;DR/没改另一种语言，四个轮次各暴露一层 ③**跨语言要对"整块"而非"数字"**——zh 漏了一整段和一整个代码块，只比数字发现不了；终检用"标题/表格/代码块/图/链接"计数对等才抓到。

**2026-12-30 记录（post-19 deterministic-gates-not-longer-prompts，行业思考与规则分层篇 · 双语双主题 V3 SVG 管线定稿）**：A1-9 ✓（写稿前事实批：`agateon/forge@v0.5.25` `hygiene_check.py` / `verify_signals.py` 实核 + 47 行零依赖脚本 `compile()` 验通）10-11 ✓（zh 按 §9 人工重写，无禁用词；**配图迭代三轮定稿**：先弃用 PR #18 的 AI 位图 PNG——小字模糊且破坏中文本地化；再弃用 V1 文字卡片堆与 V2 小字号 SVG；最终在 PR #19 落地**中英独立 + 亮/暗成对自包含 SVG** 范本：`cover.svg`/`cover-dark.svg` 1200×630 标签 ≥20px + `illustration-rule-layers.svg`/`-dark.svg` 900×490 标签 ≥16.5px，同步用 `rsvg-convert` 预渲染 EN 亮版 PNG 供 dev.to 复用；PR #20 豁免 `.ag-img-dark` 脱离历史 `#EFECE4` 哑光相框，消除暗色模式白边）12 ✓（独立评审 2 轮 PASS）13-14 ✓（PR #18/#19/#20 CI 绿灯合并，线上 EN/ZH 200 验真）。**核心教训**：①禁止用 AI 生图画带文字的逻辑图 ②禁止把图画成文字表格/卡片堆 ③按正文栏宽反推屏幕字号底线（封面 ≥20px / 正文 ≥16.5px）并放进真实亮/暗页面上下文中验收。

**2026-12-30 记录（post-20 zero-context-agent-dry-runs，正向实践与方法论 `architecture` · 新版指南首次全流程实战）**：A1-9 ✓（基于公开 PR #18–#21 实测记录 + 29 行零依赖文档漂移预检脚本实跑 `0 issue(s)`）10-11 ✓（zh 按 §9 人工原生重写，禁用词 0 命中；**按 §6.2 选用全新双视角棱镜封面 `cover-dry-runs*.svg` 1200×630 + 四步对抗干跑闭环正文图 `illustration-dry-run-loop*.svg` 900×490**，零复用 post-19 构图，8 张双语亮暗 SVG 全部过 `rsvg-convert` 与肉眼验收，仅 EN 亮版 PNG 入库）12 ✓（**独立盲审首轮 PASS**，顺手采纳 1 处非阻塞代码行数精确度修正 28→29 行）13-14 走 PR CI（`verify-blog.mjs`）绿灯合入主线并验真线上 EN/ZH 200；同步将备选 B（`One Branch, One Goal`）正式入库 `guides/blog-topics.md`。

**2026-12-30 记录（post-21 the-scarce-skill-is-rejection，行业思考短随笔 `protocol` · 去模板化首篇实战）**：A1-9 ✓（598 词 EN / 1,167 字 ZH，3–4 分钟自然短随笔，0 代码块、无强加 TL;DR、无固定 `What's still open` 节、无流水账叙事）10-11 ✓（zh 按 §9 人工原生重写，禁用词 0 命中；按 §6.2 仅配 1 张高信息密度杂志隐喻封面 `cover-rejection*.svg` 1200×630——“80% 廉价初稿洪流撞上否决权狭缝，体面平庸分流、唯有一束 PASS 穿过”，0 正文凑数图，4 张双语亮暗 SVG 过 `rsvg-convert` 与肉眼验收，仅 EN 亮版 PNG 入库）12 ✓（**独立盲审首轮 PASS**）13-14 走 PR CI（含新版短文友好 TOC 断言）绿灯合入主线并验真线上 EN/ZH 200。
