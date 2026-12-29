<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { useData } from 'vitepress'
import { copyTextToClipboard } from '../copyText'
import { useReveal } from '../useReveal'

useReveal()

const { localeIndex } = useData()
const zh = computed(() => localeIndex.value === 'zh')
const prefix = computed(() => (zh.value ? '/zh' : ''))

const activeInstall = ref(0)
const activeCap = ref(0)
const copyState = ref<{ idx: number | null; status: 'idle' | 'copied' | 'failed' }>({ idx: null, status: 'idle' })

let copyTimer: ReturnType<typeof setTimeout> | null = null

onUnmounted(() => {
  if (copyTimer) clearTimeout(copyTimer)
})

const installModes = computed(() =>
  zh.value
    ? [
        {
          tab: '完整仓库协议（Pinned Ref）',
          desc: '一键为软件仓库接入完整的 .agents/ 持久目标状态、租约协调、持续自主循环与分权 CI 门禁（需 Git + Python 3.11+，零第三方依赖，初始化为干净 halted 就绪态）。',
          cmd: 'FORGE_REF=<latest-tag> && curl -fsSL "https://raw.githubusercontent.com/agateon/forge/${FORGE_REF}/templates/install.sh" | FORGE_REF="$FORGE_REF" sh -s -- . --ref "$FORGE_REF" --require-sha --with-ci',
          follow: 'python3 .agents/scripts/proto.py check && python3 .agents/scripts/proto.py status --brief',
          prereq: '请将 <latest-tag> 替换为 GitHub Releases（releases/latest）的最新版本标签。完成后通过 proto.py init-goal 在单目标隔离分支启动真实开发目标。',
        },
        {
          tab: 'CLI 与 forge guard（Wheel）',
          desc: '直接从 GitHub Release 锚定安装零依赖 wheel（入口命令为 forge；支持 SHA256SUMS.txt 校验），可立即在任意仓库运行无状态 forge guard 或查看只读状态。',
          cmd: 'FORGE_REF=<latest-tag> && pipx install "https://github.com/agateon/forge/releases/download/${FORGE_REF}/agateon_forge-${FORGE_REF#v}-py3-none-any.whl"',
          follow: 'forge guard init && forge guard verify --cmd "<your-test-cmd>" && forge guard check',
          prereq: '也可免全局安装临时运行：uvx --from "https://github.com/agateon/forge/releases/download/${FORGE_REF}/agateon_forge-${FORGE_REF#v}-py3-none-any.whl" forge status --brief（支持 Linux / macOS / 原生 Windows）。',
        },
        {
          tab: '气隙离线安装（--offline）',
          desc: '无公网内网环境严格禁用远程回退：基于经 SHA256SUMS.txt 校验的本地 Release Git 镜像目录，按 40 位提交哈希逐字节校验并原子安装（失败自动回滚）。',
          cmd: 'sh /path/to/forge/templates/install.sh . --offline --source-dir /path/to/forge --require-sha --expected-sha <40-char-commit-sha> --with-ci',
          follow: 'python3 .agents/scripts/proto.py check && python3 .agents/scripts/proto.py probe-capabilities --json',
          prereq: '将 /path/to/forge 与 <40-char-commit-sha> 替换为本地已核验的 Release 镜像路径与提交哈希；完整离线说明见 ADOPTION-GUIDE.md 与 RELEASE_POLICY.md。',
        },
      ]
    : [
        {
          tab: 'Full Repo Protocol (Pinned Ref)',
          desc: 'Adopt durable Git-backed goals, lease coordination, continuous autonomous loops, and split-privilege CI in your repository (Git + Python 3.11+, zero third-party deps; initializes a clean halted ready state).',
          cmd: 'FORGE_REF=<latest-tag> && curl -fsSL "https://raw.githubusercontent.com/agateon/forge/${FORGE_REF}/templates/install.sh" | FORGE_REF="$FORGE_REF" sh -s -- . --ref "$FORGE_REF" --require-sha --with-ci',
          follow: 'python3 .agents/scripts/proto.py check && python3 .agents/scripts/proto.py status --brief',
          prereq: 'Replace <latest-tag> with the latest tag from GitHub Releases (releases/latest). Start a real delivery goal via proto.py init-goal on an isolated goal branch while keeping main neutral.',
        },
        {
          tab: 'CLI & forge guard (Wheel)',
          desc: 'Install the zero-dependency forge CLI directly from a pinned GitHub Release wheel (verified via SHA256SUMS.txt) for stateless forge guard receipts or read-only status views.',
          cmd: 'FORGE_REF=<latest-tag> && pipx install "https://github.com/agateon/forge/releases/download/${FORGE_REF}/agateon_forge-${FORGE_REF#v}-py3-none-any.whl"',
          follow: 'forge guard init && forge guard verify --cmd "<your-test-cmd>" && forge guard check',
          prereq: 'Or run ephemerally without global install: uvx --from "https://github.com/agateon/forge/releases/download/${FORGE_REF}/agateon_forge-${FORGE_REF#v}-py3-none-any.whl" forge status --brief (Linux, macOS, and native Windows).',
        },
        {
          tab: 'Air-Gapped Offline (--offline)',
          desc: 'Strictly disables public network fallback: installs atomically from a verified local Release Git mirror pinned to its 40-char commit SHA with automatic rollback on failure.',
          cmd: 'sh /path/to/forge/templates/install.sh . --offline --source-dir /path/to/forge --require-sha --expected-sha <40-char-commit-sha> --with-ci',
          follow: 'python3 .agents/scripts/proto.py check && python3 .agents/scripts/proto.py probe-capabilities --json',
          prereq: 'Replace /path/to/forge and <40-char-commit-sha> with your verified local Release mirror and commit SHA from SHA256SUMS.txt; see ADOPTION-GUIDE.md and RELEASE_POLICY.md.',
        },
      ],
)

