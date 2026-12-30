---
title: "别自己夸文档写得好：用零上下文 Agent 干跑压测你的工程规范"
date: 2026-12-30
description: "为什么写规范的人永远审不出自己文档里的断层，以及一套四步零上下文干跑闭环如何在合入前拦下 7 处真实盲区。"
pillar: architecture
tags:
  - ai-agents
  - documentation
  - engineering-standards
  - verification
---

# 别自己夸文档写得好：用零上下文 Agent 干跑压测你的工程规范

<div class="ag-theme-figure">
  <img class="ag-img-light" src="./images/cover-dry-runs.svg" alt="左右对比图：左侧作者视角因隐性记忆掩盖了规范断层，右侧经过零上下文棱镜实跑后直接暴露出枚举映射、CLI 命令与暗色穿线三处缺口，并在合入前闭环拦截。" width="1200" height="630" />
  <img class="ag-img-dark" src="./images/cover-dry-runs-dark.svg" alt="暗色模式左右对比图：左侧作者视角看起来完整的规范路径，右侧经零上下文实跑暴露出枚举、命令与穿线盲区并在合入前被拦截。" width="1200" height="630" />
</div>

写过 `AGENTS.md`、`CONTRIBUTING.md` 或团队工程规范的人，多半都遇过同一件事。改完规范、通读一遍 diff，觉得每句话都清清楚楚。结果周一换个全新 coding agent 进仓库，半套流程当场跑偏。

**TL;DR：** 作者重读自己写的规范时，大脑会自动用记忆把缺失的命令参数、枚举映射和边界条件补齐，根本看不见断层。把文档当成可执行代码来测——先用轻量脚本做机械预检，再派一个零上下文 Agent 按规范跨题实跑出真实产物——能在合入前把隐性盲区逼出来。我们今天把这套闭环跑在自家五份博客指南上，全新 Agent 当场抓出了 7 处我们刚刚亲手漏掉的坑。

## 为什么作者自己审不出规范里的断层

