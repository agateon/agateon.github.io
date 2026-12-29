---
title: "Exit Code 0 Isn't Green: Adding Warning Gates and High-Impact Invariants to AI Coding Pipelines"
date: 2026-12-29
description: "Why exit code 0 hides bundler warnings and skipped integration checks in AI coding loops — plus an ANSI-stripped warning gate and blast-radius invariant pattern you can drop into any repo."
tags:
  - verification
  - autonomous-agents
  - ci-cd
  - reliability
---

# Exit Code 0 Isn't Green: Adding Warning Gates and High-Impact Invariants to AI Coding Pipelines

![Cover: Exit Code 0 Isn't Green — warning gates and blast-radius invariants for AI coding pipelines](./images/cover.svg)

Your coding agent finishes a feature, runs the test command, gets `exit 0`, and opens a pull request. Everything looks green. Two days later someone discovers a broken production bundle because the agent edited `vite.config.ts`, ran only a single unit test file, and ignored a yellow bundler warning printed to stdout.

Nothing crashed, so the agent had no reason to stop.

**TL;DR:** Stop treating `exit 0` as a complete pass signal in AI coding loops. Add two small deterministic checks to your verification wrapper or CI: (1) strip ANSI color codes and carriage returns before scanning stdout/stderr against fail-closed warning patterns, and (2) recompute changed paths from `git diff` against a high-blast-radius glob list (`package.json`, `pyproject.toml`, `Dockerfile*`, bundler configs, `.github/workflows/**`) to force repo-wide invariant commands whenever shared infrastructure changes. Below is a 74-line Python stdlib guard you can use in any repository today.

---

## How "green" runs smuggle regressions past your agent

I ran into this on a Tuesday afternoon while watching an agent wrap up a routine frontend route fix. The task touched three files: two components and `vite.config.ts`. The agent ran the scoped unit test for the changed component, got `exit 0` in four seconds, ran the site build, got `exit 0` again, and declared the task ready to merge.

Before approving it, I scrolled up through the raw build output. Buried between progress lines was a Rollup warning: `is dynamically imported by ... but also statically imported by ...`, followed by `(!) Some chunks are larger than 500 kB after minification`. Worse, the scoped test never exercised the SSR bundle at all.

Humans who run builds locally sometimes spot a wall of yellow text out of the corner of their eye. An agent parsing a tool result rarely does. Unless the process exits non-zero, the loop sees success and moves on.

That creates two distinct blind spots that show up in almost every team's AI coding workflow:

- **Silent warnings that exit 0.** Bundlers (Vite, Rollup, Webpack), type checkers, Python (`DeprecationWarning`), and linters frequently report real structural degradation while still returning status `0`. Over a dozen agent-authored PRs, warnings accumulate until nobody reads them.
- **Narrow tests on high-blast-radius edits.** Agents naturally optimize for fast feedback and run the smallest test command that covers the file they just edited. That is fine when editing a leaf helper function; it is dangerous when the diff also touches `package.json`, `pyproject.toml`, `Cargo.toml`, a `Dockerfile`, a router, or `.github/workflows/**`.

Neither failure is a model intelligence bug. Both happen because the verification contract only checks a single bit: `returncode == 0`.

## Three mistakes we made on our first attempt

When we first tried to close these two holes, we built the naive version — and broke it three times in a row.

First, we ran regexes like `^\s*WARNING:` and `^\s*\(!\)\s+` directly against raw `stdout` and `stderr`. They missed almost half the warnings in real builds. Tools like Vite, Rollup, Cargo, and pytest wrap warning prefixes in CSI ANSI color escape sequences (`\x1b[33m(!) ...\x1b[39m`) or overwrite progress spinners with carriage returns (`\r`). Because the line started with `\x1b[33m` instead of `(!)`, our anchored regex never matched.

Second, we tried to match high-impact files like `**/package.json` using Python's built-in `fnmatch`. That works for `apps/web/package.json`, and silently returns `False` for a root-level `package.json` because `fnmatch` treats `**/` as requiring at least one literal `/` prefix. In a single-package repo or a monorepo root, the most important manifest file slipped right past the check.

Third, we initially wrapped `re.compile()` on user-configured `fail_on_warning_patterns` inside a `try/except re.error: continue` block so bad config wouldn't crash the runner. That was backwards. A typo in a blocking warning regex silently disabled the gate and let the build pass green. If a blocking rule cannot compile, the gate has to fail closed.

## Two deterministic gates that sit on top of exit 0

The working design adds two cheap, deterministic layers right after your test or build command finishes: a **warning signal scanner** and a **blast-radius invariant escalator**.

![Before and after: naive exit-code check vs deterministic warning gate and blast-radius invariant escalation](./images/illustration-warning-gates.svg)

Here is how a single verification run flows once both layers are in place:

```mermaid
flowchart LR
    Run[Run Verify Command] --> Exit{exit_code == 0?}
    Exit -->|No| Fail1[FAIL: Command Error]
    Exit -->|Yes| Clean[Strip ANSI CSI & CR]
    Clean --> Warn{Matches fail_on_warning or Invalid Regex?}
    Warn -->|Yes| Fail2[FAIL CLOSED: Warning Gate]
    Warn -->|No| Diff[Recompute git diff Paths]
    Diff --> Blast{Hits High-Blast-Radius Glob or Release Gate?}
    Blast -->|No| Pass[PASS: Record Receipt]
    Blast -->|Yes| Inv[Run Repo-Wide invariant_cmds]
    Inv --> InvOK{All Invariants Exit 0 & Clean?}
    InvOK -->|No| Fail3[FAIL: Invariant Broken]
    InvOK -->|Yes| Pass
```

### 1. Strip ANSI/CR first, then separate observation from blocking

Not every warning should break the build on day one. If you turn on blanket failure for `DeprecationWarning:` in a legacy repo, your team will disable the gate within an hour.

Instead, split warning rules into two lists:

- `verify_warning_patterns` (observe and surface): records deduplicated warning lines into the verification receipt so reviewers and agents see them explicitly instead of hunting through 400 lines of logs. Good defaults cover `(?i)^\s*WARN(?:ING)?[:\s\[]`, `^\s*\(!\)\s+`, `(?i)is dynamically imported by .* but also statically imported by`, `(?i)Some chunks are larger than`, and `(?i)DeprecationWarning:`.
- `fail_on_warning_patterns` (block and fail closed): repo-specific patterns you refuse to regress on — for example, circular dependency warnings, broken dynamic imports, or specific security deprecations. Any match flips `warning_gate_failed = True`, and any uncompilable regex in this list also fails closed.

### 2. Escalate to repo-wide invariants only when blast radius warrants it

Running the entire build, typecheck, and smoke-test suite after every two-line helper edit wastes time and tokens. Running only a unit test after editing `package.json` or `.github/workflows/ci.yml` breaks `main`.

Path-based escalation splits the difference. Maintain a short list of monorepo-safe high-blast-radius globs — in our open-source [Forge reference implementation (`verify_signals.py`)](https://github.com/agateon/forge/blob/v0.5.24/runtime/scripts/forge_lib/verify_signals.py), the default set has 14 globs spanning four categories:

- Package manifests: `**/pyproject.toml`, `**/package.json`, `**/Cargo.toml`, `**/go.mod`
- Containers: `**/Dockerfile*`, `**/docker-compose*.yml`, `**/docker-compose*.yaml`
- Bundlers and routers: `**/vite.config.*`, `**/webpack.config.*`, `**/rollup.config.*`, `**/next.config.*`, `**/nuxt.config.*`, `**/router.*`
- CI pipelines: `.github/workflows/**`

Whenever a diff touches any matching path — or reaches a final release convergence check — the verifier automatically executes a configured list of `invariant_cmds` (such as a full production build, schema validation, or cross-package typecheck). Every ordinary task stays fast; every high-impact edit pays for full-repo verification automatically.

## A 74-line drop-in guard you can run today

You do not need any framework or daemon to adopt this. Save the Python 3 stdlib script below as `scripts/verify_gate.py` and call it from your CI job or agent verify wrapper:

```python
#!/usr/bin/env python3
"""Drop-in warning gate + blast-radius invariant runner (Python 3 stdlib only)."""
import re, subprocess, sys

ANSI_CSI_RE = re.compile(r"\x1b\[[0-9;?]*[ -/]*[@-~]")
FAIL_ON_WARNINGS = [
    r"(?i)is dynamically imported by .* but also statically imported by",
    r"(?i)Some chunks are larger than",
]
HIGH_BLAST_GLOBS = [
    "**/package.json", "**/pyproject.toml", "**/Cargo.toml", "**/go.mod",
    "**/Dockerfile*", "**/vite.config.*", "**/webpack.config.*",
    "**/next.config.*", "**/router.*", ".github/workflows/**",
]
INVARIANT_CMDS = ["npm run build"]  # Replace with your repo-wide invariants


def strip_ansi_and_cr(text: str) -> str:
    return ANSI_CSI_RE.sub("", text or "").replace("\r", "")


def glob_to_regex(pattern: str) -> re.Pattern[str]:
    pat = pattern.replace("\\", "/").removeprefix("./")
    i, n, out = 0, len(pat), ["^"]
    while i < n:
        if pat[i : i + 3] == "**/":
            out.append("(?:.*/)?"); i += 3
        elif pat[i : i + 3] == "/**" and i + 3 == n:
            out.append("/.*"); i += 3
        elif pat[i : i + 2] == "**":
            out.append(".*"); i += 2
        elif pat[i] == "*":
            out.append("[^/]*"); i += 1
        else:
            out.append(re.escape(pat[i])); i += 1
    return re.compile("".join(out) + "$")


def run_and_scan(cmd: str) -> int:
    try:
        fail_res = [re.compile(p) for p in FAIL_ON_WARNINGS]
    except re.error as exc:
        print(f"FAIL CLOSED: invalid warning regex: {exc}", file=sys.stderr)
        return 2
    proc = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    combined = strip_ansi_and_cr(proc.stdout + "\n" + proc.stderr)
    hits = [ln.strip() for ln in combined.splitlines() if any(rx.search(ln) for rx in fail_res)]
    if proc.returncode != 0:
        return proc.returncode
    if hits:
        print("FAIL CLOSED: warning gate triggered:\n  " + "\n  ".join(hits[:5]), file=sys.stderr)
        return 1
    return 0


def main() -> int:
    verify_cmd = " ".join(sys.argv[1:]) or "pytest -q"
    rc = run_and_scan(verify_cmd)
    if rc != 0:
        return rc
    diff = subprocess.check_output(["git", "diff", "--name-only", "HEAD"], text=True).splitlines()
    globs = [glob_to_regex(g) for g in HIGH_BLAST_GLOBS]
    blast_hits = sorted({p for p in diff if any(rx.match(p) for rx in globs)})
    if blast_hits:
        print(f"Blast-radius files touched ({', '.join(blast_hits)}); running invariants...")
        for inv in INVARIANT_CMDS:
            inv_rc = run_and_scan(inv)
            if inv_rc != 0:
                return inv_rc
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
```

Notice how `glob_to_regex` compiles a leading `**/` into `(?:.*/)?`, matching both `package.json` at the repository root and `packages/web/package.json` three levels deep, while `removeprefix("./")` preserves dot-prefixed paths like `.github/workflows/**`.

## Two loopholes to close if your agent writes receipts

If you run a single CI job that executes `verify_gate.py` right before merge, the 74-line script above is already enough. If your pipeline caches or passes verification receipts between agent turns — as [split-privilege CI](/blog/20261227/post-01-split-privilege-ci-for-autonomous-agents) and multi-turn harnesses do — two subtler failure modes appear:

1. **Stale receipts after a rule tightens.** Suppose an agent ran `pytest` at 10:00, then you added a stricter `fail_on_warning_patterns` entry or a new `invariant_cmd` at 10:05. If the gate only checks `"exit_code": 0` in the old receipt, the stricter rule never runs. The fix is hashing the active warning config (`warning_config_sha256`) and invariant config (`invariant_config_sha256`) into every receipt and rejecting any receipt whose digest does not match the current config.
2. **Self-reported `blast_radius_hits: []`.** Never trust a receipt's own claim about which files changed. During verification validation, independently recompute the touched paths from `git diff` against the task's base commit (`recompute_blast_radius_hits` in [`verify_signals.py`](https://github.com/agateon/forge/blob/v0.5.24/runtime/scripts/forge_lib/verify_signals.py)) and reject the receipt if any high-blast-radius path is missing.

Both checks take milliseconds and keep the verifier honest even when the agent controls its own working tree.

## What's still open

These two gates catch a real class of silent failures, but they have clear boundaries.

Third-party warning noise is still a maintenance tax. A dependency upgrade can suddenly emit a new `DeprecationWarning` inside `node_modules` or `site-packages`, so keep `fail_on_warning_patterns` tight and specific to signals you own, and leave broad patterns in observe-only mode.

Logic bugs in ordinary files still pass cleanly. If an agent introduces an off-by-one error inside `src/billing/calc.py` with no compiler warning and no config edit, neither gate will fire. Signal gates do not replace strong unit tests or [isolated context review](/blog/20260907/post-01-no-agent-grades-its-own-homework).

Heavy invariants still hurt latency. If your `invariant_cmds` take twenty minutes, agents will time out whenever someone adds a dependency to `package.json`. Keep invariants fast — typecheck, production build, schema or smoke test — and leave slow end-to-end matrices to asynchronous CI.

## What to audit in your pipeline this week

If your coding agent or CI pipeline currently trusts `exit 0` at face value, check three things:

1. Pipe your last green build log through `strip_ansi_and_cr` and count how many `WARN` or `(!)` lines have been quietly piling up.
2. Pick the two warning patterns that actually predict production breakage in your stack and make them fail closed.
3. List the five to ten files in your repo where a "small edit" can break everything (`package.json`, `pyproject.toml`, bundler configs, CI workflows) and wire a fast repo-wide invariant command to run automatically whenever `git diff` touches them.

### Related reading & reference code

- Reference implementation (MIT, Python 3.11+ stdlib only): [`runtime/scripts/forge_lib/verify_signals.py`](https://github.com/agateon/forge/blob/v0.5.24/runtime/scripts/forge_lib/verify_signals.py) in `agateon/forge` (`v0.5.24`)
- [Never Let Candidate Code Touch a Write Token: Split-Privilege CI for Autonomous Agents](/blog/20261227/post-01-split-privilege-ci-for-autonomous-agents)
- [Context Compaction Without Amnesia: Preserving Hard Constraints Across Long Agent Runs](/blog/20261228/post-01-context-compaction-without-amnesia)
