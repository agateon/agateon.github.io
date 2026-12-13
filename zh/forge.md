---
title: Forge
description: 开源的目标驱动自主软件工程协议及工具。
---
# Forge

**目标驱动的自主软件工程。**

Forge 是面向软件仓库的独立开源协议与确定性工具，采用 MIT 许可证。它复用已有 AI 编程 Harness，将研发围绕可验证的工程目标组织起来，而不是停留于孤立的编码会话。

[GitHub 源码](https://github.com/agateon/forge) · [发行版本](https://github.com/agateon/forge/releases) · [接入指南](https://github.com/agateon/forge/blob/main/docs/ADOPTION-GUIDE.md)

## 已发布的工程基础

v0.4.8 提供基于 Git 的持久目标与任务状态、租约协调与恢复、独立上下文评审、验证门禁及受控集成。支持原生 CLI 和 Connector 执行路径，并提供 GitHub、Gitea 与共享 Bare Git 的接入方式。实际能力取决于 Harness、运行环境与授权。

## 工作原理

| 工程职责 | 承担者 |
| --- | --- |
| 意图理解、设计、实现及专业评价 | Harness 与合格智能资源 |
| 状态恢复、派发、协调及门禁 | Forge |
| 构建、观察、测试及制品托管 | 现有工程工具与基础设施 |
| 业务意图及必要授权 | 人 |

Forge 不替代编程 Agent，也不强制使用专有模型 API。没有经过验证的触发能力时，不承诺无人值守执行。

## 开始使用

请编程 Agent 接入固定版本的 Forge，针对仓库完成配置与就绪验证。具体环境、限制和升级方法见[正式接入指南](https://github.com/agateon/forge/blob/main/docs/ADOPTION-GUIDE.md)。

## 研发中：v0.5

[统一 v0.5 设计](https://github.com/agateon/forge/blob/main/docs/research/v0.5-unified-product-architecture.md) 面向专业能力组合、真实观察与改进、有界并行及多目标协同。它们是研发目标，不是当前发行版的已交付能力。

[研究与证据](/zh/research) 说明如何区分机制、实验与正式产品验收。