const capabilities = computed(() =>
  zh.value
    ? [
        {
          index: '01',
          title: '目标驱动持续研发与断点恢复',
          short: '单目标隔离分支 + 中立 main 治理',
          body: 'Forge 不是一次性代码检查脚本，而是驱动 AI 代理跨会话持续交付的工程底座。每个目标在 .agents/goals/<goal_id>/ 下维护独立的 GOAL.md、TASKS.yaml、ACCEPTANCE.json 与只追加 PROGRESS.jsonl 账本，并运行在独立分支（dev/goal/<goal_id>）上，任何会话中断都可无损恢复。',
          mechanism: '远端 Git Ref CAS 租约（默认 45 分钟）防止并发覆盖；通过 forge-loop.sh --driver-managed 或 SubAgent 调度自动推进 AUTO/AGENT 切片，并由 check-neutral 守住默认分支中立清洁。',
          boundary: '禁止直接向默认分支 push、禁止 --force 与 git branch -D；发布流程遵循 RELEASE_POLICY.md 的确定性门禁要求。',
        },
        {
          index: '02',
          title: '硬会话隔离与防自审门禁',
          short: '加锁前身份校验，堵死同源伪装评审',
          body: '所有代码、测试、脚本与受保护文档改动不可跳过评审直接 DONE。协议在加锁前校验规范化归属身份与会话隔离，拒绝匿名评审者、伪造后缀别名与同会话自审。',
          mechanism: '结合 P0–P3 严重度与布尔型必选义务检查：只要必选义务未通过，即便无 P0/P1 问题也强制退回返工。',
          boundary: '100% 落在纯文档白名单且不属于受保护文档的改动可单轮完成，避免过度仪式。',
        },
        {
          index: '03',
          title: '告警门禁与高影响面不变式',
          short: '确定性验证信号引擎（verify_signals.py）',
          body: '内置确定性验证信号引擎：自动剥离 ANSI 转义序列与回车符捕获验证告警，支持配置 fail_on_warning_patterns 遇告警即失败，并在触及 monorepo 高影响面 glob 或收敛验收节点（T998/T999）时自动触发 invariant_cmds。',
          mechanism: '候选绑定回执（verify-<ID>.json）记录回执摘要、产物树指纹与 head_sha，默认禁止未经声明的缓存复用。',
          boundary: '本地 run-verify 回执防止参数遗漏与口头误报，但不能替代可信 CI 在不可信开发机上提供密码学执行证明。',
        },
        {
          index: '04',
          title: '有界并发与产物 DAG',
          short: '多目标协同与防搭便车发布校验',
          body: '当 max_concurrency > 1 时，通过工作单元级租约、互斥资源隔离与产物 DAG（含环检测）协调并发任务；遇到语义冲突自动降级串行。',
          mechanism: '发布门禁自动拦截携带未验收目标提交的分支（UNACCEPTED_GOAL_PIGGYBACK），要求在干净候选分支重新验证后再合入。',
          boundary: '支持多目标伞状验收与跨目标调度，所有集成均受严格祖先与树摘要校验约束。',
        },
        {
          index: '05',
          title: '跨平台原生支持与分权 CI',
          short: 'Linux / macOS / Windows · GitHub / Gitea / Bare Git',
          body: '原生支持 Linux、macOS 与 Windows（UTF-8 / LF 契约、静态跨平台卫生检查与 windows-smoke CI 实测）。GitHub 路径采用双阶段权限隔离：低权限 connector-seal（contents:read）负责运行验证与封存回执；高权限 trusted-tx-writeback（contents:write）仅在默认分支执行 CAS 写回，绝不运行候选 PR 中的任何代码。',
          mechanism: '零第三方 Python 依赖（仅需 Python 3.11+ 标准库）：同等支持自托管 Gitea 与共享 Bare Git 原子更新。',
          boundary: '诚实区分 4 级触发模型（事件驱动 / 定时任务 / 代理定时 / 交互按需）；缺乏验证触发器时绝不承诺无人值守。',
        },
      ]
    : [
        {
          index: '01',
          title: 'Continuous Goal-Driven Delivery & Recovery',
          short: 'Single-goal branches + neutral-main governance',
          body: 'Forge is not a one-off linter — it is an autonomous engineering protocol for real multi-session repository delivery. Each goal tracks GOAL.md, TASKS.yaml, ACCEPTANCE.json, and an append-only PROGRESS.jsonl ledger under .agents/goals/<goal_id>/ on its own branch (dev/goal/<goal_id>) so any interrupted session resumes cleanly.',
          mechanism: 'Remote Git Ref CAS leases (45 min default) prevent clobbers; forge-loop.sh --driver-managed or SubAgent dispatch advances deterministic AUTO and isolated AGENT slices, while check-neutral keeps default_branch clean.',
          boundary: 'Direct pushes to default_branch, --force, and git branch -D are blocked. Releases follow the deterministic checks codified in RELEASE_POLICY.md.',
        },
        {
          index: '02',
          title: 'Hard Session Isolation & Anti-Self-Review',
          short: 'Pre-lock identity checks close self-approval bypasses',
          body: 'Code, test, script, CI, and protected doc edits cannot jump directly to DONE. Pre-lock canonical owner and session isolation checks reject anonymous reviewers, synthetic suffixes, and same-session self-approval.',
          mechanism: 'Combines P0–P3 findings with strict boolean required_obligations_passed: any failed obligation forces REJECT even with zero P0/P1 defects.',
          boundary: 'Pure doc edits matching 100% doc_only_globs outside protected_docs may complete in one round without ceremony.',
        },
        {
          index: '03',
          title: 'Warning Gates & Blast-Radius Invariants',
          short: 'Deterministic verification signals (verify_signals.py)',
          body: 'Built-in deterministic signal engine strips ANSI escapes and carriage returns to capture warnings, fails closed on fail_on_warning_patterns, and auto-runs invariant_cmds whenever edits hit monorepo-safe high-blast-radius globs or T998/T999 convergence gates.',
          mechanism: 'Candidate-bound receipts (verify-<ID>.json) bind receipt_sha256, product_tree_digest, and head_sha; receipt reuse is fail-closed by default.',
          boundary: 'Local run-verify receipts prevent omission and misreporting, not cryptographic execution proof on untrusted local machines — trusted CI remains required.',
        },
        {
          index: '04',
          title: 'Bounded Concurrency & Artifact DAG',
          short: 'Multi-goal orchestration & anti-piggyback gates',
          body: 'Supports max_concurrency > 1 via per-unit leases, mutex resource guards, and an artifact-driven DAG with cycle detection. Semantic conflicts automatically degrade to serial execution.',
          mechanism: 'check-release-gate rejects branches carrying unaccepted goal commits (UNACCEPTED_GOAL_PIGGYBACK) and enforces clean candidate re-verification.',
          boundary: 'Multi-goal umbrella acceptance and release completion verify actual delivery ancestry on the authoritative default branch.',
        },
        {
          index: '05',
          title: 'Cross-Platform Support & Split-Privilege CI',
          short: 'Linux / macOS / Windows · GitHub / Gitea / Bare Git',
          body: 'Runs natively across Linux, macOS, and Windows (enforced by LF/UTF-8 contracts, static cross-platform hygiene checks, and windows-smoke CI). On GitHub, read-only connector-seal (contents:read) verifies and seals payloads while trusted-tx-writeback (contents:write) applies CAS updates strictly on the pinned default branch — candidate code never touches write tokens.',
          mechanism: 'Zero third-party Python dependencies (Python 3.11+ stdlib only). First-class support for self-hosted Gitea and shared bare Git receive hooks.',
          boundary: 'Explicit 4-tier trigger model (event-driven, cron/CI schedule, agent timer, interactive). Never promises unattended execution without a verified trigger.',
        },
      ],
)