今晚我们在公开站点仓库 `agateon/agateon.github.io` 上刚把这幕完整演了一遍。连续三个 PR——[PR #18](https://github.com/agateon/agateon.github.io/pull/18)、[PR #19](https://github.com/agateon/agateon.github.io/pull/19) 和 [PR #20](https://github.com/agateon/agateon.github.io/pull/20)——我们把双语博客配图从位图迁到了自包含明暗成对 SVG，还顺手修掉了暗色模式的白边问题。改完代码后，我在 `guides/BLOG-STANDARDS.md` 末尾追加了一节新规范，以为这事算收口了。

五分钟后，一个尖锐的问题抛了过来：如果明天换个完全没接触过这个仓库的新 Agent，照着现行指南去写、去画下一篇博客，真能做出来吗？

我重新打开五份指南逐行核对，还没跑测试就先看到了五处直接打架的旧条款：老章节还写着单张浅底 SVG 和已停用的机翻脚本（`i18n-translate.mjs`），独立评审门禁（gate，指用客观规则拦住不合格改动的硬校验）根本没把新配图标准接进去，发布清单文末甚至还把弃用的 PNG 方案当成最新范本留着。

于是我把五份文档彻底重整了一遍，删掉旧条款、补上“按内容选视觉原型”的选型矩阵，顺手对齐了检查清单。盯着干净利落的 diff，我当时挺有把握：这回新 Agent 总该能顺畅跑通了。

事实证明我还是太乐观了。

## 一次十分钟的零上下文干跑，逼出 7 处真实盲区

我们没有凭感觉直接合并，而是起了一个**完全没有对话历史**的独立子代理。要求非常克制：只读 `guides/` 下的六份文档，先做对抗评审，再挑一个和上一篇毫无关系的新主题——*为什么自主 Agent 重试循环需要断路器*——按规范实打实画出一张英文浅色 SVG 和一张中文暗色 SVG，并用 `rsvg-convert` 栅格化验图。

刻意换一个毫不相干的主题很关键。如果你拿刚写完的旧例子去测规范，新 Agent 照抄旧版式就能蒙混过关，文档里的真缺口根本暴露不出来。

结果新 Agent 第一轮就画出了结构清晰、没抄旧版式的拓扑图，证明核心视觉标准确实可执行。更有价值的是，它把我在几分钟前盯着同一批文件却完全视而不见的 7 处实操断层全揪了出来：

| 问题类别 | 零上下文 Agent 实际踩到的坑 | 为什么作者自己看不见 |
| :--- | :--- | :--- |
| 分类映射缺失 | §1.2 写了四个中文内容支柱，却没写清它们和 frontmatter 里四个英文 `pillar` 枚举值（`architecture` / `product` / `engineering` / `protocol`）怎么对应 | 我脑子里早就知道每个中文支柱对应哪个英文键 |
| 暗色渲染穿线 | 半透明 `rgba(...)` 徽章压在粗描边或虚线上方时，暗色模式下底线直接穿过中文文字，底层必须先垫一块同色不透明 `<rect>` | 上一篇文章里恰好没有压在粗曲线上的胶囊标签 |
| 等宽字体缺回退 | 等宽字体栈漏写了 `'Noto Sans Mono CJK SC'`，中文等宽标签在 `rsvg-convert` 下回退字体不可控 | 我记得参考 SVG 里写过，忘了文字规范里没补 |
| 缺少精确命令 | 四份文档都要求跑 `rsvg-convert`，却没一份给出可直接复制的 `rsvg-convert -w ... -h ...` 命令 | 我平时靠肌肉记忆直接敲参数 |
| YAML 引号坑被埋没 | 中文 `description` 里放未转义 ASCII 双引号会截断 YAML 解析，但提醒只藏在一条历史发布记录里 | 我写的时候习惯性换了全角引号，没意识到规范正文没写 |
| CLI 参数漂移 | 三份文档给 `crosspost-devto.mjs` 写了三种不同的参数格式（`YYYYMMDD/post-XX-slug`、`\<yyyymmdd\>/\<slug\>`、`post-XX`） | 三份文档是不同周分别改的 |
| 本地预览阻塞 | 直接在同一个 shell 同步执行 `vitepress preview` 会卡住后面的 `verify-blog.mjs`，文档里没提醒要放后台 | 我每次都顺手放后台跑，根本没想到要写出来 |

这七个问题没有一个是刁钻的边缘需求。它们的根因完全一致：写规范的人自带一层隐形记忆补丁，读文档时会自动跳过所有断层。

## 四步规范对抗干跑闭环

你不需要装 Agateon，也不需要搭复杂编排器，就能把这套压测搬进自己的仓库。把高杠杆规范——无论是 `AGENTS.md`、团队 onboarding 手册还是 AI Skill——当成代码来维护，给它配一个轻量静态预检加一次零上下文集成测试。

<div class="ag-theme-figure">
  <img class="ag-img-light" src="./images/illustration-dry-run-loop.svg" alt="四步规范对抗干跑闭环：修订规范后，隔着上下文隔离墙交给零上下文 Agent 做跨题实跑并渲染真实产物，再把暴露出的盲区回流修补进规范后合入。" width="900" height="490" />
  <img class="ag-img-dark" src="./images/illustration-dry-run-loop-dark.svg" alt="暗色模式四步规范对抗干跑闭环：中心上下文隔离墙阻断作者滤镜，驱动零上下文 Agent 跨题产图验真并回流修补盲区。" width="900" height="490" />
</div>

整个闭环分四步，核心是中间那道上下文隔离墙，绝不让测试者继承作者的脑补前提：

1. **修订规范并先过机械预检**：在花 token 干跑之前，先用几十行脚本把死路径、旧脚本名筛一遍。
2. **把改动交给零上下文 Agent**：新开一个没有任何历史对话的会话或子代理，只喂给它规范文件和仓库路径。
3. **强制跨题产出真实产物**：让它换一个与本次改动无关的新题目，照文档产出一个可检验的实操产物（一段可跑脚本、一张渲染图或一份填完的清单）。只问“这份文档写得清不清楚”的纯文字评审，几乎抓不出实操坑。
4. **合入前把盲区补回规范**：干跑 Agent 每一次犹豫、猜参数或渲染出错的位置，直接改回同一个 PR 里。

我们把这 7 处干跑发现全部修进 [PR #21](https://github.com/agateon/agateon.github.io/pull/21) 后，才合入了 `main`。

## 一段 29 行零依赖的文档漂移预检脚本

第一步完全不需要大模型。只要你改过脚本路径或停用过旧命令，一段确定性脚本就能在毫秒级把散落在多份 Markdown 里的残留引用揪出来。下面这段 29 行 Python 代码零第三方依赖，在当前仓库 `guides/` 实测通过（输出 `0 issue(s)`）：

```python
import re, sys
from pathlib import Path

def audit_guides(root: Path, docs_dir: Path, retired_tokens: list[str]) -> list[str]:
    issues: list[str] = []
    path_pat = re.compile(r"`((?:scripts|guides|blog|zh/blog|\.vitepress)/[A-Za-z0-9_./-]+)`")
    neg_pat = re.compile(r"(?:never|do not|don't|deprecated|forbid|no longer|禁止|不再|仅保留)", re.I)

    for md in sorted(docs_dir.glob("*.md")):
        for lineno, line in enumerate(md.read_text(encoding="utf-8").splitlines(), 1):
            for match in path_pat.findall(line):
                clean = match.rstrip("/")
                if any(ch in clean for ch in ("*", "<", ">", "YYYY", "XX")):
                    continue
                if not (root / clean).exists():
                    issues.append(f"{md.name}:{lineno} missing path `{match}`")
            for token in retired_tokens:
                if token in line and not neg_pat.search(line):
                    issues.append(f"{md.name}:{lineno} retired `{token}` without deprecation notice")
    return issues

if __name__ == "__main__":
    repo = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")
    retired = sys.argv[2:] or ["i18n-translate.mjs"]
    found = audit_guides(repo, repo / "guides", retired)
    for item in found:
        print("FAIL:", item)
    print(f"Checked guides/: {len(found)} issue(s).")
    sys.exit(1 if found else 0)
```

把路径正则和 `retired_tokens` 换成你仓库自己的目录和旧命令就能直接用。它抓不到语义含糊——那是零上下文干跑的活——但能拦住“新规范追加完了、旧命令还在别处默默误导人”的低级漂移。

## 还没完全解决的地方

零上下文干跑本质上是抽样测试，不是穷举证明。单次跨题实跑只能覆盖那一道题踩到的分支；这次断路器拓扑图帮我们抓出了暗色半透明徽章穿线，但换一篇以终端实拍截图为主的文章，可能还会暴露出新的盲区。

本地环境和线上浏览器之间也存在字体偏差。在 Linux 容器里，`rsvg-convert` 会回退到系统本地字体，而不是浏览器打包加载的 `@fontsource/*` 网页字体，文字宽度在本地栅格图和线上 Playwright 截图之间会有细微漂移，最终像素验收还是得靠 CI 里的真实浏览器截图。

另外，跑一次完整干跑确实要多花几分钟和一笔 token。改个错别字或换个链接没必要上这套流程；只有当你改动工作流契约、新增硬门禁或重写产物标准时，这笔成本才划算。

## 下次改规范前，先做两件事

下一次准备合并 `AGENTS.md`、团队维护手册或 AI Skill 的大改 PR 前，不妨加两步：

- 跑一遍路径与废弃命令预检脚本，把死链接和过期指令机械拦住。
- 开一个零历史记忆的新会话，让它挑个新题目照文档做出真实产物，把每一个需要“猜”的环节补进同一个 PR。

如果想顺着这条线继续看独立验证和规则分层，可以参考[没有 Agent 该给自己的作业打分](/zh/blog/20260907/post-01-no-agent-grades-its-own-homework)和[为什么 AI 编码时代更需要确定性门禁，而不是更长的 System Prompt](/zh/blog/20261230/post-01-deterministic-gates-not-longer-prompts)。本文对应的规范重构与 7 处干跑修复全部公开在 [agateon/agateon.github.io PR #21](https://github.com/agateon/agateon.github.io/pull/21)。
