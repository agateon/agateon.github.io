---
title: "Context Compaction Without Amnesia: Preserving Hard Constraints Across Long Agent Runs"
date: 2026-12-28
description: "Why free-form LLM compaction silently drops hard rules and evidence refs — and a two-bucket manifest plus 30-line deterministic verifier you can add to any agent loop."
tags:
  - context-management
  - autonomous-agents
  - reliability
  - verification
---

![Cover: Context compaction without amnesia](./images/cover.svg)

Run a coding agent for forty turns on a real release fix and sooner or later your harness hits the context ceiling and compacts the transcript. The summary looks clean and reassuring, the loop keeps going, and ten minutes later the agent cheerfully violates a hard constraint you gave it two hours ago.

Nothing crashed. The summarizer simply decided that your negative constraint — "leave existing Git tags untouched" or "do not edit `docs/design-0.18/**`" — was minor detail compared to the three stack traces that happened twenty turns later.

**TL;DR:** Stop asking an LLM summarizer to protect deterministic invariants. Split your compacted context into two explicit buckets: a **compressible narrative summary** for chatter and dead ends, and a **pinned manifest** (`protected_clauses` + `evidence_refs`) that bypasses prose summarization completely and is verified verbatim by a deterministic check before the next turn executes. You can drop this guard into any agent loop in 30 lines of Python.

---

## How prose compaction quietly deletes your rules

I caught this the hard way late one evening while watching a multi-hour remediation session wrap up a release. Somewhere around turn 40, the session crossed its compaction threshold. The harness condensed the transcript into a crisp summary — "finished API fix, moving on to release packaging and cleanup" — and resumed.

Two tool calls later, the agent prepared to re-tag the release commit.

At turn 2, we had explicitly told it not to touch existing Git tags and not to modify the older design docs directory. Neither sentence survived compaction. The summary wasn't hallucinated or sloppy; it was doing exactly what prose summarization is trained to do, which is keep the main narrative arc and shave off edge conditions.

That is the structural problem with treating a long agent transcript as plain text. A session mixes two completely different kinds of information. Most of the tokens are **ephemeral process**: grep output, failed test logs, exploratory file reads, and dead-end hypotheses. A tiny fraction of the tokens are **load-bearing state**: hard "do not touch" boundaries, acceptance invariants, and exact artifact paths or commit SHAs (`evidenceRef`s) that downstream verification depends on.

When both go through the same free-form summarizer, the model compresses them with the same lossy brush. And because the resulting summary still reads fluently, neither the agent nor the human notices the deletion until a side effect lands.

## Why "just write a stricter summary prompt" fails

Our first attempt to fix this was the obvious one. We rewrote the compaction prompt in capital letters: *NEVER drop user constraints, negative rules, protected file paths, version pins, or evidence references.*

It worked three times in a row. On the fourth run, with a heavier tool-output tail, the model paraphrased a strict path exclusion into "respect legacy docs" and dropped the exact SHA of a verification report.

Paraphrasing a constraint is almost as dangerous as deleting it. "Keep `private: true` in `package.json` and leave tag `v0.1.4` untouched" is checkable. "Maintain release metadata constraints" is mush — an agent reading that after compaction has no idea which field or tag is off-limits.

Asking a probabilistic summarizer to enforce a zero-loss invariant is a category error. You don't need a smarter summary prompt; you need a boundary where load-bearing state never enters the lossy compressor in the first place.

## Two-bucket compaction with a deterministic gate

The fix is straightforward: separate **what may be summarized** from **what must survive verbatim**, then run a mechanical check on the compacted payload before the agent gets its next turn.

![Before and after: lossy prose compaction vs two-bucket compaction with pinned clauses and deterministic verification](./images/illustration-compaction-guard.svg)

Here is the compaction flow between turns:

```mermaid
flowchart LR
    T[Long Session Transcript] --> S[Split State]
    S --> N[Narrative & Tool Chatter]
    S --> P[Pinned Manifest: protected_clauses + evidence_refs]
    N --> LLM[Lossy LLM Summarizer]
    LLM --> M[Merge Compacted Context]
    P -->|Verbatim Bypass| M
    M --> V{Deterministic Verifier}
    V -->|100% Exact Match| Next[Resume Next Agent Turn]
    V -->|Missing Clause or Ref| Fail[Reject Compaction / Re-inject Verbatim]
```

