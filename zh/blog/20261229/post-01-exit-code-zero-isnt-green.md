---
title: "Exit Code 0 不等于没出事：给 AI 编码流水线加上告警门禁与高影响面不变式"
date: 2026-12-29
description: "为什么只看 exit code 0 会放过构建告警和跳过的集成检查，以及一套不依赖任何框架的 ANSI 告警门禁与高影响面不变式升级方案。"
tags:
  - verification
  - autonomous-agents
  - ci-cd
  - reliability
---

# Exit Code 0 不等于没出事：给 AI 编码流水线加上告警门禁与高影响面不变式

![封面图：Exit Code 0 不等于没出事——AI 编码流水线的告警门禁与高影响面不变式](./images/cover.svg)

你让 coding agent 修一个需求，它跑完测试拿到 `exit 0`，顺手提了 PR。界面一片绿灯。两天后线上打包出问题，大家翻记录才发现：agent 改了 `vite.config.ts`，只跑了一条局部单测，还无视了构建日志里明晃晃的黄色告警。

进程没崩，agent 就觉得万事大吉。

**省流版：** 别再把 `exit 0` 当成 AI 编码流水线的唯一绿灯。在你的验证包装脚本或 CI 里补两道轻量确定性检查：第一，先剥离 stdout/stderr 里的 ANSI 颜色转义和回车符，再按 fail-closed 规则匹配必拦告警；第二，用 `git diff` 匹配高影响面路径 glob（`package.json`、`pyproject.toml`、`Dockerfile*`、打包配置、`.github/workflows/**`），一旦命中就自动升级执行全仓不变式命令。下面给出一份 74 行 Python 标准库脚本，拿回去就能用。

---

## 绿灯是怎么把退化偷渡进主线的

这事我自己撞见过。一个周二下午，我盯着 agent 收尾一处前端路由修复。那次改动一共碰了三个文件：两个组件外加 `vite.config.ts`。agent 先跑了改动组件的局部单测，4 秒钟返回 `exit 0`；接着跑了站点构建，又是 `exit 0`，随即把任务标成可合并。

合入前我顺手往上翻了原始构建日志。夹在一堆进度条中间，Rollup 早就打了两条告警：`is dynamically imported by ... but also statically imported by ...`，紧接着又是 `(!) Some chunks are larger than 500 kB after minification`。更糟的是，那条局部单测根本没覆盖 SSR 打包产物。

人在本机跑构建，眼角余光多少会扫到一大片黄字。agent 读工具返回时基本不会在意——只要退出码不是非零，循环就判定成功，继续往下走。

几乎每支用 AI 写代码的团队都会踩进这两个盲区：

- **退出码为 0 的静默告警。** Vite、Rollup、Webpack、类型检查器、Python 的 `DeprecationWarning` 和各类 linter，经常在报出结构性退化后依然返回 `0`。十几个 PR 叠下来，告警堆成背景噪音，最后谁也不看。
- **高影响面改动只跑局部单测。** agent 天然追求快反馈，改了哪个文件就只跑对应的最小测试集。改普通工具函数这么干没问题；可一旦 diff 碰到了 `package.json`、`pyproject.toml`、`Cargo.toml`、`Dockerfile`、路由文件或 `.github/workflows/**`，局部单测根本兜不住全局连锁反应。

说白了，这俩问题都不是模型不够聪明，而是验证契约只认 `returncode == 0` 这一比特。

## 我们第一版踩过的三个坑

刚动手堵这两个漏洞时，我们写了最直觉的一版，结果连续栽了三次。

第一个坑是直接拿 `^\s*WARNING:` 和 `^\s*\(!\)\s+` 去匹配原始输出。真实构建里漏了一大半。Vite、Rollup、Cargo、pytest 输出告警前都会带 CSI ANSI 颜色码（比如 `\x1b[33m(!) ...\x1b[39m`），进度条还会夹杂 `\r` 回车符。行首第一个字符是 `\x1b` 而不是 `(!)`，带行首锚点的正则直接哑火。

第二个坑是拿 Python 标准库的 `fnmatch` 去配 `**/package.json`。它在 `apps/web/package.json` 上好使，遇到仓库根目录的 `package.json` 却悄悄返回 `False`——因为 `fnmatch` 硬性要求 `**/` 前面至少有一个字面斜杠。单包仓库或 monorepo 根目录最核心的清单文件，就这么滑过去了。

