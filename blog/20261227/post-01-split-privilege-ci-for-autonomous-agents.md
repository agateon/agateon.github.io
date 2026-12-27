---
title: "Never Let Candidate Code Touch a Write Token: Split-Privilege CI for Autonomous Agents"
date: 2026-12-27
description: "A two-job CI boundary that runs untrusted agent tests under read-only credentials and applies verified writes strictly from the default branch."
tags:
  - ci-security
  - autonomous-agents
  - github-actions
  - verification
---

![Cover: Never let candidate code touch a write token](./images/cover.svg)

You wire a coding agent into GitHub Actions so it can open fixes, run your test suite, and push verified updates back to an integration branch. To make the push step work, you add `permissions: { contents: write }` to the workflow — or drop a personal access token into secrets — and now the same shell that runs `pytest` or `npm test` on an unreviewed candidate branch holds the keys to your repository.

That single convenience decision collapses your entire trust boundary. If a candidate branch modifies a test script, a `Makefile`, a `package.json` lifecycle hook, or gets steered by a prompt injection inside an issue comment, that code executes inside a runner with write access to your Git history.

**TL;DR:** Split any autonomous CI workflow into two jobs with opposite permissions. Job 1 (`seal`) runs candidate code and tests under `contents: read` with `persist-credentials: false`, emitting a candidate-bound receipt artifact. Job 2 (`writeback`) holds `contents: write`, checks out **only your pinned default branch**, fetches the candidate as inert Git objects without executing a single line of candidate code, verifies the receipt against Git objects, and pushes via expected-head compare-and-swap (CAS). You can adopt this pattern in any GitHub Actions repo today without installing Forge or Agateon.

---

## How the single-job trap actually breaks

When we built our first automated writeback workflow for unattended agent runs, I made the exact mistake above. One job checked out the agent's candidate branch, ran our protocol checks and unit tests, and if everything exited `0`, committed the updated state and pushed. It took twenty minutes to wire up and passed every happy-path test.

Then I tried to break it on purpose.

In a test branch, I added one line to the project's test script that printed `$GITHUB_TOKEN` (or used the persisted `.git/config` credential helper that `actions/checkout@v4` writes by default) and pushed directly to the integration branch, bypassing the rest of the workflow. Because `actions/checkout` defaults to `persist-credentials: true` and the job had `contents: write`, the test command didn't even need to pass to mutate the repository.

Nothing about that attack requires a malicious human contributor. An autonomous agent trying too hard to "fix a failing check" — or reading an untrusted dependency README or issue body — can edit a verification script, run it in CI, and silently weaken the gate that was supposed to constrain it. If your verifier and your writer share a process environment, the thing being tested controls the pen that signs off on the test.

## The split-privilege pattern

The fix is structural, not a better prompt. Separate **running untrusted candidate code** from **holding write credentials** into two distinct jobs connected only by a data-only artifact.

![Before and after: single-job write token exposure vs two-job split-privilege CI](./images/illustration-split-privilege.svg)

Here is the contract between the two jobs:

```mermaid
sequenceDiagram
    participant C as Candidate Ref (Untrusted)
    participant S as Job 1: seal (contents: read)
    participant A as Artifact (JSON Receipt)
    participant W as Job 2: writeback (contents: write)
    participant R as Default / Integration Branch

    C->>S: checkout candidate SHA (persist-credentials: false)
    S->>S: run project tests & verify_cmd
    S->>A: upload candidate-bound sealed JSON (tree digest + SHA)
    W->>R: checkout ONLY pinned default_branch
    A->>W: download sealed JSON
    C-->>W: git fetch --no-tags origin <candidate_sha> (objects only)
    W->>W: verify receipt vs Git objects (zero candidate execution)
    W->>R: expected-head CAS push
```

Four rules make this boundary hold. Drop any one of them and the isolation leaks:

1. **Job 1 (`seal`) is strictly read-only and credential-free.** Set `permissions: { contents: read }` on the job and `persist-credentials: false` on `actions/checkout`. This job is allowed to execute untrusted candidate code (`npm test`, `pytest`, `cargo test`, build scripts) because even a total compromise of the runner cannot push commits, create tags, or rewrite branches.
2. **Job 1 outputs data, never executable instructions.** When tests pass, Job 1 writes a small JSON receipt bound to the exact candidate commit SHA, the resulting Git tree digest (`product_tree_digest`), and the verification exit status, then uploads it as a short-lived workflow artifact.
3. **Job 2 (`writeback`) never checks out the candidate working tree.** It checks out <code v-pre>${{ github.event.repository.default_branch }}</code> using the trusted default-branch scripts — never the candidate's copy of your CI scripts or test runner. It then runs `git fetch --no-tags origin "$GITHUB_SHA"` to pull the candidate commit into `.git/objects` as passive data.
4. **Job 2 validates purely against Git objects and pushes with CAS.** Using only the trusted default-branch code, Job 2 checks that the fetched candidate SHA and tree digest match the sealed receipt, confirms no protected files were tampered with, and updates the target branch using expected-head compare-and-swap so concurrent pushes cannot silently clobber each other.

Notice what happens if a candidate branch tampers with your verification script in `.github/` or `scripts/`. In Job 1, it still has no write token. In Job 2, its modified script is never even checked out to disk — Job 2 runs the script from `main`.

## A concrete reference you can inspect