Three design choices make this hold up under long runs:

1. **Maintain a tiny structured manifest alongside the transcript.** Whenever the user states a hard constraint ("do not push to `main`", "leave existing tags untouched", "keep schema backwards-compatible") or a milestone produces a verifiable artifact (`evidence_ref` such as a report path, test receipt, or commit SHA), append it to a small JSON list with stable IDs. Keep it short — ten to twenty entries, not a second transcript.
2. **Bypass the summarizer for the manifest.** Feed only the narrative history and tool chatter to the LLM summarizer. Never ask the summarizer to rewrite, merge, or "clean up" the `protected_clauses` or `evidence_refs` arrays. Re-attach them verbatim in a dedicated block at the top of the compacted prompt.
3. **Gate resumption on a deterministic verifier.** Before the compacted context is sent to the model for the next turn, run a plain code check confirming that every active clause string and every active `evidence_ref` appears verbatim inside the assembled prompt, and that the overall prompt actually shrank.

## A 30-line verifier you can drop into any loop

You don't need a framework to enforce this. Whether you run a custom Python loop, an MCP wrapper, or a pre-compaction hook around an existing CLI harness, the verifier is pure string and set logic:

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
    """Return a list of violations; empty list means safe to resume."""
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

If `verify_compaction(...)` returns any error, the harness does not resume the agent on the broken context. For missing entries, it either fails closed or programmatically re-appends the verbatim pinned block and re-runs the check.

We wired this exact two-bucket contract into our reused-session compaction tests and audited real multi-step continuations. In our latest verification run, compaction cut total transcript length by **58.61%** (dropping over half the narrative and tool-output bulk) while preserving **100%** of `protected_clauses` and `evidence_refs` verbatim — and the resumed session continued citing the exact codename, artifact path, and boundary clauses without drift.

Notice what that number actually tells you: you don't have to trade safety for compression ratio. Hard constraints and artifact anchors are usually a few hundred bytes; the bloat is almost always raw tool logs and superseded diffs.

## Five-minute audit for your own agent harness

If you run long agent sessions today, you can check whether your setup has compaction amnesia in one synthetic test:

- **Seed two canary constraints in turn 1.** Give your agent one negative file/Git rule (for example, `DO_NOT_TOUCH: legacy/schema.sql`) and one exact artifact identifier (for example, `EVIDENCE_REF: report-20261228-alpha`).
- **Force a compaction.** Run enough exploratory tool calls to cross your harness's compaction trigger, or invoke its manual `/compact` command.
- **Inspect the compacted prompt directly.** Do not ask the agent "do you remember the rules?" — models will bluff or infer from workspace files. Check whether the exact literal strings still exist in the compacted context payload.
- **Check cross-session handoffs too.** If your workflow hands work from one session or model harness to another, pass the same pinned manifest as a structured input rather than a prose "handoff summary" written by the outgoing model.

## What's still open

Two-bucket compaction stops silent rule deletion, but it does not solve two harder problems.

First, **who decides what gets promoted into `protected_clauses`?** Explicit user rules at turn 1 are easy to capture. Implicit constraints discovered at turn 25 — like a subtle migration ordering rule uncovered while reading a database helper — are much harder. If you promote every observation into the pinned manifest, the manifest bloats and defeats compaction; if you promote too few, mid-session discoveries still go through the lossy summarizer. Right now, our cleanest compromise is requiring explicit structured tags for user constraints, scope exclusions, and verified artifact refs, while letting an automated check cap manifest size.

Second, **verbatim survival is not the same as behavioral compliance.** Guaranteeing that `"leave existing tags untouched"` is still present in the prompt after compaction eliminates amnesia, not disobedience. Under a noisy tool trace or a tempting shortcut, an agent can still read a pinned rule and ignore it. That is why context compaction guards pair with hard execution boundaries — like [split-privilege CI](/blog/20261227/post-01-split-privilege-ci-for-autonomous-agents) and [independent review](/blog/20260907/post-01-no-agent-grades-its-own-homework) — rather than replacing them.

Compress the story, never the contract.
