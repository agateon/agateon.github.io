---
title: "More Rounds, More Noise: Why Parallel AI Review Beats Sequential Loops—and Where 2/3 Voting Breaks"
date: 2026-12-30
description: "arXiv:2603.16244 shows a second round of LLM review cuts F1 from 0.376 to 0.303 and adds 9 false alarms per real bug, while 3 parallel runs with 2/3 voting reach 0.393. We go one step further: deriving the 50% mathematical cliff where naive 2/3 voting suppresses rare critical bugs, and designing a two-tier parallel aggregator."
pillar: protocol
tags:
  - ai-review
  - verification
  - empirical-study
  - agent-architecture
---

# More Rounds, More Noise: Why Parallel AI Review Beats Sequential Loops—and Where 2/3 Voting Breaks

<div class="ag-theme-figure">
  <img class="ag-img-light" src="./images/cover-parallel-review.svg" alt="Comparison diagram: sequential two-round AI review (D-CCR-2b, N=30) loses accuracy (F1 drops from 0.376 to 0.303) as false alarms rise 62%, whereas three parallel independent reviews merged through a 2/3 majority gate reach F1 0.393." width="1200" height="630" />
  <img class="ag-img-dark" src="./images/cover-parallel-review-dark.svg" alt="Dark-mode comparison diagram contrasting sequential two-round AI review degradation (D-CCR-2b, F1 0.376 to 0.303 across N=30 artifacts, +62% false alarms) against three parallel independent reviews merged through a 2/3 majority gate (F1 0.393)." width="1200" height="630" />
</div>

