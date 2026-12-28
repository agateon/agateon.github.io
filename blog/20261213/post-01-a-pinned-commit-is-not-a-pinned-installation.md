---
title: "A pinned Git commit is not a pinned installation"
date: 2026-12-13
description: "A reproducible four-case experiment shows why checking HEAD alone cannot establish the identity of installed files, and how to test the difference."
tags:
  - git
  - software-supply-chain
  - testing
  - engineering-practices
---

# A pinned Git commit is not a pinned installation

Your installer checks the expected commit SHA, then copies files from a local checkout. What happens if those files change without a commit?

![A fixed commit leads to two different working-tree contents; only the matching bytes pass the experimental gate.](./images/cover.svg)

## The gap between a commit and its checkout

Git identifies a committed tree. It does not make the working directory immutable. A checkout can contain edited tracked files, untracked files, or generated outputs while HEAD remains unchanged.

This distinction matters when an installer checks `git rev-parse HEAD` but reads its inputs from the working directory. The check establishes the commit identity, not the identity of the bytes about to be copied.

On December 12, while examining offline installation in Forge v0.4.6, we ran a small experiment on a GitHub-hosted runner. The first result was uncomfortable: both the clean source and a deliberately edited source installed successfully.

## Make the difference observable

We used a detached checkout of the exact same commit in both cases. The only deliberate edit was a harmless comment appended to `runtime/TEMPLATES.md`. We invoked the installer with the same `--expected-sha` and measured the SHA-256 digest of the installed file.

The [original probe](https://github.com/agateon/forge/blob/archive/v0.5-research-20261212/docs/research/experiments/runner_source_identity.py) and [raw experiment archive](https://github.com/agateon/forge/tree/archive/v0.5-research-20261212/docs/research/experiments/evidence) preserve the commands and results.

The modified file arrived at the destination with its modified digest. The installer also recorded that the source was dirty; this was not a case of hiding the dirty state. The question was whether an expected-commit option should reject a mismatch in the actual payload.

## Four cases, not one successful test

We then added an experimental preflight: compare the selected asset with the bytes of the trusted Git object, before invoking the installer. The [second experiment](https://github.com/agateon/forge/blob/archive/v0.5-research-20261212/docs/research/experiments/source_identity_regression.py) ran these four combinations:

| Source | Existing installer | Experimental byte check |
| --- | --- | --- |
| Unchanged | Installed exact bytes | Installed exact bytes |
| Modified, same HEAD | Installed modified bytes | Rejected before installation |

The positive case matters. A check that rejects every installation would also reject the modified source. It would not be a useful fix.

```mermaid
flowchart LR
  A[Trusted commit] --> B[Expected asset bytes]
  C[Working tree asset] --> D{Bytes match?}
  B --> D
  D -->|Yes| E[Installation may proceed]
  D -->|No| F[Reject]
```

The gate in this experiment covers one asset only. It is not a complete production installer correction.

## Apply the test to your own project

Choose an asset your installer actually consumes. In an isolated checkout, run the normal installation against a trusted commit, and compare the installed bytes with the expected artifact. Repeat after a harmless working-tree edit without moving HEAD. Check both the exit status and what reached the destination.

If you distribute a plain directory without Git metadata, use a manifest describing the expected contents, with its digest or signature obtained from an independently trusted release source. A digest stored only beside the files can be changed along with them.

For a production installer, extend the check to every relevant input and the installation program itself. Account for generated assets, unexpected files, symbolic links and changes between verification and use. Prefer installing from verified immutable content rather than checking mutable files and later reopening them.

## What remains open

These experiments used a local source directory on a hosted runner. They did not establish network isolation, full bundle verification, or resistance to concurrent modification. The tested installer was v0.4.6, not every later release. A full correction requires its own acceptance evidence.

The useful takeaway is the test design: if a claim is about installed contents, measure installed contents in both a valid and an invalid case. A green exit code by itself cannot answer that question.