async function copyInstall(idx: number, text: string) {
  const ok = await copyTextToClipboard(text)
  copyState.value = { idx, status: ok ? 'copied' : 'failed' }
  if (copyTimer) clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    if (copyState.value.idx === idx) {
      copyState.value = { idx: null, status: 'idle' }
    }
  }, 2200)
}

function getCopyLabel(idx: number) {
  if (copyState.value.idx !== idx) return copy.value.copyText
  if (copyState.value.status === 'copied') return copy.value.copiedText
  if (copyState.value.status === 'failed') return copy.value.copyFailedText
  return copy.value.copyText
}

const copy = computed(() =>
  zh.value
    ? {
        kicker: 'FORGE · MIT 开源 · 跨平台持续发布',
        h1: 'Forge',
        h1Sub: '目标驱动的自主软件工程协议与持续交付保障',
        lead: '独立的零第三方依赖协议与确定性运行底座。复用你现有的 AI 编程 Harness（Codex / Claude Code / OpenCode / Pi / 本地模型），围绕可验证目标持续推进多轮研发、自动恢复断点并安全合入主分支。',
        ctaGithub: 'GitHub 源码',
        ctaReleases: '最新发布版本',
        ctaGuide: '官方接入指南',
        stepInstall: '01 安装',
        stepVerify: '02 验收',
        capTitle: '核心机制与工程边界',
        capSub: '统一 v0.5 协议架构已在生产仓库持续演进。点击左侧任一机制查看协议实现与明确边界。',
        mechLabel: '核心实现机制',
        boundLabel: '显式工程边界',
        roleTitle: '清晰职责边界',
        roleSub: 'Forge 不替代你的编程 Agent，也不强制使用任何专有模型 API。',
        roles: [
          ['意图理解、设计、实现与专业评价', 'Harness 与合格智能资源（Codex / Claude Code / OpenCode / Pi / 自定义 CLI）'],
          ['目标状态机、租约协调、持续自主推进与确定性门禁', 'Forge（零依赖 Python 3.11+ 标准库协议引擎）'],
          ['构建、观察、测试与制品托管', '现有 CI/CD、GitHub / Gitea / 共享 Bare Git 与基础设施'],
          ['业务意图、验收标准与高风险授权', '人类工程师与决策者'],
        ],
        honestTitle: '诚实边界声明',
        honestBody: '实际自动化程度取决于宿主 Harness、运行环境与授权范围。在缺乏经过验证的外部触发器（Webhook / Cron / CI Schedule）的平台上，Forge 不承诺无人值守执行。',
        researchLink: '阅读研究与历史谱系',
        copyText: '复制',
        copiedText: '已复制',
        copyFailedText: '复制失败',
      }
    : {
        kicker: 'FORGE · MIT OPEN SOURCE · CROSS-PLATFORM',
        h1: 'Forge',
        h1Sub: 'Goal-driven autonomous software engineering protocol & delivery runtime',
        lead: 'An independent, zero-dependency protocol and deterministic toolkit. Reuses your existing coding harnesses (Codex, Claude Code, OpenCode, Pi, or local runners) to drive continuous multi-session development, isolated review, and verifiable repository delivery.',
        ctaGithub: 'Source on GitHub',
        ctaReleases: 'Latest Release',
        ctaGuide: 'Adoption Guide',
        stepInstall: '01 INSTALL',
        stepVerify: '02 VERIFY',
        capTitle: 'Core Mechanisms & Boundaries',
        capSub: 'The unified v0.5 protocol architecture is actively shipped and verified. Select a mechanism to inspect both how it works and where its boundary stops.',
        mechLabel: 'Mechanism',
        boundLabel: 'Explicit boundary',
        roleTitle: 'Clear separation of responsibilities',
        roleSub: 'Forge does not replace your coding agent or require a proprietary model API.',
        roles: [
          ['Intent understanding, design, implementation & critique', 'Existing harnesses (Codex, Claude Code, OpenCode, Pi, or custom CLI)'],
          ['Goal state machine, leases, continuous delivery & deterministic gates', 'Forge (zero-dependency Python 3.11+ stdlib runtime)'],
          ['Building, testing, observing & hosting artifacts', 'Your existing CI, GitHub, Gitea, or shared bare Git infrastructure'],
          ['Business intent, acceptance criteria & authorization', 'Humans'],
        ],
        honestTitle: 'Explicit limits',
        honestBody: 'Actual capabilities depend on the harness, environment, and authorization. Forge does not promise unattended execution on platforms that lack a verified trigger.',
        researchLink: 'Read research & evidence lineage',
        copyText: 'Copy',
        copiedText: 'Copied',
        copyFailedText: 'Copy failed',
      },
)
</script>

