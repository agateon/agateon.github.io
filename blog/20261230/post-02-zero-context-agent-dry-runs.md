---
title: "Your Spec Is Only as Good as a Zero-Context Agent: Stress-Testing Engineering Guides with Adversarial Dry-Runs"
date: 2026-12-30
description: "Why authors cannot reliably audit their own AGENTS.md or engineering guides, and a four-step zero-context dry-run loop that caught 7 hidden breaks before merge."
pillar: architecture
tags:
  - ai-agents
  - documentation
  - engineering-standards
  - verification
---

# Your Spec Is Only as Good as a Zero-Context Agent: Stress-Testing Engineering Guides with Adversarial Dry-Runs

<div class="ag-theme-figure">
  <img class="ag-img-light" src="./images/cover-dry-runs.svg" alt="Split diagram comparing an author's view of an engineering spec—where implicit memory masks gaps—against a zero-context dry-run lens that exposes missing enum mappings, CLI flags, and rendering z-order breaks before merge." width="1200" height="630" />
  <img class="ag-img-dark" src="./images/cover-dry-runs-dark.svg" alt="Dark-mode split diagram comparing an author's view of an engineering spec against a zero-context dry-run lens that exposes missing enum mappings, CLI flags, and rendering z-order breaks before merge." width="1200" height="630" />
</div>

Every team writing `AGENTS.md`, `CONTRIBUTING.md`, or internal engineering guides hits the same wall. You finish updating the rules, reread the diff, and it feels obvious. Then a fresh coding agent opens the repo on Monday morning and immediately breaks half the workflow.

**TL;DR:** An author reading their own spec fills in missing commands, enum mappings, and edge cases from memory without noticing. Treating documentation like executable code—pairing a small deterministic preflight script with a zero-context agent dry-run on an unrelated task—exposes real failure modes before you merge. When we ran this loop on our own five blog guides today, a fresh agent caught 7 concrete breaks that we had just walked right past.

## Why rereading your own guide fails