**Abstract (TL;DR):** Engineering teams routinely run two or three sequential rounds of LLM review on code, specs, and pull requests under the assumption that extra passes catch more bugs. Controlled evidence from Song (2026, [arXiv:2603.16244](https://arxiv.org/abs/2603.16244)) across 30 artifacts and 150 injected errors shows the opposite: adding a second round drops overall F1 from `0.376` to `0.303` (`p < 0.001`) because round two adds roughly nine false alarms for every new real defect, whereas three parallel independent runs filtered by a `2/3` majority vote reach `0.393`. Going one step beyond the paper, we show that naive `2/3` voting has a sharp `50%` mathematical cliff—it crushes random hallucinations (`15% → 6.1%`), yet also cuts rare, subtle critical bugs in half (`20% → 10.4%`)—and present a two-tier parallel aggregator (`≥1/3` union with deterministic proof for criticals, `2/3` consensus for general findings) that resolves that trade-off.

## 1. The default assumption teams pay for—and what the controlled test found

Most teams that adopt LLM-assisted review follow a habit borrowed from human peer review. First, they separate the writer and the reviewer into clean sessions so the reviewer does not inherit the writer's blind spots—a practice we documented in [No agent grades its own homework](/blog/20260907/post-01-no-agent-grades-its-own-homework). Next, when a pull request or design document feels important, they add a second or third pass: let the reviewer ask follow-up questions, let the author answer, and ask the reviewer to inspect the artifact again.

In March 2026, Song Tae-Eun tested whether that second pass actually improves verification quality in [More Rounds, More Noise: Why Multi-Turn Review Fails to Improve Cross-Context Verification (arXiv:2603.16244)](https://arxiv.org/html/2603.16244v1). The study evaluated 30 artifacts spanning three realistic engineering formats—10 code files (`C1–C10`), 10 technical documents (`D1–D10`), and 10 presentation scripts (`S1–S10`)—with 5 ground-truth errors injected into each artifact (150 total defects across factual, consistency, context, recovery, and omission categories at three severity levels). Every session ran on Claude Opus 4.6 via isolated CLI invocations (`claude -p`) with default sampling parameters across 300 experimental units.

The experiment compared a single isolated pass (`CCR-1`) against three two-round protocols and a parallel majority-vote ensemble:

| Review Protocol | Round 2 Input | Findings / Artifact | True Positives | False Positives | Precision | Recall | F1 Score |
| :--- | :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| **3× Parallel Majority (`2/3` vote)** | None (3 independent runs) | — | — | — | — | — | **0.393** |
| **Single-Pass (`CCR-1`)** | None (baseline) | 9.3 | 2.64 | 5.23 | 0.297 | 0.529 | **0.376** |
| **2-Round Q&A (`D-CCR-2b`)** | Artifact + Q&A exchange | 15.2 | 3.03 | 8.47 | 0.204 | 0.607 | 0.303 |
| **2-Round Questions (`D-CCR-2a`)** | Artifact + Round 1 questions | 15.4 | 2.96 | 9.17 | 0.197 | 0.591 | 0.293 |
| **2-Round Fresh (`D-CCR-2c`)** | Artifact only (pooled) | 18.4 | 3.10 | 9.70 | 0.168 | 0.620 | 0.263 |

Every multi-turn configuration underperformed a single pass. Single-pass `CCR-1` won on **25 of 30 artifacts** and led across all three categories: code (`0.354` vs. `0.284` for `D-CCR-2b`), technical documents (`0.446` vs. `0.361`), and scripts (`0.328` vs. `0.265`). A three-round variant (`D-CCR-3b`) was tested in the 10-artifact pilot and dropped before the main run because its F1 fell further to `0.216` (compared with `0.270` for two rounds and `0.366` for one round in the same pilot).

<div class="ag-theme-figure">
  <img class="ag-img-light" src="./images/illustration-f1-noise.svg" alt="Two-panel quantitative chart from Song (2026, arXiv:2603.16244): left panel compares overall F1 scores (3x Parallel 2/3 vote 0.393, Single-Pass 0.376, 2-Round Q&A 0.303, 2-Round Fresh 0.263); right panel compares false positives per artifact (5.23 baseline vs 8.47 +62% and 9.70 +85%), with a footer highlighting the 1:9 Round 2 exchange rate." width="900" height="490" />
  <img class="ag-img-dark" src="./images/illustration-f1-noise-dark.svg" alt="Dark-mode two-panel quantitative chart from Song (2026, arXiv:2603.16244) plotting overall F1 scores and false positives per artifact across parallel, single-pass, and two-round review protocols." width="900" height="490" />
</div>

One detail in the table explains why teams keep falling for multi-round review: extra rounds do nudge recall upward (`0.529` to `0.607` in `D-CCR-2b`). If a team only checks whether round two spotted *something* new, it looks like extra diligence. Precision reveals the actual cost: moving from `CCR-1` to `D-CCR-2b` raises total findings by 63% (`9.3` to `15.2`), pushes false positives up 62% (`5.23` to `8.47`), and drags precision down from `0.297` to `0.204` (`p < 0.001`, Cohen's `d = -0.59`).

## 2. Two structural mechanisms behind sequential degradation

Why does the same model stay relatively disciplined in round one and turn noisy in round two, even inside a fresh session with helpful author clarifications? Song's paper isolates two mechanisms.

### Mechanism A: False positive pressure

Round one catches the clear, well-evidenced defects in an artifact. When round two asks the model to inspect the artifact again and surface additional issues, few real defects remain. Under instruction pressure to produce new findings, the model fills the quota with speculative edge cases, style nitpicks, and low-confidence warnings.

Table 3 of the paper puts an exact price on that second pass. In `D-CCR-2b`, round two discovers an average of **`0.37` new true positives** per artifact over its own `2.67` round-one baseline (Table 3) while adding **`3.24` new false positives**—an exchange rate of roughly **1 real defect for every 9 false alarms**. In **15 of the 30 artifacts**, round two found zero new real errors and produced pure noise.

The trace for code artifact `C3` (Run 1) matches what maintainers experience in real repositories: round one found 3 genuine bugs, and round two added 7 new findings, only 1 of which was real. The other 6 were speculative performance worries, style nits, and hypothetical corner cases that force an engineer to burn ten minutes disproving phantom bugs.

### Mechanism B: Review target drift

Teams often add an author Q&A turn hoping that clarification will keep round two grounded. In practice, inserting the Q&A transcript triggers **Review Target Drift**: the reviewer stops inspecting the original artifact and starts grading the author's replies instead.

In one pilot run of `D-CCR-2b`, 3 of the 4 new round-two findings critiqued the author's answers (such as pointing out a type mismatch inside a quick fix the author drafted in reply to Q3) rather than defects in the artifact itself. Song then rewrote the prompt (`v1 → v2`) to state explicitly that author answers were for reference only and must not be critiqued. Pilot false positives fell only marginally, from `11.4` to `10.5`. That small shift points to a structural attention effect rather than a wording oversight: once conversational text enters the context window, the model distributes scrutiny across the dialogue regardless of prompt rules.

## 3. The hidden 50% cliff in naive 2/3 voting—and how to engineer around it

Song's paper ends with a practical recommendation (Section 6.4 and Appendix C): if you have budget for extra review calls, spend it on **three independent parallel passes** filtered by a **`2/3` majority vote**. On the same 30 artifacts, `2/3` parallel voting lifted F1 to **`0.393`**, beating both single-pass `CCR-1` (`0.376`) and two-round `D-CCR-2b` (`0.303`, `p < 0.001`; even majority-voting `D-CCR-2b` only reached `0.311`).

That result is real, **but stopping at "always use `2/3` voting" hides a serious engineering trap**.

Suppose each independent reviewer has probability `p` of flagging a particular issue. Under three independent runs, a `2/3` majority vote outputs that issue with probability `3p² − 2p³`, whereas a `≥1/3` union outputs it with probability `1 − (1 − p)³`. You do not need to memorize either formula to see the practical consequence—three plain numbers expose the exact `50%` cliff:

- **Random hallucination or style nitpick (`p = 15%`)**: `2/3` voting crushes it from `15%` down to **`6.1%`** (a 60% noise drop). Because two independent sessions rarely invent the same phantom complaint, majority voting cleans up the report dramatically.
- **Clear, reproducible logic bug (`p = 65%`)**: `2/3` voting lifts detection from `65%` up to **`71.8%`**. Anything above the `50%` coin-flip line gets amplified.
- **Rare, subtle security or race-condition bug (`p = 20%`)**: Because `20%` sits below the `50%` threshold, `2/3` voting treats a rare critical bug **exactly like a hallucination**—cutting your chance of seeing it in half, from `20%` down to **`10.4%`**. By contrast, taking the `≥1/3` union lifts detection of that same rare bug to **`48.8%`** (`2.4×` higher).

<div class="ag-theme-figure">
  <img class="ag-img-light" src="./images/illustration-majority-cliff.svg" alt="Phase-cliff curve for 3 independent runs: 2/3 majority voting (3p^2 - 2p^3) crosses single-pass probability at exactly 50%, cutting 15% noise to 6.1% and lifting 65% bugs to 71.8%, but also cutting 20% rare critical bugs to 10.4% where ≥1/3 union lifts them to 48.8%." width="900" height="490" />
  <img class="ag-img-dark" src="./images/illustration-majority-cliff-dark.svg" alt="Dark-mode phase-cliff curve comparing 2/3 majority voting against ≥1/3 union across single-pass probability p, highlighting the 50% crossover where rare 20% critical bugs are suppressed to 10.4% by voting but lifted to 48.8% by union." width="900" height="490" />
</div>

You cannot fix this by switching everything to `≥1/3` union either: on that same `15%` nitpick, `≥1/3` union inflates noise from `15%` to **`38.6%`** (`2.6×` worse), recreating the exact alert fatigue we wanted to escape.

### The engineering fix: a Two-Tier Parallel Review Aggregator

Once you see the `50%` cliff, the right architecture becomes straightforward. Stop applying one aggregation rule to every finding; split parallel review outputs into two tiers by **cost of a miss**:

| Finding Tier | Examples | Parallel Aggregation Rule | Noise Filter Mechanism | Net Effect on `p = 20%` Critical vs. `p = 15%` Noise |
| :--- | :--- | :--- | :--- | :--- |
| **Tier 1: Blocking / High-Impact** | Auth bypass, data loss, race condition, broken invariant | **`≥1/3` Union** (never voted away) | **Deterministic Proof Gate**: single-reviewer flag survives only if paired with a runnable repro, failing test, or exact line-level state trace | Lifts rare critical catch rate `20% → 48.8%` without flooding humans with unverified guesses |
| **Tier 2: General Quality** | API clarity, maintainability, edge-case readability, doc drift | **`2/3` Majority Vote** | Independent agreement across ≥2 isolated runs | Cuts random nitpicks `15% → 6.1%` (`-60%`) while boosting clear defects `65% → 71.8%` |

This two-tier rule works in any CI pipeline or agent harness without changing frameworks:

1. **Run 1 isolated pass for routine changes**, feeding only the diff/artifact and explicit criteria (never the author's session history).
2. **On high-stakes PRs or design specs, fan out 3 parallel isolated passes** instead of chaining round 2 after round 1.
3. **Route Tier 2 findings through `2/3` voting, and route Tier 1 findings through `≥1/3` union + a proof check** (if a reviewer claims a security or correctness bug alone, require a concrete minimal repro or exact code trace before paging a human).

## 4. Boundaries, limitations, and where the math breaks down

A rigorous engineering rule must state where both the cited experiment and the probability model stop holding:

- **Single model and synthetic corpus in Song (2026)**: All 300 experimental units ran on Claude Opus 4.6 over Korean-language artifacts with synthetically injected errors, scored by a heuristic matcher (`±5` lines + suffix-stripped keyword overlap + fuzzy matching) without a human baseline. Exact F1 numbers will shift across models and real multi-repo production bugs.
- **Correlated errors break the independence assumption**: The `3p² − 2p³` curve assumes the three parallel reviewers make *independent* mistakes. If all three runs use the same model snapshot, systematic training blind spots remain correlated—two sessions can repeat the same false positive, and all three can miss the same subtle bug. That is why pairing parallel width with **model heterogeneity** (documented in [A new session isn't a new perspective](/blog/20260911/post-01-a-new-session-is-not-a-new-perspective)) matters more than tripling the exact same model.
- **Our own telemetry boundary**: In our earlier analysis of [stopping rules for LLM review loops](/blog/20261104/post-01-when-is-the-review-done), Agateon's review ledger recorded verdicts and severity classes rather than separate ground-truth false-positive labels. Because we have not measured false-positive inflation internally against ground-truth error sets, we cite Song (2026) as external empirical evidence rather than claiming internal self-proof.
- **Open-ended re-review is not targeted patch verification**: The degradation measured here occurs when an LLM is asked to re-inspect an unchanged artifact for *more* issues. When round one flags a confirmed defect, the author patches it, and a follow-up step verifies that specific patch (ideally via a deterministic test or script), sequential verification is both sound and necessary.

## 5. How this shapes Agateon's verification architecture

Put together, these results define a clean division of labor for automated engineering workflows. In [Why AI Coding Needs Deterministic Gates, Not Longer System Prompts](/blog/20261230/post-01-deterministic-gates-not-longer-prompts), we argued that hard engineering invariants belong in deterministic scripts whose exit codes cannot hallucinate, while probabilistic LLM review should handle judgment calls that scripts cannot express.

Song's empirical evidence and the `50%` majority-voting cliff complete the second half of that design. Inside Agateon and Forge, deterministic gates carry repeated regression checks; routine LLM review stops at a single isolated pass; and when a change warrants extra compute, we invest in **parallel independent reviewers** (with cross-model routing where configured) combined with proof-backed escalation for blocking defects rather than open-ended sequential loops.

Before you add another "review again until clean" loop to your CI pipeline or agent runner, inspect your last ten round-two review comments. If engineers spend more time disproving round-two nitpicks than fixing real bugs, cut the second round, fan out in parallel, and split critical proof checks from majority-voted suggestions.
