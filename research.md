---
title: Research & Legacy
description: Historical technical lineage of Agateon engineering milestones and Forge research evidence.
---

# Research &amp; Legacy

Agateon's architecture evolved through three distinct historical phases before entering its next-generation rebuild. All historical commits, tags, releases, issues, pull requests, and engineering evidence are preserved read-only in the legacy archive repository:

- **Archive repository**: [`agateon/agateon-legacy`](https://github.com/agateon/agateon-legacy) *(Public, Read-Only Archive)*

> **Notice**: Historical versions and legacy `install.sh` scripts are archived strictly for technical reference and reproducibility. They are not supported as the current Agateon product.

## Current engineering research: Forge

[Forge](/forge) is independently released under the MIT license (see [GitHub Releases](https://github.com/agateon/forge/releases/latest) for the latest release and `RELEASE_POLICY.md`). Our research focuses on actual engineering outcomes — verification receipts, anti-self-review isolation, cross-platform determinism, and regression guards — rather than agent counts or automation ratios.

- [Unified v0.5 architecture](https://github.com/agateon/forge/blob/main/docs/research/v0.5-unified-product-architecture.md): unified `.agents/` state topology, bounded concurrency & artifact DAG, hard session isolation, deterministic warning/invariant gates, and single-goal neutral-`main` governance.
- [On-demand engineering execution](https://github.com/agateon/forge/blob/main/docs/research/on-demand-research-index.md): constrained intelligent nodes, native runners, evidence, and reusable engineering assets.
- [Empirical experiment archive](https://github.com/agateon/forge/tree/archive/v0.5-research-20261212): source identity counterexamples, regression discriminability, and original experimental records.

An experiment is not a production fix or formal product acceptance. See [Forge](/forge) for released capabilities and explicit boundaries.

## Historical Technical Lineage

### 1. Agent Orchestration Protocol — `v0.83.4` (2026-11-26)

- **Fixed reference**: [`v0.83.4`](https://github.com/agateon/agateon-legacy/releases/tag/v0.83.4) · Commit `746591da`
- **Role in lineage**: Final release of the classic P0–P8 Markdown card and gate orchestration protocol.
- **Core contributions**: Phase-gated workflows (requirements through release), machine-checkable gate scripts, role separation between executor and judge, version-controlled Markdown state, and cross-harness compatibility fixes (including DSH 0.2.x).

### 2. Stateful Control-Plane Runtime — `v0.90.0` (2026-12-03)

- **Fixed reference**: [`v0.90.0`](https://github.com/agateon/agateon-legacy/releases/tag/v0.90.0) · Branch `release/v0.90` · Commit `9e33fbed`
- **Role in lineage**: Transition from pure file-based protocol cards to a stateful local control-plane runtime.
- **Core contributions**: SQLite-backed state management, CmdStream liveness and idle/loop detection, four-state verification verdicts (`PASS` / `FAIL` / `UNKNOWN` / `NEEDS_HUMAN_DECISION`), explicit semantic reviewer boundaries, and unified CLI/API/MCP entry exploration.

### 3. Next-Architecture Engineering Pre-Research — `vpre1` (2026-12-05)

- **Fixed reference**: [`669ad7f1`](https://github.com/agateon/agateon-legacy/tree/669ad7f11dc29ad57ab85db95803410a0cbf9081) (`main`) · `ecdf66ab` (`dev/auto-dev`)
- **Role in lineage**: Clean-slate engineering pre-research validating security isolation, verifiable contracts, and autonomous development mechanics prior to the generational reset.
- **Core contributions**:
  - Provenance-tagged `OutcomeContract` and tiered verification (`Tier 1` deterministic checks + fresh-context review).
  - `ActionGrant` HMAC budgets, `Pre-Action Gate`, Linux `unshare` OS sandbox positive/negative probes, and controlled write-back for Git and non-Git workspaces.
  - **AutoDev Protocol v7.0** (`.agents/`), the project-agnostic autonomous development state machine and deterministic gate scripts that evolved into the independently released **Agateon Forge**.