We watched this happen in real time on our public site repository (`agateon/agateon.github.io`) tonight. Over three pull requests—[PR #18](https://github.com/agateon/agateon.github.io/pull/18), [PR #19](https://github.com/agateon/agateon.github.io/pull/19), and [PR #20](https://github.com/agateon/agateon.github.io/pull/20)—we overhauled how we illustrate bilingual blog posts, moving from raster images to self-contained light/dark SVG pairs. After shipping the fix for a dark-mode border bug, we appended a new section to `guides/BLOG-STANDARDS.md` and felt done.

Five minutes later, someone asked an uncomfortable question: if a brand-new agent read these guides tomorrow with zero prior context, could it actually write and draw a compliant post?

I opened all five guide files to check. Even before running a test, appending the new section had left five glaring contradictions behind: older sections still prescribed single light-background SVGs and a retired auto-translation script (`i18n-translate.mjs`), the independent review gate (a deterministic or blind check that blocks merging until objective rules pass) never checked the new visual criteria, and the publish checklist still documented our retired PNG workflow as the latest precedent.

So I cleaned all five files up. I merged the conflicting sections, added a visual-archetype selection matrix so future posts wouldn't all copy the same chart layout, and aligned the checklist. Looking at the clean diff, I was fairly sure a new agent could follow it cleanly.

I was wrong.

## What a zero-context dry-run caught in ten minutes

Instead of merging on confidence, we spawned a completely fresh subagent with zero conversation history. Its instructions were narrow: read only the six files in `guides/`, audit them for contradictions, and then execute a real dry-run on an unrelated topic—*why autonomous agent retry loops need a circuit breaker*—producing both an English light-mode SVG and a Chinese dark-mode SVG rendered with `rsvg-convert`.

Choosing an unrelated topic mattered. If you test a guide on the same example you just wrote it for, the agent can copy your layout verbatim and hide every gap in the prose.

The fresh agent produced a clean, readable topology diagram on its first attempt, which confirmed the core visual standard worked. More importantly, it surfaced 7 concrete friction points and bugs that I had missed minutes earlier while staring at the exact same lines:

| Category | What the zero-context agent hit | Why the author missed it |
| :--- | :--- | :--- |
| Taxonomy gap | Four Chinese content pillars in §1.2 had no explicit mapping to the four English `pillar` frontmatter keys (`architecture`, `product`, `engineering`, `protocol`) | I already knew which English key belonged to each Chinese pillar |
| Visual z-order bug | Semi-transparent `rgba(...)` pills placed over thick strokes let lines bleed straight through Chinese labels in dark mode until backed by an opaque `<rect>` | Our previous post had no pills overlapping thick curved strokes |
| Font fallback | The monospace font stack omitted `'Noto Sans Mono CJK SC'`, causing unpredictable CJK mono fallback under `rsvg-convert` | I knew the reference SVG included it and forgot the prose guide didn't |
| Missing CLI flags | Four guides ordered agents to run `rsvg-convert`, yet zero guides gave a copy-pasteable `rsvg-convert -w ... -h ...` command | I typed the flags from muscle memory |
| Buried YAML trap | Unescaped ASCII double quotes in Chinese `description` frontmatter break YAML parsing, but the warning lived only in an old log line | I avoided them out of habit |
| CLI argument drift | Three docs passed three different slug formats to `crosspost-devto.mjs` (`YYYYMMDD/post-XX-slug` vs. `<yyyymmdd>/<slug>` vs. `post-XX`) | Each doc was edited in a different week |
| Blocking preview | Running `vitepress preview` synchronously in the same shell blocks `verify-blog.mjs` | I always backgrounded it without writing that down |

Not one of those seven issues was exotic. Every single one came from the same mechanism: the person who writes a guide carries an invisible mental patch layer that silently bridges broken instructions.

## The four-step adversarial doc dry-run loop

You don't need Agateon or a custom orchestrator to catch these failures. Treat any high-leverage spec—your `AGENTS.md`, onboarding runbook, PR review rubric, or skill definition—like code that needs both a fast linter and an integration test.

<div class="ag-theme-figure">
  <img class="ag-img-light" src="./images/illustration-dry-run-loop.svg" alt="Four-step adversarial doc dry-run loop: Edit Spec, pass across a Context Firewall to a Fresh Agent with zero prior memory, run a Cross-Topic Run to build and render a real artifact, and Patch Blind Spots back into the spec before merge." width="900" height="490" />
  <img class="ag-img-dark" src="./images/illustration-dry-run-loop-dark.svg" alt="Dark-mode four-step adversarial doc dry-run loop showing a Context Firewall isolating Edit Spec from a Fresh Agent executing a Cross-Topic Run before patching blind spots." width="900" height="490" />
</div>

The loop has four parts, separated by a strict context firewall so the tester cannot inherit your assumptions:

1. **Edit the spec and run a mechanical preflight.** Before spending tokens on a dry-run, catch dead file paths and retired commands with a tiny script.
2. **Hand the diff to a zero-context agent.** Start a clean session or subagent with no chat history. Give it only the guide files and a pointer to the target repo.
3. **Force a cross-topic artifact.** Ask the agent to actually produce a concrete output (a small PR, a rendered diagram, a filled checklist, or a working script) on a *different* domain problem than the one that motivated the edit. Prose-only "does this doc look clear?" reviews miss almost every operational trap.
4. **Patch the blind spots before merge.** Every place the dry-run agent hesitated, guessed a flag, or hit a rendering defect becomes a concrete edit in the same PR.

We folded all seven dry-run fixes straight into [PR #21](https://github.com/agateon/agateon.github.io/pull/21) before merging to `main`.

## A 29-line preflight script you can run today

Step 1 doesn't need an LLM at all. Whenever you retire a script or rename a path across multiple Markdown guides, a deterministic check catches stale references in milliseconds. Here is a zero-dependency Python script we tested directly against `guides/` (returning `0 issue(s)` on current `main`):

```python
import re, sys
from pathlib import Path

def audit_guides(root: Path, docs_dir: Path, retired_tokens: list[str]) -> list[str]:
    issues: list[str] = []
    path_pat = re.compile(r"`((?:scripts|guides|blog|zh/blog|\.vitepress)/[A-Za-z0-9_./-]+)`")
    neg_pat = re.compile(r"(?:never|do not|don't|deprecated|forbid|no longer|禁止|不再|仅保留)", re.I)

    for md in sorted(docs_dir.glob("*.md")):
        for lineno, line in enumerate(md.read_text(encoding="utf-8").splitlines(), 1):
            for match in path_pat.findall(line):
                clean = match.rstrip("/")
                if any(ch in clean for ch in ("*", "<", ">", "YYYY", "XX")):
                    continue
                if not (root / clean).exists():
                    issues.append(f"{md.name}:{lineno} missing path `{match}`")
            for token in retired_tokens:
                if token in line and not neg_pat.search(line):
                    issues.append(f"{md.name}:{lineno} retired `{token}` without deprecation notice")
    return issues

if __name__ == "__main__":
    repo = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(".")
    retired = sys.argv[2:] or ["i18n-translate.mjs"]
    found = audit_guides(repo, repo / "guides", retired)
    for item in found:
        print("FAIL:", item)
    print(f"Checked guides/: {len(found)} issue(s).")
    sys.exit(1 if found else 0)
```

Swap the folder prefix regex and `retired_tokens` list to match your own repository. It won't catch semantic ambiguity—that's what the zero-context dry-run is for—but it stops retired scripts and renamed files from silently rotting inside your guides.

## What's still open

A zero-context dry-run is a sampling test, not a formal proof. One cross-topic run only exercises the branches that topic touches; our circuit-breaker diagram exposed the dark-mode translucent pill z-order bug, while a screenshot-heavy tutorial might surface a different gap we haven't seen yet.

There is also an environment fidelity gap. On Linux containers, `rsvg-convert` falls back to locally installed system fonts rather than the browser's bundled `@fontsource/*` webfonts, so text widths can shift slightly between local raster checks and production Playwright screenshots. We still rely on CI browser verification for final pixel accuracy.

Finally, running a full dry-run costs extra time and tokens. We wouldn't run it for a typo fix or a one-line link update—only when a PR changes a workflow contract, adds a new gate, or rewrites how agents produce artifacts.

## What to try on your next spec change

Before you merge your next edit to `AGENTS.md`, a team runbook, or an AI skill, run two checks:

- Run a path-and-retired-token preflight script so stale commands fail mechanically.
- Spawn one clean session with zero history, ask it to produce a real artifact on a fresh topic using only your updated doc, and fix every place it had to guess.

If you're interested in the related mechanisms behind independent verification and rule layering, see [No Agent Grades Its Own Homework](/blog/20260907/post-01-no-agent-grades-its-own-homework) and [Why AI Coding Needs Deterministic Gates, Not Longer System Prompts](/blog/20261230/post-01-deterministic-gates-not-longer-prompts). The consolidated guides and dry-run fixes from this write-up are public in [agateon/agateon.github.io PR #21](https://github.com/agateon/agateon.github.io/pull/21).
