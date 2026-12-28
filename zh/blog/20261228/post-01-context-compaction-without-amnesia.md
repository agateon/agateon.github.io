---
title: "别让上下文压缩把约束压没了：长程 Agent 会话的受保护条款与证据锚点保真"
date: 2026-12-28
description: "为什么自由文本摘要压缩会悄悄抹掉硬约束和证据引用，以及一套可直接放进任何 Agent 循环的双桶清单与 30 行确定性校验方案。"
tags:
  - context-management
  - autonomous-agents
  - reliability
  - verification
---

![封面：别让上下文压缩把约束压没了](./images/cover.svg)

把一个 coding agent 放到真实发布修复任务里连跑四十轮，迟早会撞到上下文上限并触发自动压缩。压缩出来的摘要看着干净利落，循环接着往下跑，十分钟后它却顺手破了你两小时前定下的红线。

全程没有报错。摘要模型只是觉得，比起后面二十轮里那三坨报错堆栈，你开头随口提的一句“别动已有 Git tag”或者“别碰 `docs/design-0.18/**`”显得没那么重要，于是顺手省掉了。

**TL;DR：** 别指望靠大模型自由摘要来守住确定性红线。把压缩后的上下文明确拆成两桶：一桶是**可压缩的过程摘要**（闲聊、试错、工具输出），另一桶是**钉死透传的受保护清单**（`protected_clauses` + `evidence_refs`），完全绕过自由摘要原样注入，并在下一轮开始前用 30 行确定性代码做逐字核验。这套护栏不绑任何框架，塞进你现有的 agent 循环就能用。

---

## 自由文本压缩是怎么悄悄删掉红线的

这个坑是我们自己踩出来的。那天晚上盯着一个跑了好几个小时的发布收口会话，大概在第 40 轮左右，会话触发了上下文压缩。Harness 把前面的对话压成了一段挺像样的总结——“已完成接口修复，进入发布打包与收尾阶段”——然后无缝续跑。

两步工具调用之后，agent 准备重新打发布 tag。

明明在第 2 轮我们就明确交代过：已有的 Git tag 一个都别动，旧版设计文档目录也别碰。结果这两条在压缩后全没影了。那份摘要谈不上瞎编，也算不上偷懒，它只是忠实执行了文本摘要模型最擅长的事——保住主线剧情，削掉边角条件。

问题出在把长会话当成一坨同质纯文本。真实会话里混着两种完全不同的东西：绝大部分 token 是**一次性过程废料**——grep 输出、失败日志、探索性读文件、走不通的岔路；真正只有几百字节的，是**承重状态**——不能踩的边界禁令、验收不变式，以及后续校验强依赖的文件路径和 commit SHA（`evidenceRef`）。

两者一起塞进同一个有损摘要器，模型就会拿同一把剪刀去修剪。更麻烦的是，压完的文本照样通顺，人和 agent 都察觉不到丢了东西，直到副作用落到仓库里才发现。

## 为什么“把摘要提示词写严一点”不管用

我们最早的念头也特别朴素：把压缩 prompt 改成全大写严厉警告——*绝不许遗漏用户约束、负面禁令、受保护路径、版本锁定或证据引用*。

前三次真管用了。第四次工具输出偏长，模型把一条精确的路径禁令改写成了“尊重旧版文档”，顺手还把验收报告的 SHA 摘要给吞了。

把硬约束改写成模糊总结，破坏力和直接删掉差不多。“保持 `package.json` 的 `private: true` 且不改动 `v0.1.4` tag”是可核验的；“遵守发布元数据限制”则是一团浆糊——压缩后接手的 agent 压根不知道到底哪个字段、哪个 tag 不能碰。

让概率型摘要模型去保证零丢失不变式，本质上是用错了工具。你要的不是更严厉的提示词，而是一道结构边界：让承重状态从一开始就别进有损压缩通道。

## 双桶压缩 + 确定性门禁

解法很直接：把**允许压缩的内容**和**必须逐字存活的内容**分开处理，再在下一轮恢复前用代码把关。

![对比图：传统有损文本压缩丢失硬约束与证据引用，双桶压缩通过原样透传清单加确定性校验保证零丢失](./images/illustration-compaction-guard.svg)

轮次之间的压缩流转长这样：

```mermaid
flowchart LR
    T[长会话原始记录] --> S[状态分桶]
    S --> N[过程讨论与工具日志]
    S --> P[钉死清单: protected_clauses + evidence_refs]
    N --> LLM[有损 LLM 摘要器]
    LLM --> M[拼装压缩后上下文]
    P -->|原样透传不进摘要| M
    M --> V{确定性保真校验}
    V -->|100% 逐字命中| Next[恢复下一轮执行]
    V -->|缺失条款或引用| Fail[拦截压缩 / 强制补回原样清单]
```

撑住这套边界的就三条规则：

