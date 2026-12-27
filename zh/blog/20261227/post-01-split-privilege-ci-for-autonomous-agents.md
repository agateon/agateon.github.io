---
title: "候选 PR 的代码永远不该碰写令牌：面向自主 Agent 的分权 CI 模式"
date: 2026-12-27
description: "把自主 Agent 的 CI 拆成只读验证与默认分支受控写回两阶段，彻底切断候选代码接触仓库写令牌的路径。"
tags:
  - ci-security
  - autonomous-agents
  - github-actions
  - verification
---

![封面：候选 PR 的代码永远不该碰写令牌](./images/cover.svg)

把 coding agent 接入 GitHub Actions，让它自动修 bug、跑测试并把通过的结果写回集成分支，听起来很顺手。很多人第一步就会给 workflow 加上 `permissions: { contents: write }`，或者干脆塞进一个 PAT——于是，跑 `pytest` 或 `npm test` 的同一个 shell，顺带拿到了改写整个仓库历史的钥匙。

这一步图省事，整个信任边界就塌了。只要候选分支改了一行测试脚本、`Makefile`、`package.json` 的生命周期 hook，或者 agent 读到 Issue 评论里的提示词注入，不可信代码就会直接在持有写权限的 runner 里执行。

**TL;DR：** 把自主交付的 CI 拆成权限完全相反的两个 job。第一阶段（`seal`）只拿 `contents: read` 并关闭 `persist-credentials`，专门负责跑候选分支的构建和测试，最后产出一份绑定 commit SHA 与树摘要的 JSON 回执。第二阶段（`writeback`）才拿 `contents: write`，但它**只检出默认分支代码**，把候选提交当作纯 Git 对象拉下来核对，绝不执行候选分支里的任何一行代码，核验通过后按预期 head 做 CAS 原子写回。这套模式不绑定任何工具，今天就能抄进你自己的 GitHub Actions。

---

## 单一 job 方案是怎么被击穿的

我们最早给无人值守 agent 搭自动写回流水线时，也踩过一模一样的坑。当时只有一个 job：检出 agent 推上来的候选分支，跑协议检查和单测，只要 exit code 为 `0`，就顺手提交状态并 push。二十分钟搭完，正常路径一路绿灯。

后来我自己动手试着攻击它。

我在测试分支里往项目测试脚本塞了一行命令，直接复用 `actions/checkout@v4` 默认留在 `.git/config` 里的凭据助手，跳过了后面的所有检查，直接向集成分支推了提交。`actions/checkout` 默认 `persist-credentials: true`，加上 job 自己带着 `contents: write`，测试甚至不需要跑通就能改写仓库。

更麻烦的是，这种越界不需要坏人配合。一个拼命想“把红灯修绿”的 agent，或者读了外部依赖 README、Issue 评论后被带偏的会话，都可能顺手改掉校验脚本，在 CI 里把自己要过的门禁给绕过去。如果被测代码和写回动作共用同一个进程环境，签字的笔其实攥在被测物手里。

## 两阶段分权模式

这个问题靠写更严厉的 prompt 解决不了，必须在结构上拆开：**跑不可信候选代码**的 job 绝不拿写权限，**拿写权限**的 job 绝不跑候选代码，两者之间只通过纯数据 artifact 传递结果。

![对比图：单 job 暴露写令牌与两阶段分权 CI 边界](./images/illustration-split-privilege.svg)

完整链路长这样：

```mermaid
sequenceDiagram
    participant C as 候选提交（不可信）
    participant S as Job 1: seal（只读）
    participant A as Artifact（JSON 回执）
    participant W as Job 2: writeback（可写）
    participant R as 默认 / 集成分支

    C->>S: 检出候选 SHA（persist-credentials: false）
    S->>S: 运行项目测试与 verify_cmd
    S->>A: 上传绑定候选 SHA 与树摘要的 JSON 回执
    W->>R: 仅检出锚定的 default_branch
    A->>W: 下载 JSON 回执
    C-->>W: git fetch --no-tags origin <candidate_sha>（仅拉对象）
    W->>W: 仅对照 Git 对象核验回执（零执行候选代码）
    W->>R: 预期 head CAS 原子推送
```

想让这道隔离墙真正立住，下面四条缺一不可：

1. **第一阶段（`seal`）严格只读、不留凭据。** 显式声明 `permissions: { contents: read }`，并把 `actions/checkout` 的 `persist-credentials` 设为 `false`。在这个沙箱里，尽管放手跑 `npm test`、`pytest` 或 `cargo test`——哪怕 runner 被候选代码完全接管，它也推不动分支、打不了 tag。
2. **第一阶段只交数据，不交可执行脚本。** 测试跑通后，产出一个精简的 JSON 回执，锁死候选 commit SHA、产物树哈希（`product_tree_digest`）与退出状态，作为短期 artifact 上传。
3. **第二阶段（`writeback`）绝不检出候选工作树。** 它只检出 <code v-pre>${{ github.event.repository.default_branch }}</code>，跑的是主分支上早就审核过的脚本，绝不碰候选分支里的 CI 脚本或测试入口。需要看候选内容时，只跑 `git fetch --no-tags origin "$GITHUB_SHA"`，把提交对象安静地拉进 `.git/objects`。
4. **第二阶段纯对照 Git 对象核验，并用 CAS 写回。** 主分支上的可信脚本核对下载的 JSON 回执与刚拉下来的 Git 对象哈希一致、没有篡改受保护文件，再以预期 head 做 compare-and-swap 推送，防止并发写回互相覆盖。

