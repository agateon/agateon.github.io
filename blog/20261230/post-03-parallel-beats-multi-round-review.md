---
title: "More Rounds, More Noise: Why Parallel AI Review Beats Sequential Loops"
date: 2026-12-30
description: "Controlled evidence from arXiv:2603.16244 shows a second round of LLM review cuts F1 from 0.376 to 0.303 and adds 9 false alarms per real bug. Spending the same compute on 3 parallel independent reviews with a 2/3 majority vote reaches F1 0.393."
pillar: protocol
tags:
  - ai-review
  - verification
  - empirical-study
  - agent-architecture
---

# More Rounds, More Noise: Why Parallel AI Review Beats Sequential Loops

<div class="ag-theme-figure">
  <img class="ag-img-light" src="./images/cover-parallel-review.svg" alt="Comparison diagram: sequential multi-round AI review loses accuracy across rounds (F1 drops from 0.376 to 0.303 across N=30 artifacts) as false alarms rise 62%, whereas three parallel independent reviews merged through a 2/3 majority gate reach F1 0.393." width="1200" height="630" />
  <img class="ag-img-dark" src="./images/cover-parallel-review-dark.svg" alt="Dark-mode comparison diagram contrasting sequential multi-round AI review degradation (F1 0.376 to 0.303 across N=30 artifacts, +62% false alarms) against three parallel independent reviews merged through a 2/3 majority gate (F1 0.393)." width="1200" height="630" />
</div>