1. **在会话旁维护一份极小的结构化清单。** 只要用户给了硬约束（比如“别直推 `main`”“别动已有 tag”“保持接口向后兼容”），或者阶段性产出了一份可核验的证据引用（`evidence_ref`，比如报告路径、测试回执、commit SHA），就带固定 ID 记进 JSON 列表。清单必须克制，通常十到二十条封顶，别写成第二份聊天记录。
2. **清单完全绕过摘要模型。** 只把过程讨论和工具输出喂给 LLM 压缩；绝不让摘要器去改写、合并或“润色” `protected_clauses` 和 `evidence_refs`。拼装新上下文时，把这份清单原封不动挂在固定区块里。
3. **恢复执行前跑确定性校验。** 压缩后的 prompt 发给模型之前，先过一遍纯代码检查：每条激活约束、每个 `evidence_ref` 是否原字不动出现在拼装结果里，同时确认整体字符数确实压下来了。

## 30 行就能塞进任何循环的校验脚本

这套检查不需要引入重框架。不管你是自研 Python 循环、MCP 包装层，还是在现有 CLI harness 外面包一层 hook，核心就是几十行字符串和集合校验：

```python
from dataclasses import dataclass
from typing import Sequence

@dataclass(frozen=True)
class PinnedManifest:
    protected_clauses: Sequence[str]
    evidence_refs: Sequence[str]

def verify_compaction(
    before_text: str,
    compacted_text: str,
    manifest: PinnedManifest,
    max_ratio: float = 0.75,
) -> list[str]:
    """返回违规列表；返回空列表才允许继续下一轮。"""
    errors: list[str] = []

    if len(before_text) > 0:
        ratio = len(compacted_text) / len(before_text)
        if ratio > max_ratio:
            errors.append(f"compaction too weak: kept {ratio:.1%} of chars")

    for clause in manifest.protected_clauses:
        if clause not in compacted_text:
            errors.append(f"missing protected clause: {clause!r}")

    for ref in manifest.evidence_refs:
        if ref not in compacted_text:
            errors.append(f"missing evidence_ref: {ref!r}")

    return errors
```

只要 `verify_compaction(...)` 返回非空列表，harness 就绝不能拿这份残缺上下文继续跑——要么直接熔断报错，要么程序自动补回原样清单后重跑校验。

我们把这套双桶契约接进了复用会话压缩测试，拿真实的多步续跑做了审计。最近一轮实测里，压缩把总字符数砍掉了 **58.61%**（超过一半的冗余对话和工具输出被清掉），同时 `protected_clauses` 和 `evidence_refs` 的逐字保留率是 **100%**；压缩后续跑的会话依然准确引用了任务代号、产出路径和全部边界条款，没有跑偏。

这组数字说明一件事：安全保真和压缩率并不打架。真正占地方的永远是工具日志和过期 diff，硬约束和证据锚点加起来往往就几百字节。

## 五分钟自查你的 Agent 会话会不会“失忆”

如果你现在就在跑长程 agent 会话，用一个极小的金丝雀测试就能摸清家底：

- **第 1 轮埋两条哨兵规则。** 一条负面路径或 Git 禁令（例如 `DO_NOT_TOUCH: legacy/schema.sql`），一条精确产出编号（例如 `EVIDENCE_REF: report-20261228-alpha`）。
- **主动触发一次压缩。** 跑几轮大输出工具调用越过压缩阈值，或者直接执行 harness 的 `/compact`。
- **直接看压缩后的原始 payload。** 别去问 agent “你还记得规则吗”——模型会顺着你的话猜，或者临时去翻工作区文件。直接检查那两串字面量是不是还完好躺在压缩后的上下文里。
- **顺便查跨会话交接。** 如果你的流程会把任务从旧会话或一个模型 harness 交接给另一个，别只传旧模型写的一段“交接总结”，把同一份结构化清单一起透传过去。

## 还有哪些问题没彻底解决

双桶压缩堵住了静默删规则的洞，但还有两道坎摆在前面。

第一，**谁来决定哪些话该进 `protected_clauses`？** 第 1 轮用户明说的禁令很好抓；但第 25 轮读数据库代码时才发现的隐性迁移顺序约束，就不容易自动入库。什么都钉进清单，清单自己就膨胀成新负担；钉得太少，中途冒出来的关键发现照样会被有损摘要吃掉。我们目前折中的做法，是只把显式标记的用户禁令、范围排除和已核验的证据引用自动入库，同时给清单设硬上限。

第二，**文字留住了，不代表模型一定听话。** 保证“别动已有 tag”在压缩后还稳稳写在 prompt 里，治的是失忆，治不了硬闯。面对嘈杂的工具输出或者看起来很省事的捷径，agent 照样可能明知故犯。所以上下文保真护栏必须和执行侧的硬边界配合着来——比如[分权 CI](/zh/blog/20261227/post-01-split-privilege-ci-for-autonomous-agents)和[独立评审](/zh/blog/20260907/post-01-no-agent-grades-its-own-homework)——它不能替代执行层门禁。

过程可以压缩，契约必须原样留存。