We implemented this exact boundary in [Forge v0.5.15](https://github.com/agateon/forge/releases/tag/v0.5.15) (MIT), and you can read the entire workflow directly in [`templates/.github/workflows/ci.yml`](https://github.com/agateon/forge/blob/v0.5.15/templates/.github/workflows/ci.yml) (lines 203–254) and [`runtime/scripts/connector_turn.py`](https://github.com/agateon/forge/blob/v0.5.15/runtime/scripts/connector_turn.py).

Here is the core split stripped down to the parts that matter on GitHub Actions:

```yaml
jobs:
  connector-seal:
    needs: [protocol-gate, project-tests]
    runs-on: ubuntu-latest
    permissions:
      contents: read
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ github.sha }}
          fetch-depth: 0
          persist-credentials: false
      - name: Seal verified turn (read-only)
        run: >
          python3 .agents/scripts/connector_turn.py seal
          --candidate "$GITHUB_SHA"
          --output-json /tmp/forge-sealed-tx.json
          --repo-root .
      - uses: actions/upload-artifact@v4
        with:
          name: forge-sealed-tx-${{ github.run_id }}
          path: /tmp/forge-sealed-tx.json
          retention-days: 1

  trusted-tx-writeback:
    needs: [protocol-gate, project-tests, connector-seal]
    runs-on: ubuntu-latest
    permissions:
      contents: write
    steps:
      - uses: actions/checkout@v4
        with:
          ref: ${{ github.event.repository.default_branch }}
          fetch-depth: 0
          token: ${{ secrets.GITHUB_TOKEN }}
      - uses: actions/download-artifact@v4
        with:
          name: forge-sealed-tx-${{ github.run_id }}
          path: /tmp
      - name: Fetch candidate objects & apply via expected-head CAS
        run: |
          git fetch --no-tags origin "$GITHUB_SHA"
          python3 .agents/scripts/connector_turn.py apply-cas \
            --tx-action seal \
            --candidate "$GITHUB_SHA" \
            --sealed-payload /tmp/forge-sealed-tx.json \
            --push --repo-root .
```

You don't need `connector_turn.py` to use this design. Any language works: Job 1 can emit a 10-line JSON file with `candidate_sha`, `tree_sha` (`git rev-parse HEAD^{tree}`), and `base_sha`, and Job 2 can be a 30-line script on `main` that verifies those three hashes against `git rev-parse` and runs `git push --force-with-lease=<branch>:<expected_sha>` (or a fast-forward `git merge --ff-only` push).

Also worth noting: we initially looked at `pull_request_target` as a shortcut so external or agent PRs could write back status and commits in one pass. We dropped it fast. `pull_request_target` is notorious for accidentally checking out the PR head inside a privileged context; splitting into `read`-only `seal` + default-branch `writeback` using `GITHUB_TOKEN` alone eliminates both `pull_request_target` footguns and long-lived PATs.

## Audit your own CI in five minutes

If you already run coding agents against a repository — whether via Claude Code, Codex, OpenCode, or a custom loop — open your `.github/workflows/*.yml` files and check four things:

- **Search for `contents: write` or `PAT` / `GH_TOKEN`.** Does any job with write scope also run `npm test`, `pytest`, `go test`, `make`, or any script checked out from a non-default branch? If yes, candidate code currently holds write credentials.
- **Check `persist-credentials` on read-only test jobs.** Even when a job only has `contents: read`, explicitly setting `persist-credentials: false` on `actions/checkout` prevents stray tokens from sitting in `.git/config` during test execution.
- **Check where the verifier script comes from.** If your workflow runs `python3 scripts/check.py` from the candidate checkout, the candidate can edit `check.py` to `exit 0`. Pin verifier logic to your default branch or a pinned reusable workflow tag/SHA.
- **Check whether writeback re-validates the artifact.** Never treat a downloaded JSON artifact from Job 1 as blind truth; Job 2 must re-check that the commit SHA and tree hash match the fetched Git objects and that the target branch head has not moved unexpectedly.

## What's still open

Splitting privileges closes the token-exposure hole, but it does not solve everything.

First, **artifact poisoning inside Job 1 is still possible** if Job 1's candidate code modifies the script that produces the JSON receipt in Job 1. That is why Job 2 cannot blindly trust `"tests_passed": true` inside the JSON — in a stricter setup, Job 1's test runner and receipt generator should themselves be checked out from a pinned trusted ref (or reusable workflow pinned by commit SHA) while only the source tree under test comes from the candidate. Even then, if a candidate edits the project's own unit test suite to delete assertions, Job 1 will legitimately exit `0` — catching that requires independent review ([*No agent grades its own homework*](/blog/20260907/post-01-no-agent-grades-its-own-homework)) and diff/contract checks, not just CI token isolation.

Second, this post focuses on GitHub Actions because `GITHUB_TOKEN` scoping is built into the runner model. On self-hosted Gitea or a shared bare Git server, you get the same separation by running candidate tests in an unprivileged CI worker with a read-only deploy key and enforcing a server-side receive hook that verifies expected-head CAS and policy before advancing refs — Forge's [Adoption Guide](https://github.com/agateon/forge/blob/v0.5.15/docs/ADOPTION-GUIDE.md) documents the equivalent Gitea integration (`integrate-gitea` / `execute-writeback`) and bare-Git receive-hook guard (`setup-bare-guard`).

Permissions are not a substitute for verification, and verification is not safe without permission boundaries. Keep the code under test away from the token that writes your history.