第三个坑更隐蔽。最初我们怕用户写错 `fail_on_warning_patterns` 正则把脚本搞崩，随手包了一层 `try/except re.error: continue`。结果一旦正则手滑写错，告警门禁就静默失效，构建照样绿灯放行。阻断规则编译失败，必须 fail closed 直接拦下来。

## 叠在 exit 0 之上的两道确定性门禁

修完这三个坑，结构其实很简单：在测试或构建命令跑完后，紧接两层开销极低的确定性检查——**告警信号扫描**和**高影响面不变式升级**。

![改进前后对比：只看退出码与告警门禁加高影响面不变式双门禁](./images/illustration-warning-gates.svg)

完整流转如下：

```mermaid
flowchart LR
    Run[执行验证命令] --> Exit{exit_code == 0?}
    Exit -->|否| Fail1[FAIL: 命令执行失败]
    Exit -->|是| Clean[剥离 ANSI CSI 与回车符]
    Clean --> Warn{命中必拦告警或正则非法?}
    Warn -->|是| Fail2[FAIL CLOSED: 告警门禁阻断]
    Warn -->|否| Diff[重算 git diff 变更路径]
    Diff --> Blast{命中高影响面 glob 或发布收敛节点?}
    Blast -->|否| Pass[PASS: 生成回执]
    Blast -->|是| Inv[自动执行全仓 invariant_cmds]
    Inv --> InvOK{全部不变式退出码为 0 且无必拦告警?}
    InvOK -->|否| Fail3[FAIL: 全仓不变式破损]
    InvOK -->|是| Pass
```

### 1. 先洗日志，再把“观察”和“阻断”拆开

千万别第一天就把所有告警都设成阻断。在老仓库里把 `DeprecationWarning:` 设成一票否决，不出一个小时团队就会把门禁关掉。

更稳妥的做法是把规则拆成两张表：

- `verify_warning_patterns`（只记不拦）：把去重后的告警行写进验证回执，直接摊在评审者和 agent 面前，不用再去翻四百行日志。默认覆盖五类常见信号：`(?i)^\s*WARN(?:ING)?[:\s\[]`、`^\s*\(!\)\s+`、`(?i)is dynamically imported by .* but also statically imported by`、`(?i)Some chunks are larger than` 和 `(?i)DeprecationWarning:`。
- `fail_on_warning_patterns`（命中即拦）：只放团队明确绝不妥协的告警模式，比如循环依赖、动静态混引导致分包失效或关键安全弃用提示。只要命中一条就把 `warning_gate_failed` 置为 `True`；列表里哪怕有一条非法正则，同样直接阻断。

### 2. 只在触及高影响面时，才花全仓不变式的开销

每次改两行工具函数就跑全量构建、类型检查和冒烟测试，既费时间又烧 token。可改了 `package.json` 或 `.github/workflows/ci.yml` 却只跑一条单测，主线迟早翻车。

