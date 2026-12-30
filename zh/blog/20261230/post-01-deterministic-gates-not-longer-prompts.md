---
title: "为什么 AI 编码时代更需要确定性门禁，而不是更长的 System Prompt"
date: 2026-12-30
description: "为什么把工程红线全塞进 CLAUDE.md 或 AGENTS.md 会在长会话里悄悄失效；附一套三问拆分法与 47 行零依赖 Python 门禁脚本，任意仓库可直接落地。"
pillar: architecture
tags:
  - autonomous-agents
  - verification
  - engineering-practices
  - architecture
---

# 为什么 AI 编码时代更需要确定性门禁，而不是更长的 System Prompt

<div class="ag-theme-figure">
  <img class="ag-img-light" src="./images/cover.svg" alt="封面：长会话中 System Prompt 遵守率在第 30 轮上下文压缩处断崖散裂，落入斜线阴影静默失效盲区并在第 38 轮以 exit 0 漏过；而上方确定性门禁恒定锁死 100%，当场以 exit 1 拦截。" width="1200" height="630" />
  <img class="ag-img-dark" src="./images/cover-dark.svg" alt="封面：长会话中 System Prompt 遵守率在第 30 轮上下文压缩处断崖散裂，落入斜线阴影静默失效盲区并在第 38 轮以 exit 0 漏过；而上方确定性门禁恒定锁死 100%，当场以 exit 1 拦截。" width="1200" height="630" />
</div>

coding agent 每踩一次坑，大家的第一反应几乎都是打开 `CLAUDE.md` 或 `AGENTS.md`，往里面再补两条「严禁……」。过了个把月，规则文件涨到三百多行，一半句子加了粗，agent 跑长任务时照样会把第 14 行写死的红线忘得一干二净。问题不在你的措辞不够严厉。

**TL;DR：** System Prompt 是概率性的语义引导，不是执行引擎。只要会话拖过二三十轮工具调用，或者中途触发一次自动上下文压缩，自然语言规则就得和满屏报错堆栈抢注意力，结果往往悄悄失效。把代码风格、命名品味和架构取舍留在 Prompt 里；把所有非黑即白的硬红线（禁止修改的目录、断掉的相对链接、退出码为 0 的构建告警、受保护的发布标签）全部下沉成确定性门禁（gate，即在提交或合入前自动运行的校验脚本，不通过就直接返回非零退出码）。文末给出一套三问拆分判据和一段 47 行 Python 标准库脚本，不装任何框架也能直接放进你自己的仓库。

## 凌晨十一点，第 38 轮里消失的加粗红线

前几周一个周三晚上十一点二十分，我盯着一个 agent 跑完一趟跨多文件的发布修复。仓库指令最开头写得明明白白：不准动归档设计目录，也不准碰已有的 Git tag。前三十轮它跑得很规矩，一次都没越界。

随后上下文触顶，自动压缩触发。压出来的摘要读着挺顺畅，循环就接着往下走了。八轮之后，agent 在顺手整理文档引用时，直接改了归档目录里的文件，还汇报“全部清理完毕”。全程没有报错——摘要模型只是觉得，比起最近几轮那三坨测试堆栈，两小时前那句“别动归档目录”没那么紧要，于是顺手省掉了。

其实在那之前，常见的提示词招数我们全试过。把禁令改成全大写，前面加上 `CRITICAL:`，甚至把同一组红线在 `AGENTS.md` 和单次任务提示词里各写一遍。在五轮以内的短任务上，这些改法确实让遵守率高了一些；可一旦碰上真实长任务，工具日志和报错把上下文填满，该漏的还是会漏。

后来回头串起我们踩过的另两个坑——[上下文压缩把受保护条款压没了](/zh/blog/20261228/post-01-context-compaction-without-amnesia)以及 [`exit 0` 掩盖构建告警](/zh/blog/20261229/post-01-exit-code-zero-isnt-green)——才发现根因其实一模一样：我们一直在拿大模型的注意力机制，硬扛本该由编译器和校验脚本干的活。

## 为什么“把 Prompt 写长一点”是一笔必亏的账

System Prompt 真正擅长的，是传递那些没法写死成布尔公式的软判断。比如“优先写纯函数而不是深层继承”、“报错文案和现有 CLI 保持同一套语气”，这类要求依赖语义理解，没法靠正则去拦。

