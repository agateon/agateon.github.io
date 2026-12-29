---
title: 研究与历史谱系
description: Agateon 历史技术演进、固定版本归档与 Forge 工程实证。
---

# 研究与历史谱系

在正式启动新世代重建之前，Agateon 经历了三个清晰的历史工程阶段。全部历史提交、分支、Tag、Release、附件、Issues、PR 与验收证据均完整保留在只读历史归档仓库中：

- **历史归档仓库**：[`agateon/agateon-legacy`](https://github.com/agateon/agateon-legacy) *（公开、只读归档）*

> **说明**：历史版本及早期安装脚本仅用于技术研究与追溯，不再作为当前正式产品维护或推荐安装。

## 当前工程研究：Forge

[Forge](/zh/forge) 已作为独立 MIT 开源工程正式发布（最新发行版本与发布策略见 [GitHub Releases](https://github.com/agateon/forge/releases/latest)）。研究围绕真实工程效果——确定性回执、硬会话防自审、跨平台确定性与高影响面防回归——而不是 Agent 数量或自动化比例展开。

- [统一 v0.5 架构](https://github.com/agateon/forge/blob/main/docs/research/v0.5-unified-product-architecture.md)：统一 `.agents/` 状态拓扑、有界并发与产物 DAG、防自审硬隔离、告警/不变式门禁与单目标中立主分支治理。
- [按需工程执行研究](https://github.com/agateon/forge/blob/main/docs/research/on-demand-research-index.md)：受限智能节点、原生 Runner、证据与可复用工程资产。
- [真实实验档案](https://github.com/agateon/forge/tree/archive/v0.5-research-20261212)：安装来源一致性反例、回归判据与原始实验记录。

实验结果不等于产品已修复或正式验收。查看 [Forge 产品页面](/zh/forge) 了解已发布能力与明确工程边界。

## 历史技术发展历程

### 1. 经典编排协议（Agent Orchestration Protocol）— `v0.83.4`（2026-11-26）

- **固定版本引用**：[`v0.83.4`](https://github.com/agateon/agateon-legacy/releases/tag/v0.83.4) · 提交 `746591da`
- **历史定位**：经典 P0–P8 阶段门禁编排协议的最终发布版本。
- **核心成果**：围绕需求到发布的阶段门禁、机器可校验 Gate 脚本、执行者与裁判角色隔离、基于版本控制 Markdown 的崩溃可恢复状态，以及多 Harness 兼容适配（含 DSH 0.2.x 修复）。

### 2. 有状态控制面运行时（Stateful Control-Plane Runtime）— `v0.90.0`（2026-12-03）

- **固定版本引用**：[`v0.90.0`](https://github.com/agateon/agateon-legacy/releases/tag/v0.90.0) · 分支 `release/v0.90` · 提交 `9e33fbed`
- **历史定位**：从纯文件协议卡片向本地有状态控制面运行时的关键演进版本。
- **核心成果**：SQLite 状态持久化、CmdStream 存活与重复空转检测、四态验收裁决（`PASS` / `FAIL` / `UNKNOWN` / `NEEDS_HUMAN_DECISION`）、清晰的语义复核边界与多入口运行时探索。

### 3. 新架构工程预研（`vpre1` · 2026-12-05）

- **固定版本引用**：[`669ad7f1`](https://github.com/agateon/agateon-legacy/tree/669ad7f11dc29ad57ab85db95803410a0cbf9081)（`main`）· `ecdf66ab`（`dev/auto-dev`）
- **历史定位**：断代重建前的核心机制与安全边界工程预研。
- **核心成果**：
  - 带条款来源标注的 `OutcomeContract` 与分级验证机制（确定性校验 + 隔离上下文复核）。
  - `ActionGrant` HMAC 原子预算、`Pre-Action Gate`、Linux `unshare` 沙箱正反向实测探针，以及面向 Git 与非 Git 工作区的受控写回机制。
  - **AutoDev Protocol v7.0**（`.agents/`）——项目无关的自主研发状态机与确定性门禁脚本，现已演进并独立发布为 **Agateon Forge**。
