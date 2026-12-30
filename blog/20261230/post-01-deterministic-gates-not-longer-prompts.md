---
title: "Why AI Coding Needs Deterministic Gates, Not Longer System Prompts"
date: 2026-12-30
description: "Why stuffing hard engineering invariants into CLAUDE.md or AGENTS.md fails over long sessions, a 3-question rule to split soft guidance from deterministic gates, and a 47-line Python gate you can drop into any repo."
pillar: architecture
tags:
  - autonomous-agents
  - verification
  - engineering-practices
  - architecture
---

# Why AI Coding Needs Deterministic Gates, Not Longer System Prompts

<div class="ag-theme-figure">
  <img class="ag-img-light" src="./images/cover.svg" alt="Compliance curve vs. deterministic gate: System Prompt adherence fractures at Turn 30 compaction into a hatched silent failure zone (exit 0 missed at Turn 38), while a deterministic gate stays locked at 100% (exit 1 blocked)." width="1200" height="630" />
  <img class="ag-img-dark" src="./images/cover-dark.svg" alt="Compliance curve vs. deterministic gate: System Prompt adherence fractures at Turn 30 compaction into a hatched silent failure zone (exit 0 missed at Turn 38), while a deterministic gate stays locked at 100% (exit 1 blocked)." width="1200" height="630" />
</div>

Every time a coding agent breaks a team convention, the natural reflex is to open `CLAUDE.md` or `AGENTS.md` and append another rule. Six weeks later the file is 350 lines long, half of it in bold, and the agent still violates a boundary you wrote on line 14. The problem is not that your wording was too polite.

**TL;DR:** System prompts are probabilistic guidance, not enforcement. Once a coding session stretches past twenty tool calls or hits automatic context compaction, prose rules compete with stack traces and quietly lose. Keep style, naming taste, and architectural preferences in your prompt file; move every binary, non-negotiable invariant (broken relative links, forbidden file edits, build warnings, unverified release tags) into a deterministic gate (an automated check script that exits non-zero before a commit or PR lands). Below is a 3-question triage rule and a 47-line stdlib Python gate you can run in any repository.

## Watching a bold rule vanish at turn 38

A few weeks ago, around 11:20 PM on a Wednesday, I was watching an agent finish a multi-file release fix. Right near the top of our repo instructions sat an explicit boundary: do not edit archived design specs or touch existing Git tags. The agent respected it for the first thirty turns without a single wobble.

Then the context window filled up and automatic compaction kicked in. The summary looked crisp and reasonable, so the loop kept going. Eight turns later, while tidying up references, the agent modified a file inside an archived directory and declared the task clean. No exception fired. The summarizer had simply judged a two-hour-old "do not touch" sentence less urgent than three recent test tracebacks, and dropped it on the floor.

We had already tried the usual prompt fixes before that night. We put rules in ALL CAPS. We added `CRITICAL:` prefixes. We repeated the same three prohibitions in both `AGENTS.md` and the per-task dispatch prompt. Every one of those tweaks improved compliance on short 5-turn tasks, and every one of them still leaked once a real task ran long enough to accumulate noise.

That failure taught us something we kept re-learning in different disguises across our own repos. When we looked at [context compaction dropping protected clauses](/blog/20261228/post-01-context-compaction-without-amnesia) and [`exit 0` masking bundler warnings](/blog/20261229/post-01-exit-code-zero-isnt-green), the root cause was identical: we were asking a language model's attention mechanism to act as a compiler check.

## Why longer prompts fight losing math

A system prompt is good at one job: shaping judgment where no mechanical oracle exists. Telling an agent "prefer small pure helpers over deep class hierarchies" or "match the tone of existing CLI error messages" requires semantic taste. You cannot write a regex for good taste.

Hard engineering invariants are the opposite. Whether a diff touched `docs/archive/**`, whether a Markdown file contains a broken relative link, or whether a bundler printed a circular-import warning has a single objective answer: yes or no.

When you put both kinds of rules in the same Markdown file, three things happen at once. First, every new rule dilutes attention across the rules already there. Second, a prompt file has no runtime feedback loop when it is ignored—if the agent skips rule #47, nothing fails loudly, so the mistake ships unless a human catches it in review. Third, as we saw when auditing [unused workflow switches](/blog/20261009/post-01-the-switches-nobody-reads), a written rule that nobody executes creates false confidence: the team assumes a guardrail is active because they remember writing it down.

## Split the stack: soft guidance above, rigid gates below

Instead of trying to make one giant prompt file do everything, split engineering rules into two distinct layers.

<div class="ag-theme-figure">
  <img class="ag-img-light" src="./images/illustration-rule-layers.svg" alt="Two-layer rule architecture: an upper porous Prompt Layer wave shaping taste without hard walls, above three beveled deterministic gate blades (01 Hygiene, 02 Warn, 03 Guard) that deflect dead links, silent warnings, and archive edits to exit != 0 while clean diffs pass to Merge." width="900" height="490" />
  <img class="ag-img-dark" src="./images/illustration-rule-layers-dark.svg" alt="Two-layer rule architecture: an upper porous Prompt Layer wave shaping taste without hard walls, above three beveled deterministic gate blades (01 Hygiene, 02 Warn, 03 Guard) that deflect dead links, silent warnings, and archive edits to exit != 0 while clean diffs pass to Merge." width="900" height="490" />