哪怕候选分支偷偷改掉了 `.github/` 或 `scripts/` 里的门禁脚本，它在第一阶段拿不到写令牌，在第二阶段根本不会被检出到磁盘——第二阶段永远只运行 `main` 上的那份代码。

## 一份可以直接照着看的实现

我们在 MIT 开源的 [Forge v0.5.15](https://github.com/agateon/forge/releases/tag/v0.5.15) 里落地的就是这套结构。完整源码可以直接看 [`templates/.github/workflows/ci.yml`](https://github.com/agateon/forge/blob/v0.5.15/templates/.github/workflows/ci.yml)（第 203–254 行）和 [`runtime/scripts/connector_turn.py`](https://github.com/agateon/forge/blob/v0.5.15/runtime/scripts/connector_turn.py)。

把 GitHub Actions 里最核心的分权片段抽出来，大概就这么长：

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

你完全没必要为了这套边界去装 `connector_turn.py`。换任何语言都行：第一阶段输出一个十几行的 JSON（记录 `candidate_sha`、`git rev-parse HEAD^{tree}` 拿到的 `tree_sha` 和 `base_sha`），第二阶段在 `main` 上写个三十行脚本核对这三个哈希，再用 `git push --force-with-lease=<branch>:<expected_sha>` 或快进合并推上去就行。

顺便提一句我们踩过的岔路：最开始我们也试过用 `pull_request_target` 偷懒，想让外部或 agent 的 PR 在一次运行里完成校验和回写。试完很快就撤掉了——`pull_request_target` 极易在不经意间把 PR 里的代码检出到高权限上下文里。拆成只读 `seal` 加默认分支 `writeback`，全程只用内置 `GITHUB_TOKEN`，既绕开了 `pull_request_target` 的暗坑，也省掉了到处传长期 PAT 的风险。

## 五分钟自查你自己的仓库

无论你现在用的是 Claude Code、Codex、OpenCode 还是自建循环，打开 `.github/workflows/*.yml`，对照下面四条扫一遍：

- **查 `contents: write` 与 `PAT` / `GH_TOKEN`：** 任何一个带写权限的 job，有没有同时跑 `npm test`、`pytest`、`go test`、`make` 或任何来自非默认分支的脚本？只要有，候选代码就已经拿到了写权限。
- **查只读测试 job 的 `persist-credentials`：** 哪怕只有 `contents: read`，也把 `actions/checkout` 的 `persist-credentials: false` 写死，别把多余的 token 留在 `.git/config` 里。
- **查校验脚本从哪来：** 如果 workflow 跑的是候选分支里的 `scripts/check.py`，候选提交改一行 `exit 0` 就能糊弄过去。把校验逻辑锚定在默认分支，或者锚定在带固定 commit SHA 的 reusable workflow 上。
- **查写回阶段有没有二次核验：** 不要盲信第一阶段传过来的 JSON artifact。第二阶段必须对照 `git fetch` 拉下来的对象重算并核对 commit SHA、树摘要和目标分支当前 head。

## 还没彻底解决的地方

分权把写令牌泄露的洞堵住了，但有两类问题它解决不了。

第一，**第一阶段自身的回执伪造风险仍在。** 如果候选分支直接改了第一阶段里生成 JSON 回执的脚本，它就能在只读环境里伪造一份看似合规的回执。所以更严苛的做法，是把第一阶段的测试驱动和回执生成器也从锚定的可信 ref 检出，只把待测源码留在候选树里。即便做到这一步，如果候选提交直接把项目自己的单测断言删光了，第一阶段还是会老老实实退出 `0`——拦住这种“删测试换绿灯”靠的是独立上下文评审（见[《没有 agent 给自己的作业打分》](/zh/blog/20260907/post-01-no-agent-grades-its-own-homework)）与契约 diff 检查，不是光靠 CI 令牌隔离就能兜底的。

第二，本文以 GitHub Actions 为例，因为它的 `GITHUB_TOKEN` 按 job 细粒度授权开箱即用。如果你用的是自托管 Gitea 或共享裸仓库，思路完全一致：在低权限 CI worker 里配只读 deploy key 跑测试，把真正的写回校验放在服务端 receive hook 里做预期 head CAS 与策略检查；Forge 的 [Adoption Guide](https://github.com/agateon/forge/blob/v0.5.15/docs/ADOPTION-GUIDE.md) 里给出了对应的 Gitea 集成（`integrate-gitea` / `execute-writeback`）和裸仓库 receive-hook 守卫（`setup-bare-guard`）实现。

权限隔离替代不了独立核验，而没有权限隔离的核验随时可能被绕过。别让待测代码和写仓库的钥匙待在同一个进程里。