**Abstract (TL;DR):** Engineering teams routinely run two or three sequential rounds of LLM review on code, specs, and pull requests under the assumption that extra passes catch more bugs. Controlled empirical evidence from Song (2026, [arXiv:2603.16244](https://arxiv.org/abs/2603.16244)) across 30 artifacts and 150 injected errors shows the opposite: adding a second review round drops overall F1 from `0.376` to `0.303` (`p < 0.001`) because the second pass generates roughly nine false alarms for every new real defect it uncovers. When you have budget for extra review compute, spending it on three independent parallel reviews filtered by a `2/3` majority vote raises F1 to `0.393` and eliminates the noise amplification inherent in sequential loops.

## 1. The default assumption teams pay for—and what the controlled test found

Most teams that adopt LLM-assisted review follow a familiar pattern borrowed from human peer review. First, they separate the writer and the reviewer into clean sessions so the reviewer does not inherit the writer's blind spots—a practice we documented in [No agent grades its own homework](/blog/20260907/post-01-no-agent-grades-its-own-homework). Next, when a pull request or design document feels important, they add a second or third pass: let the reviewer ask follow-up questions, let the author answer, and ask the reviewer to inspect the artifact again.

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

Notice an important nuance in the table: extra rounds do raise recall modestly (`0.529` to `0.607` in `D-CCR-2b`), so a casual observer looking only at "did round two catch anything new?" can easily mistake noise for thoroughness. Precision tells the real story. Going from `CCR-1` to `D-CCR-2b` raises total findings by 63% (`9.3` to `15.2`), while false positives jump 62% (`5.23` to `8.47`) and precision collapses from `0.297` to `0.204` (`p < 0.001`, Cohen's `d = -0.59`).

## 2. Two structural mechanisms behind the degradation

Why does a model that performed reasonably well on pass one become noisier on pass two, even when it runs in a clean session with helpful author clarifications? Song's paper isolates two concrete mechanisms.

### Mechanism A: False positive pressure

Round one tends to find the straightforward, well-evidenced defects in an artifact. When you invoke round two and instruct the model to inspect the artifact again for additional issues, the artifact often has few discoverable errors left. Under instruction pressure to produce new findings, the reviewer fills the gap with speculative edge cases, stylistic nitpicks, and low-confidence warnings that do not correspond to real defects.

Table 3 of the paper quantifies this exact trade-off. In `D-CCR-2b`, round two discovers an average of **`0.37` new true positives** per artifact over its own `2.67` round-one baseline (Table 3) while adding **`3.24` new false positives**—an exchange rate of roughly **1 real defect for every 9 false alarms**. In **15 of the 30 artifacts**, round two found zero new real errors and added pure noise.

The paper's trace for code artifact `C3` (Run 1) illustrates what engineers see in production every day: round one caught 3 genuine errors, and round two generated 7 new findings, only 1 of which was real. The remaining 6 findings were speculative performance complaints, style suggestions, and hypothetical corner cases that force a human maintainer to spend ten minutes disproving phantom bugs.

### Mechanism B: Review target drift

Teams often assume that adding an author Q&A turn will ground the second pass. In practice, feeding the prior Q&A transcript into round two creates a second failure mode that Song terms **Review Target Drift**: the reviewer stops inspecting the original artifact and starts critiquing the author's answers instead.

In one pilot run of `D-CCR-2b`, 3 of the 4 new findings in round two were critiques of the author's replies (for example, pointing out a type mismatch inside a suggested fix the author wrote in answer Q3) rather than errors in the artifact under review. Song then rewrote the prompt (`v1 → v2`) to explicitly instruct the reviewer that author answers were for reference only and must not be critiqued. Pilot false positives fell only slightly, from `11.4` to `10.5`. That narrow drop indicates a structural attention effect rather than a wording mistake: once conversational text enters the context window, the model distributes review scrutiny across the dialogue regardless of prompt instructions.

## 3. Where to spend the same compute budget instead

If your team already has latency and token budget for multiple LLM review calls on a high-stakes change, the paper's ensemble analysis (Section 6.4 and Appendix C) points to a far better allocation.

Instead of running reviewer passes back-to-back in a chain, run **three independent single-pass reviews in parallel**—each receiving only the artifact and the review rubric, with zero visibility into the other runs—and keep findings that **at least 2 of 3 reviewers flag**. On the exact same 30-artifact dataset, this `2/3` parallel majority vote raised F1 to **`0.393`**, outperforming both single-pass `CCR-1` (`0.376`) and two-round `D-CCR-2b` (`0.303`, `p < 0.001`). Even applying a `2/3` majority vote to `D-CCR-2b` only reached `0.311`, confirming that parallelizing clean single passes beats voting over noisy multi-round chains.

Why does parallel voting work where sequential loops fail? Each parallel reviewer sees the artifact fresh, so none of them experience round-two false positive pressure and none of them inherit a Q&A transcript that triggers target drift. Real defects tend to be noticed repeatedly across independent samples, whereas speculative hallucinations rarely coincide across two separate sessions.

Any engineering team can apply this pattern immediately without changing frameworks:

1. **Default to one isolated review pass** for routine changes, feeding only the diff or document and your explicit review criteria (never the author's chat history).
2. **Spend extra compute in width, not depth**: for high-risk PRs or architecture specs, spawn 3 parallel isolated sessions with the same artifact and promote findings that appear in at least 2 of the 3 reports.
3. **Reserve round-two follow-up strictly for concrete verification**, not open-ended "look again for more bugs" prompts.

## 4. Boundaries, limitations, and when sequential passes still belong

Treating an empirical paper seriously means stating what it did **not** prove. Four boundaries matter before you rewrite your entire review pipeline:

- **Single model and synthetic corpus**: All 300 units in Song (2026) ran on Claude Opus 4.6 over Korean-language artifacts with synthetically injected errors, scored by a heuristic matching algorithm (`±5` lines + suffix-stripped keyword overlap + fuzzy matching) without a human reviewer baseline. Models with different precision/recall calibration, or natural production bugs spanning multiple repositories, could shift the exact numbers.
- **Our own telemetry boundary**: In our earlier post on [stopping rules for LLM review loops](/blog/20261104/post-01-when-is-the-review-done), we analyzed review convergence across Agateon's own tasks and blog reviews, where our logs record verdicts and severity classes rather than separate ground-truth false-positive counts. Because we have not measured false-positive inflation internally with ground-truth labels, we rely on Song (2026) as external empirical evidence rather than claiming internal self-proof.
- **Open-ended re-review is not targeted re-verification**: The degradation measured here happens when you ask an LLM to re-inspect an unchanged artifact for *more* issues. If round one flags a confirmed SQL injection or broken invariant, the author patches it, and a second step verifies that the specific patch fixed the defect (ideally through a deterministic test or script), that targeted check is sound and necessary.
- **Parallel voting trades away rare single-pass catches**: Requiring `2/3` agreement filters out noisy false positives, which raises F1, but it can also suppress a subtle, genuine edge case spotted by only one reviewer. For security-critical code, teams should still triage severe single-reviewer flags separately rather than discarding them blindly.

## 5. How this fits into a verifiable engineering workflow

Viewed alongside earlier findings on review isolation and deterministic checks, the empirical picture is consistent. In [Why AI Coding Needs Deterministic Gates, Not Longer System Prompts](/blog/20261230/post-01-deterministic-gates-not-longer-prompts), we argued that hard engineering invariants belong in deterministic scripts whose exit codes cannot hallucinate, while probabilistic LLM review should handle judgment calls that scripts cannot express.

Song's study sharpens how that probabilistic layer should be wired. Once you have isolated the reviewer from the writer's context, asking the same reviewer to keep digging in sequential rounds buys very little recall at a steep cost in human triage time. In Agateon's workflow design, that is why deterministic checks carry the load of repeated regression verification, single-pass isolated review handles routine passes, and higher-stakes verification invests in **parallel independent reviewers** (including cross-model routing where available) rather than open-ended sequential loops.

Before you add another "please review this again" loop to your CI pipeline or agent harness, check where your last ten review findings actually came from. If round two is mostly handing engineers plausible-sounding nitpicks to dismiss, stop chaining rounds and run independent passes in parallel instead.