按路径触发升级刚好卡在中间。维护一份兼容 monorepo 的高影响面 glob 列表——在我们开源的 [Forge 参考实现（`verify_signals.py`）](https://github.com/agateon/forge/blob/v0.5.24/runtime/scripts/forge_lib/verify_signals.py) 里，默认有 14 条规则，落在四类关键资产上：

- 依赖与包清单：`**/pyproject.toml`、`**/package.json`、`**/Cargo.toml`、`**/go.mod`
- 容器与编排：`**/Dockerfile*`、`**/docker-compose*.yml`、`**/docker-compose*.yaml`
- 构建与路由：`**/vite.config.*`、`**/webpack.config.*`、`**/rollup.config.*`、`**/next.config.*`、`**/nuxt.config.*`、`**/router.*`
- CI 工作流：`.github/workflows/**`

只要改动命中其中任意一条——或者走到最终发布收敛节点——验证器就自动拉起预置的 `invariant_cmds`（全量构建、schema 校验、跨包类型检查等）。普通任务照样秒级跑完，高影响面改动自动补齐防线。

## 74 行零依赖脚本，今天就能接入

这套机制不需要装任何框架，也不用起常驻服务。把下面这段 Python 3 标准库脚本存成 `scripts/verify_gate.py`，挂进 CI 或 agent 的验证命令里就能跑：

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
INVARIANT_CMDS = ["npm run build"]  # 替换成你仓库的全仓不变式命令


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

留意 `glob_to_regex` 里的两处细节：开头的 `**/` 被编译成 `(?:.*/)?`，所以仓库根目录的 `package.json` 和三层子目录下的 `packages/web/package.json` 都能稳稳命中；用 `removeprefix("./")` 而不是 `lstrip("./")`，则避免误删 `.github/workflows/**` 开头的点号。

## 如果你的流水线会复用验证回执，还得堵两处漏洞

如果每次合入都在单个 CI job 里现跑 `verify_gate.py`，上面 74 行已经够用。但如果你的系统像[分权 CI](/zh/blog/20261227/post-01-split-privilege-ci-for-autonomous-agents)或多轮 harness 一样，会在不同会话间传递和复用验证回执，还有两个容易漏掉的口子：

1. **规则收紧后拿旧回执蒙混过关。** agent 十点跑过一轮 `pytest`，十点零五分你往配置里加了新的 `fail_on_warning_patterns` 或 `invariant_cmds`。如果校验器只认旧回执里的 `"exit_code": 0`，新规则压根没跑。解法是把当前告警配置哈希（`warning_config_sha256`）和不变式配置哈希（`invariant_config_sha256`）写进回执，哈希对不上就拒收，逼它重跑。
2. **回执自己声称 `blast_radius_hits: []`。** 永远别轻信回执自己填的改动清单。验收校验时，必须基于 `git diff` 独立重算受影响路径（对应 [`verify_signals.py`](https://github.com/agateon/forge/blob/v0.5.24/runtime/scripts/forge_lib/verify_signals.py) 中的 `recompute_blast_radius_hits`），发现回执漏报了高影响面文件直接判不通过。

这两步校验都是毫秒级，哪怕工作区归 agent 自己写，验真端也照样不被糊弄。

## 还没解决的边界

这两道门禁能兜住一大类静默退化，但边界也很清楚。

第三方依赖告警依然要人维护。某个上游包升完级突然在 `node_modules` 或 `site-packages` 里狂吐 `DeprecationWarning`，盲目全拦只会逼团队绕开规则。`fail_on_warning_patterns` 宁少勿滥，只锁自己能修的信号，宽泛正则留在观察表里。

普通业务代码里的逻辑 bug 照样过关。如果 agent 在 `src/billing/calc.py` 里写错了一个边界条件，编译器不报 warning，也没碰任何配置文件，这两道门禁都不会响。它们补的是测试和[独立上下文评审](/zh/blog/20260907/post-01-no-agent-grades-its-own-homework)的盲区，没法替代前者。

重型不变式会拖慢迭代节奏。要是你的 `invariant_cmds` 一跑二十分钟，agent 每次往 `package.json` 加个依赖都会超时。把不变式控制在分钟级（类型检查、生产构建、schema 或冒烟测试），跑得慢的全量端到端矩阵留给异步 CI。

## 这周就能在自己仓库查的三件事

如果你的 coding agent 或 CI 现在还只看 `exit 0`，顺手查三项就能见效：

1. 拿最近一次“绿灯”构建日志过一遍 `strip_ansi_and_cr`，数数里面悄悄攒了多少条 `WARN` 或 `(!)`。
2. 挑出你技术栈里最容易演变成线上故障的 2 条告警正则，设为 fail-closed 阻断。
3. 列出仓库里“改一行可能炸一片”的 5 到 10 个文件（清单、打包配置、路由、CI 工作流），给它们绑上一条够快的全仓不变式命令。

### 参考代码与延伸阅读

- 开源参考实现（MIT，纯 Python 3.11+ 标准库）：`agateon/forge`（`v0.5.24`）[`runtime/scripts/forge_lib/verify_signals.py`](https://github.com/agateon/forge/blob/v0.5.24/runtime/scripts/forge_lib/verify_signals.py)
- [候选 PR 的代码永远不该碰写令牌：面向自主 Agent 的分权 CI 模式](/zh/blog/20261227/post-01-split-privilege-ci-for-autonomous-agents)
- [别让上下文压缩把约束压没了：长程 Agent 会话的受保护条款与证据锚点保真](/zh/blog/20261228/post-01-context-compaction-without-amnesia)
