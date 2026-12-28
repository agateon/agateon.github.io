---
title: "Why We Split Our Agent Stack in Two: Zero-Daemon Verification vs. Stateful Collaboration"
date: 2026-12-28
description: "Why cramming repo-side verification gates and multi-session collaboration into one tool breaks both — and a concrete rule for what belongs in Git files vs. a local database."
tags:
  - architecture
  - ai-agents
  - verification
  - opensource
---

![Cover: Why we split our agent stack in two](./images/cover-two-planes.svg)

You start building agent infrastructure with a handful of Markdown rules and a verification script checked into Git. Six months later you want mobile approvals, safe undo that won't wipe out human edits, and project-scoped memory across sessions — and suddenly your zero-dependency repo tool wants to turn into a background daemon with a database.

Try to keep both inside one repository and the two halves start sabotaging each other.

**TL;DR:** Any serious AI engineering stack eventually splits along one fault line: **verification** wants to be stateless, zero-daemon, and runnable inside CI or an air-gapped Git repo, while **collaboration** wants a stateful control plane (local SQLite WAL, inbox approvals, content-hashed undo, cross-harness memory). We hit that wall firsthand and split the early single-repo `agateon-legacy` (`v0.64.0`) into two focused systems: [**Agateon Forge**](https://agateon.com/forge) (MIT open-source, zero-daemon Git-native verification protocol) and [**Agateon**](https://agateon.com/product) (a local-first multi-agent collaboration control plane in private development). Below is the boundary rule and storage matrix you can apply to your own stack.

---

## Where the single-repo design broke

When we wrote our [original introduction post](/blog/20260827/post-02-agateon-intro) back in August, we were proud of one constraint above all others: *no runtime, no daemon, all state in version-controlled Markdown.*

For single-repo verification gates, that constraint was magic. You could drop it into a repository, run a gate script in GitHub Actions or on an offline machine, and audit every decision in `git log`.

Then we started using it for real multi-session work where a human steps away, checks progress on a phone, approves a bounded diff, or hands a task from one coding agent harness to another.

I still remember the afternoon it stopped feeling clean. We were trying to model an interactive approval queue and cross-session memory inside Git-tracked Markdown files. Every tiny state tick created noisy commits or dirty working trees; concurrent agent sessions collided on the same state file; and checking "what needs my approval right now across three repos" meant parsing YAML out of three separate Git checkouts.

Our first reaction was to add a small local service right inside the protocol repo. We dropped that idea within a week. The moment a verification protocol requires a running daemon or a database, you can no longer drop it cleanly into a plain CI runner, a bare Git receive hook, or an air-gapped build environment.

## The fault line: verification plane vs. collaboration plane

The mistake wasn't choosing Git files, and it wasn't wanting a local database. The mistake was pretending those two workloads share the same trust and lifecycle requirements.

![Architecture split: stateless Git-native verification plane vs stateful local-first collaboration control plane](./images/illustration-two-planes.svg)

Here is how the two planes interact without tangling their dependencies:

```mermaid
flowchart TB
    subgraph CP[Collaboration Control Plane · Stateful]
        UI[Desktop / Mobile Inbox Approval]
        DB[(Local SQLite WAL · Memory & ChangeSets)]
        H[Coding Harnesses · Pi / OpenCode / Claude / Codex]
        UI --> DB
        DB <--> H
    end

    subgraph VP[Verification & Delivery Plane · Zero-Daemon]
        G[Git-Native Gates · Forge Protocol]
        CI[Split-Privilege CI / Bare Git Hook]
        G --> CI
    end

    H -->|Propose candidate branch & evidence| G
    CI -->|Verified CAS push to main| Repo[(Protected Git Repository)]
```

Look at why the boundary has to be one-way at commit time:

- **The collaboration plane proposes and coordinates.** It holds mutable, high-churn operational state: which session is active, what compacted context carries forward ([*Context Compaction Without Amnesia*](/blog/20261228/post-01-context-compaction-without-amnesia)), which file edits are waiting for a human tap, and how to roll back an agent patch without clobbering a human edit.
- **The verification plane independently checks and seals.** It assumes nothing about how the candidate branch was produced. It runs strictly from repository files, Git objects, and exit codes — whether invoked by a human locally, by a control plane, or inside [split-privilege CI](/blog/20261227/post-01-split-privilege-ci-for-autonomous-agents).

## A storage matrix you can steal: Git files vs. local database

If you are designing your own agent tooling, you don't need to guess where a piece of state belongs. Map each piece of state against these five rows:

| State type | Put in Git files / Refs | Put in local DB (SQLite WAL) | Why |
| --- | --- | --- | --- |
| Verification receipts & release manifests | **Yes** | No | Must travel with the repo and be auditable in CI or air-gapped environments |
| Branch leases & writeback locks | **Yes** (Git ref CAS) | No | Enforced atomically at the Git server without an external coordinator |
| Multi-repo inbox & approval queues | No | **Yes** | High-churn UI state shouldn't pollute `git log` or fight working trees |
| Cross-session memory & knowledge index | No | **Yes** | Needs project-scoped queries, backup/restore, and zero cross-project leaks |
| Pending ChangeSets & CAS undo history | No | **Yes** | Needs transactional apply/conflict/undo before anything becomes a commit |

The rule of thumb is simple: **if CI or a reviewer needs to verify it after the fact, anchor it in Git; if a human or agent needs to query, approve, or roll it back live, put it in a transactional local store.**

## What changed for Agateon and Forge

To avoid any confusion for readers arriving from our earlier 2026-08 through 2026-11 posts (which described the pre-split `agateon-legacy` `v0.64.0` setup):

- **Agateon Forge** ([`agateon/forge`](https://github.com/agateon/forge), MIT, currently at [`v0.5.16`](https://github.com/agateon/forge/releases/tag/v0.5.16)) is the direct open-source successor to the zero-daemon verification protocol. It runs with zero runtime daemon, works offline and in CI, and ships Git-native CAS leases, warning gates, and split-privilege writeback templates. See [`agateon.com/forge`](https://agateon.com/forge) for the current install commands.
- **Agateon** ([`agateon.com/product`](https://agateon.com/product), currently in private development) is the local-first multi-agent collaboration control plane built around desktop/mobile inbox approvals, bounded ChangeSet apply and undo, SQLite WAL persistence, and strictly project-scoped continuity across harnesses.

We have also added an architecture update notice at the top of our earlier `agateon-legacy` blog posts so no one accidentally runs an outdated `randomgitsrc/agateon` install script.

## What's still open

Splitting cleanly into two planes solved our dependency conflict, but it introduces a real integration tax we are still working through.

First, **keeping schemas aligned across two release cadences is extra discipline.** When the collaboration control plane generates a candidate branch and evidence bundle that Forge's CI gate expects to verify, any version drift between the two schemas turns into a false rejection. Right now we manage that by pinning Forge releases explicitly per repository rather than tracking a floating `main` branch.

Second, **teams adopting only one half still need clear off-ramps.** Most engineering teams reading this should start with the zero-daemon verification layer alone (whether Forge or their own CI scripts) and only introduce a stateful control plane once multi-session coordination and human approval latency actually become their bottleneck.

Keep your verifier small enough to audit in CI, and let your collaboration layer grow without dragging the gate down with it.