</div>

The upper layer (`CLAUDE.md` / `AGENTS.md`) stays short on purpose—ideally under 100 lines. It covers repo layout, how to run tests, naming conventions, and design trade-offs where a human reviewer would say "I prefer X here."

The lower layer consists of deterministic gates: small scripts that run in `pre-commit`, your agent's verify wrapper, or CI, and return a non-zero exit code the moment an invariant breaks. A gate does not care whether the session is on turn 2 or turn 60, or whether the context was compacted three times. It inspects the actual diff and command output from scratch.

If you are auditing your own `CLAUDE.md` or `AGENTS.md` this week, run each bullet through three questions:

```mermaid
flowchart LR
    Rule[A rule in CLAUDE.md / AGENTS.md] --> Q1{Can a script check it as True/False?}
    Q1 -->|No: taste or design trade-off| Keep[Keep in System Prompt]
    Q1 -->|Yes| Q2{Is a violation costly or silent?}
    Q2 -->|No: trivial style nit| Keep
    Q2 -->|Yes| Q3{Does it break on long runs or compaction?}
    Q3 -->|Yes| Gate[Move to Deterministic Gate: exit != 0]
    Q3 -->|No| Warn[CI Warning / Optional Gate]
```

In practice, almost every "NEVER do X" sentence in a bloated prompt file fails the prompt test and belongs in the gate layer.

- **Keep in your prompt file:** module boundaries, API ergonomics, comment style, preferred libraries when two options both work, and domain vocabulary.
- **Move into a deterministic gate:** forbidden or protected path edits, broken local doc links, banned patterns (`eval`, shell-injection sinks, hardcoded secrets), build warnings that exit 0, and high-blast-radius manifest changes that must trigger a full test run.

## A 47-line deterministic gate you can run today

You do not need a framework to start moving rules out of prose. The script below uses only the Python standard library. It checks staged Git changes against two concrete invariants that teams routinely bury in `AGENTS.md`: (1) no edits to protected paths unless explicitly overridden, and (2) no broken local relative Markdown links in touched `.md` files.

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

Wire that script into `.git/hooks/pre-commit` or your CI job, and delete the corresponding prose warnings from `AGENTS.md`. The prompt gets shorter and easier for the model to follow, while the actual rule becomes impossible to forget.

If you want to see how this pattern scales in a real repository, our open-source verification layer [Agateon Forge (`v0.5.25`)](https://github.com/agateon/forge/releases/tag/v0.5.25) splits these checks into standalone, zero-dependency Python modules—for example [`hygiene_check.py`](https://github.com/agateon/forge/blob/v0.5.25/runtime/scripts/hygiene_check.py) (which checks broken local links, stale claims, and contract markers) and [`verify_signals.py`](https://github.com/agateon/forge/blob/v0.5.25/runtime/scripts/forge_lib/verify_signals.py) (which scans ANSI-stripped build output for silent warnings and escalates high-blast-radius diffs). Both are MIT-licensed and readable on their own.

## What's still open

Moving binary invariants into gates fixes silent drift, not everything. Four honest limits remain.

First, deterministic gates cannot judge whether an abstraction is clean, whether a variable name misleads a teammate, or whether a fix actually solves the user's real problem. Those still belong to short prompts, tests that encode real behavior, and independent review.

Second, gates have a maintenance cost. If you turn every minor preference into a blocking script, engineers and agents spend half their time fighting false positives and eventually pass `--no-verify` to get work done. A gate only earns its keep when a false negative is genuinely worse than a short retry.

Third, the simple `fnmatch` check in the 47-line snippet above is deliberately minimal—it does not handle recursive `**/` root-level globs cleanly across all monorepo layouts (which is why production checkers like `hygiene_check.py` compile globs to explicit regexes instead).

Finally, we do not have a controlled multi-model benchmark measuring exact compliance decay curves across every frontier model and prompt length. Our conclusion comes from repeated operational failures across long coding sessions and from the structural difference between probabilistic attention and deterministic code execution.

If your team's `CLAUDE.md` or `AGENTS.md` has crossed 150 lines, pick the three rules that would hurt most if an agent broke them tonight. Delete them from the Markdown file, turn them into a script that exits non-zero, and let the prompt go back to doing what prose is actually good at.

## Related reading

- [Context Compaction Without Amnesia: Preserving Hard Constraints Across Long Agent Runs](/blog/20261228/post-01-context-compaction-without-amnesia)
- [Exit Code 0 Isn't Green: Adding Warning Gates and High-Impact Invariants to AI Coding Pipelines](/blog/20261229/post-01-exit-code-zero-isnt-green)
- [The Switches in Your Agent Workflow That Nobody Reads](/blog/20261009/post-01-the-switches-nobody-reads)
- [Agateon Forge `v0.5.25` (MIT)](https://github.com/agateon/forge/releases/tag/v0.5.25)