工程硬红线正好相反。一个 diff 有没有改到 `docs/archive/**`，改过的 Markdown 里有没有坏掉的相对链接，打包日志里有没有冒出循环依赖告警——这些问题只有客观的是与非。

把两类规则混塞进同一份 Markdown，会同时惹出三个麻烦。第一，每多加一条规则，都在稀释模型对已有规则的注意力。第二，自然语言规则没有运行期反馈——agent 跳过第 47 条时不会报错，只要人工 review 没扫到，缺陷就直接进主干了。第三，和我们在[没人读的工作流空转开关](/zh/blog/20261009/post-01-the-switches-nobody-reads)里看到的一样，写进文档却没人执行的规则最容易制造虚假安全感：团队以为护栏立住了，其实只是自己记得写过那句话。

## 把规则拆成两层：上面留给引导，下面交给门禁

与其指望一份越滚越大的提示词文件包打天下，不如把工程约束明确切开。

<div class="ag-theme-figure">
  <img class="ag-img-light" src="./images/illustration-rule-layers.svg" alt="双层规则架构图：上层虚线柔性波浪为 Prompt 引导层，塑造风格与取舍且不设硬阻断；下层为三道斜切翡翠玻璃门禁（01 卫生、02 告警、03 红线），依次将断链、exit 0 告警与归档目录违规折向 exit ≠ 0 当场阻断，合规变更直通合入。" width="900" height="490" />
  <img class="ag-img-dark" src="./images/illustration-rule-layers-dark.svg" alt="双层规则架构图：上层虚线柔性波浪为 Prompt 引导层，塑造风格与取舍且不设硬阻断；下层为三道斜切翡翠玻璃门禁（01 卫生、02 告警、03 红线），依次将断链、exit 0 告警与归档目录违规折向 exit ≠ 0 当场阻断，合规变更直通合入。" width="900" height="490" />
</div>

上层的 `CLAUDE.md` 或 `AGENTS.md` 刻意保持精简，最好压在 100 行以内。它只交代仓库结构、测试怎么跑、命名习惯，以及那些人工评审时会说“这里我更倾向写法 A”的设计偏好。

下层是确定性门禁：挂在 `pre-commit`、agent 验证包装脚本或 CI 里的小程序，一旦触发红线就直接返回非零退出码。门禁不关心当前是第 2 轮还是第 60 轮，也不关心上下文被压缩过几次，每次只看真实的 git diff 和命令输出。

如果这周你想清理自家仓库的 `CLAUDE.md` 或 `AGENTS.md`，把里面的每一条拿下面三个问题过一遍就行：

```mermaid
flowchart LR
    Rule[CLAUDE.md / AGENTS.md 里的一条规则] --> Q1{能写成脚本的 True/False 断言吗？}
    Q1 -->|不能：涉及审美或架构权衡| Keep[留在 System Prompt]
    Q1 -->|能| Q2{违背后果严重或容易静默漏过吗？}
    Q2 -->|否：轻微风格偏好| Keep
    Q2 -->|是| Q3{长会话或压缩后会忘吗？}
    Q3 -->|会| Gate[下沉为确定性门禁：exit != 0]
    Q3 -->|不会| Warn[CI 告警 / 可选门禁]
```

实际筛下来，膨胀的规则文件里几乎所有“严禁……”“绝不能……”的句子，最后都该挪进下层门禁。

- **留在 Prompt 文件里：** 模块划分口味、API 命名习惯、注释风格、同类依赖库的倾向选择，以及业务领域术语。
- **下沉成确定性门禁：** 受保护目录防误改、本地文档断链检查、禁用危险模式（`eval`、命令注入、硬编码密钥）、返回 `exit 0` 的构建告警，以及触及高影响面配置时强制升级全量测试。

## 47 行零依赖脚本，今天就能放进仓库

把规则从自然语言迁到门禁，不需要先上任何重型框架。下面这段脚本只用 Python 标准库，专门盯住团队最常写进 `AGENTS.md` 却最容易漏掉的两条红线：（1）禁止修改受保护路径；（2）改动的 Markdown 里不能出现坏掉的本地相对链接。

