---
title: 研究与历史谱系
description: Agateon 历史技术演进与固定版本工程归档。
---

# 研究与历史谱系

在正式启动新世代重建之前，Agateon 经历了三个清晰的历史工程阶段。全部历史提交、分支、Tag、Release、附件、Issues、PR 与验收证据均完整保留在只读历史归档仓库中：

- **历史归档仓库**：[`agateon/agateon-legacy`](https://github.com/agateon/agateon-legacy) *（公开、只读归档）*

> **说明**：历史版本及早期安装脚本仅用于技术研究与追溯，不再作为当前正式产品维护或推荐安装。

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
  - **AutoDev Protocol v7.0**（`.agents/`）——项目无关的自主研发状态机与确定性门禁脚本，也是未来独立项目 **Agateon Forge** 的核心工程来源。