<template>
  <main class="ag-page" data-page="forge">
    <!-- HERO -->
    <section class="ag-hero">
      <div class="ag-wrap ag-hero-grid">
        <div class="ag-hero-copy">
          <p class="ag-kicker"><span class="ag-kicker-dot" aria-hidden="true"></span>{{ copy.kicker }}</p>
          <h1>{{ zh ? '在 Git 里推进可核验的自主研发。' : 'Goal-driven engineering, right inside Git.' }}</h1>
          <p class="ag-hero-sub">{{ copy.h1Sub }}</p>
          <p class="ag-lead ag-lead-tight">{{ copy.lead }}</p>
          <div class="ag-actions">
            <a class="ag-btn primary" href="https://github.com/agateon/forge" target="_blank" rel="noopener">{{ copy.ctaGithub }} <span class="ag-arrow" aria-hidden="true">↗</span></a>
            <a class="ag-btn secondary" href="https://github.com/agateon/forge/releases/latest" target="_blank" rel="noopener">{{ copy.ctaReleases }} <span class="ag-arrow" aria-hidden="true">↗</span></a>
            <a class="ag-btn secondary" href="https://github.com/agateon/forge/blob/main/docs/ADOPTION-GUIDE.md" target="_blank" rel="noopener">{{ copy.ctaGuide }}</a>
          </div>
        </div>

        <!-- Interactive Install Switcher -->
        <div class="ag-console">
          <div class="ag-console-bar">
            <div class="ag-console-dots" aria-hidden="true"><span></span><span></span><span></span></div>
            <span class="ag-console-title">agateon/forge · MIT · releases/latest</span>
          </div>
          <div class="ag-console-tabs" role="tablist">
            <button
              v-for="(mode, idx) in installModes"
              :key="mode.tab"
              type="button"
              role="tab"
              :aria-selected="activeInstall === idx"
              class="ag-console-tab"
              :class="{ active: activeInstall === idx }"
              @click="activeInstall = idx"
            >
              {{ mode.tab }}
            </button>
          </div>
          <Transition name="ag-panel" mode="out-in">
            <div :key="activeInstall" class="ag-console-body">
              <p class="ag-console-scenario">{{ installModes[activeInstall].desc }}</p>
              <div class="ag-cmd-stack">
                <span class="ag-cmd-step-label">{{ copy.stepInstall }}</span>
                <div class="ag-cmd-box">
                  <code>$ {{ installModes[activeInstall].cmd }}</code>
                  <button
                    type="button"
                    class="ag-copy-btn"
                    :class="{ 'is-failed': copyState.idx === activeInstall && copyState.status === 'failed', 'is-copied': copyState.idx === activeInstall && copyState.status === 'copied' }"
                    :data-copy-state="copyState.idx === activeInstall ? copyState.status : 'idle'"
                    aria-live="polite"
                    @click="copyInstall(activeInstall, installModes[activeInstall].cmd)"
                  >
                    {{ getCopyLabel(activeInstall) }}
                  </button>
                </div>
                <span class="ag-cmd-step-label">{{ copy.stepVerify }}</span>
                <div class="ag-cmd-box ag-cmd-box-follow">
                  <code>$ {{ installModes[activeInstall].follow }}</code>
                </div>
              </div>
              <p class="ag-console-prereq">{{ installModes[activeInstall].prereq }}</p>
            </div>
          </Transition>
        </div>
      </div>
    </section>

    <!-- VERIFICATION PIPELINE VISUAL (Faithful to Mockup 04) -->
    <section class="ag-section ag-forge-pipeline-sec" data-reveal>
      <div class="ag-wrap">
        <div class="ag-forge-pipe-card">
          <div class="ag-forge-pipe-head">
            <div class="ag-wb-dots" aria-hidden="true"><span></span><span></span><span></span></div>
            <span class="ag-forge-pipe-title">AGATEON FORGE // VERIFICATION PIPELINE</span>
            <span class="ag-forge-pipe-state">ACTIVE · OFFLINE VERIFIED</span>
          </div>
          <div class="ag-forge-pipe-steps">
            <div class="ag-forge-step">
              <div class="ag-forge-step-left">
                <span class="ag-forge-step-num">01</span>
                <div>
                  <strong>Branch Lease (CAS)</strong>
                  <span>hash: sha256:7b2f... · lease: leasehold</span>
                </div>
              </div>
              <span class="ag-forge-step-badge">✓ VERIFIED</span>
            </div>
            <div class="ag-forge-step-arrow" aria-hidden="true">↓</div>
            <div class="ag-forge-step">
              <div class="ag-forge-step-left">
                <span class="ag-forge-step-num">02</span>
                <div>
                  <strong>Independent Gate</strong>
                  <span>Deterministic gate evaluation · separate reviewer session</span>
                </div>
              </div>
              <span class="ag-forge-step-badge">✓ PASSED</span>
            </div>
            <div class="ag-forge-step-arrow" aria-hidden="true">↓</div>
            <div class="ag-forge-step">
              <div class="ag-forge-step-left">
                <span class="ag-forge-step-num">03</span>
                <div>
                  <strong>Signed Receipt</strong>
                  <span>Candidate-bound verify receipt · tree digest sealed</span>
                </div>
              </div>
              <span class="ag-forge-step-badge">✓ SIGNED</span>
            </div>
            <div class="ag-forge-step-arrow" aria-hidden="true">↓</div>
            <div class="ag-forge-step">
              <div class="ag-forge-step-left">
                <span class="ag-forge-step-num">04</span>
                <div>
                  <strong>Mainline Advance</strong>
                  <span>Atomic CAS merge into main · neutral branch invariant</span>
                </div>
              </div>
              <span class="ag-forge-step-badge">✓ COMMITTED</span>
            </div>
          </div>
          <div class="ag-forge-pipe-foot">
            <span><span class="ag-dot-green"></span>0 daemons · <span class="ag-dot-green"></span>100% offline verifiable</span>
            <span class="ag-forge-pipe-meta">LATENCY: 0ms | AIR-GAPPED: YES | INTEGRITY: 100%</span>
          </div>
        </div>
      </div>
    </section>

    <!-- INTERACTIVE CAPABILITIES EXPLORER -->
    <section class="ag-section" data-reveal>
      <div class="ag-wrap">
        <div class="ag-section-head">
          <div>
            <h2>{{ copy.capTitle }}</h2>
            <p class="ag-sub">{{ copy.capSub }}</p>
          </div>
        </div>

        <div class="ag-explorer">
          <div class="ag-explorer-nav" role="tablist">
            <button
              v-for="(cap, idx) in capabilities"
              :key="cap.title"
              type="button"
              role="tab"
              :aria-selected="activeCap === idx"
              class="ag-explorer-btn"
              :class="{ active: activeCap === idx }"
              @click="activeCap = idx"
            >
              <span class="ag-explorer-idx">{{ cap.index }}</span>
              <strong>{{ cap.title }}</strong>
              <span>{{ cap.short }}</span>
            </button>
          </div>

          <Transition name="ag-panel" mode="out-in">
            <div :key="activeCap" class="ag-explorer-panel" aria-live="polite">
              <span class="ag-panel-kicker">{{ capabilities[activeCap].index }} · {{ capabilities[activeCap].short }}</span>
              <h3>{{ capabilities[activeCap].title }}</h3>
              <p>{{ capabilities[activeCap].body }}</p>
              <div class="ag-spec-pair">
                <div class="ag-spec-card">
                  <h4>{{ copy.mechLabel }}</h4>
                  <p>{{ capabilities[activeCap].mechanism }}</p>
                </div>
                <div class="ag-spec-card is-boundary">
                  <h4>{{ copy.boundLabel }}</h4>
                  <p>{{ capabilities[activeCap].boundary }}</p>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </section>

    <!-- RESPONSIBILITY MATRIX -->
    <section class="ag-section ag-section-alt" data-reveal>
      <div class="ag-wrap">
        <div class="ag-section-head">
          <div>
            <h2>{{ copy.roleTitle }}</h2>
            <p class="ag-sub">{{ copy.roleSub }}</p>
          </div>
          <a class="ag-link" :href="prefix + '/research'">{{ copy.researchLink }} →</a>
        </div>

        <div class="ag-table-wrap">
          <table class="ag-table">
            <thead>
              <tr>
                <th>{{ zh ? '工程职责' : 'Engineering Responsibility' }}</th>
                <th>{{ zh ? '承担者' : 'Role' }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in copy.roles" :key="row[0]">
                <td><strong>{{ row[0] }}</strong></td>
                <td>{{ row[1] }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p class="ag-honest-note">
          <strong>{{ copy.honestTitle }}：</strong>{{ copy.honestBody }}
        </p>
      </div>
    </section>
  </main>
</template>