```python
#!/usr/bin/env python3
"""Minimal deterministic gate: protected paths + local Markdown link check."""
from __future__ import annotations

import fnmatch
import re
import subprocess
import sys
from pathlib import Path

PROTECTED_GLOBS = ("docs/archive/*", ".github/workflows/*")
LINK_RE = re.compile(r"!?\[[^\]]*\]\(([^)]+)\)")


def staged_files() -> list[str]:
    out = subprocess.check_output(
        ["git", "diff", "--cached", "--name-only", "--diff-filter=ACMR"],
        text=True,
    )
    return [line.strip() for line in out.splitlines() if line.strip()]


def main() -> int:
    failures: list[str] = []
    for rel in staged_files():
        if any(fnmatch.fnmatch(rel, pat) for pat in PROTECTED_GLOBS):
            failures.append(f"protected path modified: {rel}")
        if rel.endswith(".md") and Path(rel).is_file():
            text = Path(rel).read_text(encoding="utf-8")
            text = re.sub(r"```[\s\S]*?```", "", text)
            for target in LINK_RE.findall(text):
                clean = target.split("#", 1)[0].strip()
                if not clean or clean.startswith(("http://", "https://", "mailto:", "/")):
                    continue
                resolved = (Path(rel).parent / clean).resolve()
                if not resolved.exists():
                    failures.append(f"broken relative link in {rel}: {target}")
    if failures:
        for item in failures:
            print(f"GATE FAIL: {item}", file=sys.stderr)
        return 1
    print("GATE PASS")
    return 0


if __name__ == "__main__":
    sys.exit(main())
```

把脚本挂进 `.git/hooks/pre-commit` 或 CI，然后顺手把 `AGENTS.md` 里对应的那几句警告删掉。提示词立刻变薄、更容易被模型读进去，而真正要守的底线再也不会靠记忆力硬撑。

如果想看这套思路在完整工程里怎么拆解，我们的开源验证层 [Agateon Forge（`v0.5.25`）](https://github.com/agateon/forge/releases/tag/v0.5.25) 把这类检查拆成了零依赖的独立 Python 模块——比如负责断链、过期声明与契约标记扫描的 [`hygiene_check.py`](https://github.com/agateon/forge/blob/v0.5.25/runtime/scripts/hygiene_check.py)，以及负责剥离 ANSI 转义序列、拦截静默告警并升级高影响面校验的 [`verify_signals.py`](https://github.com/agateon/forge/blob/v0.5.25/runtime/scripts/forge_lib/verify_signals.py)。两份代码都是 MIT 协议，直接点开就能对照参考。

## 仍然悬而未决的边界

把二元红线下沉到门禁，能堵住静默漂移，但解决不了所有问题。有四处局限得提前说清。

第一，确定性门禁判不了抽象干不干净、变量名会不会误导同事，也判不了这次改动到底解没解决用户的真实诉求。这些依然要靠精简的 Prompt、覆盖真实行为的测试，以及独立评审去兜底。

第二，门禁本身有维护成本。要是把每一条小偏好都写成硬阻断脚本，人和 agent 一半时间都会耗在应付误报上，最后大家只会顺手加 `--no-verify` 绕开。只有当漏过一次的代价明显大于多跑一轮修复时，一条门禁才值回票价。

第三，上面那段 47 行示例为了保持简短，直接用了 `fnmatch`，它在处理带 `**/` 前缀的 monorepo 根目录匹配时有边界坑（生产级的检查器如 `hygiene_check.py` 会把 glob 显式编译成正则来规避这一点）。

最后，我们手上并没有覆盖主流前沿模型和不同上下文长度的受控衰减基准数据。本文的判断来自真实长会话里反复碰到的失守案例，以及概率性注意力与确定性脚本执行之间的结构差异。

如果你们仓库的 `CLAUDE.md` 或 `AGENTS.md` 已经超过 150 行，不妨今天就挑出三条“今晚 agent 破了最要命”的规则：从 Markdown 里删掉，写成返回非零退出码的脚本，让 Prompt 回到它真正拿手的引导工作上。

## 延伸阅读

- [别让上下文压缩把约束压没了：长程 Agent 会话的受保护条款与证据锚点保真](/zh/blog/20261228/post-01-context-compaction-without-amnesia)
- [Exit Code 0 不等于没出事：给 AI 编码流水线加上告警门禁与高影响面不变式](/zh/blog/20261229/post-01-exit-code-zero-isnt-green)
- [你的 agent 工作流的「空转开关」：声明了却没人读的配置](/zh/blog/20261009/post-01-the-switches-nobody-reads)
- [Agateon Forge `v0.5.25`（MIT）](https://github.com/agateon/forge/releases/tag/v0.5.25)
