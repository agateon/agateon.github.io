<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'

const { localeIndex } = useData()
const zh = computed(() => localeIndex.value === 'zh')
const prefix = computed(() => (zh.value ? '/zh' : ''))

const activeInstall = ref(0)
const activeCap = ref(0)
const copiedIdx = ref<number | null>(null)

const installModes = computed(() =>
  zh.value
    ? [
        {
          tab: 'forge guard（30 秒零侵入）',
          desc: '不切分支、不改动仓库目录结构，直接为现有 Claude Code / OpenCode / Codex / Pi 会话加上防自审与候选绑定回执门禁。',
          cmd: 'pipx run agateon-forge guard init',
          follow: 'pipx run agateon-forge guard verify && pipx run agateon-forge guard check',
        },
        {
          tab: '完整仓库协议（v0.5.15）',
          desc: '为仓库接入完整 .agents/ 统一状态机、租约协调、多目标并发 DAG 与分权 CI 工作流。',
          cmd: 'pipx install agateon-forge==0.5.15',
          follow: 'forge init && forge status',
        },
        {
          tab: '气隙离线安装（双锚定 SHA256）',
          desc: '适用于无公网内网环境，安装器校验提交哈希与清单 SHA256，失败自动原子回滚。',
          cmd: 'sh install.sh --offline --expected-sha 629114c95290870ee69d280f8746456771773669',
          follow: 'python3 .agents/scripts/proto.py probe-capabilities --json',
        },
      ]
    : [
        {
          tab: 'forge guard (30s Zero-Config)',
          desc: 'Add candidate-bound receipts and independent review gates to Claude Code, OpenCode, Codex, or Pi without switching branches or adding a .agents/ tree.',
          cmd: 'pipx run agateon-forge guard init',
          follow: 'pipx run agateon-forge guard verify && pipx run agateon-forge guard check',
        },
        {
          tab: 'Full Repo Protocol (v0.5.15)',
          desc: 'Adopt durable Git-backed goals, lease coordination, bounded concurrent work, and split-privilege CI across your repository.',
          cmd: 'pipx install agateon-forge==0.5.15',
          follow: 'forge init && forge status',
        },
        {
          tab: 'Air-Gapped Offline (Dual SHA256)',
          desc: 'Verifies both expected commit SHA and out-of-band manifest SHA256 with staged atomic rollback for offline environments.',
          cmd: 'sh install.sh --offline --expected-sha 629114c95290870ee69d280f8746456771773669',
          follow: 'python3 .agents/scripts/proto.py probe-capabilities --json',
        },
      ],
)

const capabilities = computed(() =>
  zh.value
    ? [
        {
          title: '统一 Git 状态拓扑',
          short: '.agents/coordination.json + 多目标隔离盒',
          body: 'v0.5.0+ 将所有自治状态收拢在 .agents/ 下（零侵入业务源码）：全局协调器保存单调 fencing_token 与已提交事务表，每个 Goal 拥有独立 GOAL.md、TASKS.yaml、ACCEPTANCE.json 与只追加 PROGRESS.jsonl 账本。',
          mechanism: '远端 Git Ref CAS 租约（默认 45 分钟）防止并发覆盖，异常退出或进程超时（UNKNOWN_TIMEOUT）安全释放租约且不误计逻辑失败。',
          boundary: '禁止直接向默认分支 push、禁止 --force 与 git branch -D；支持 dev/auto-dev 等多集成分支配置。',
        },
        {
          title: '硬会话隔离与防自审',
          short: 'v0.5.12 堵死同源伪装评审漏洞',
          body: '所有代码、测试、脚本与受保护文档改动不可跳过评审直接 DONE。v0.5.12 通过 canonical_base_owner() 与会话 ID 校验，在加锁前即拒绝匿名评审者、伪造后缀别名与同会话自审。',
          mechanism: '结合 P0–P3 严重度与布尔型 required_obligations_passed：只要必选义务未通过，即便无 P0/P1 问题也强制 REJECT。',
          boundary: '100% 落在 doc_only_globs 且不属于 protected_docs 的纯文档改动可单轮完成，避免过度仪式。',
        },
        {
          title: '告警门禁与高影响面不变式',
          short: 'v0.5.15 确定性信号引擎',
          body: 'v0.5.15 新增 verify_signals.py 确定性引擎：自动剥离 ANSI 转义序列捕获验证告警，支持配置 fail_on_warning_patterns 遇告警即失败，并在触及 14 类高影响面 glob 或 T998/T999 收敛节点时自动触发 invariant_cmds。',
          mechanism: '候选绑定回执（verify-<ID>.json）记录 receipt_sha256、product_tree_digest 与 head_sha，默认禁止未经声明的缓存复用。',
          boundary: '本地 run-verify 回执防止参数遗漏与口头误报，但不能替代可信 CI 在不可信开发机上提供密码学执行证明。',
        },
        {
          title: '有界并发与产物 DAG',
          short: 'v0.5.1–v0.5.4 多目标协同与防搭便车',
          body: '当 max_concurrency > 1 时，通过工作单元级租约、互斥资源隔离与产物 DAG（含环检测 DAG_CYCLE_DETECTED）协调并发任务；遇到语义冲突自动降级串行。',
          mechanism: 'check-release-gate 自动拦截携带未验收目标提交的分支（UNACCEPTED_GOAL_PIGGYBACK），要求在干净候选分支重新验证。',
          boundary: '支持多目标伞状验收（umbrella acceptance）与跨目标调度，但所有集成均受严格祖先与树摘要校验约束。',
        },
        {
          title: '分权 CI 与三托管中立',
          short: 'GitHub · Gitea · 共享 Bare Git',
          body: 'GitHub 路径采用双阶段权限隔离：低权限 connector-seal（contents:read）负责运行验证与封存回执；高权限 trusted-tx-writeback（contents:write）仅在默认分支执行 CAS 写回，绝不运行候选 PR 中的任何代码。',
          mechanism: '无需云端专有依赖：同等支持自托管 Gitea（含异步合并重试与幂等回写）与共享 Bare Git（receive-hook + 40 位不可变 SHA 原子更新）。',
          boundary: '诚实区分 4 级触发模型（事件驱动 / 定时任务 / 代理定时 / 交互按需）；缺乏验证触发器时绝不承诺无人值守。',
        },
      ]
    : [
        {
          title: 'Unified Git State Topology',
          short: '.agents/coordination.json + isolated Goal boxes',
          body: 'Since v0.5.0, all autonomous state lives under .agents/ with zero intrusion into application code: a single coordinator holds monotonic fencing tokens and committed tx IDs, while each goal maintains GOAL.md, TASKS.yaml, ACCEPTANCE.json, and an append-only PROGRESS.jsonl ledger.',
          mechanism: 'Remote Git Ref CAS leases (45 min default) prevent clobbers; hangs (UNKNOWN_TIMEOUT) cleanly release leases without inflating logic fail counts.',
          boundary: 'Direct pushes to default_branch, --force, and git branch -D are blocked. Supports custom integration branches via config or git local config.',
        },
        {
          title: 'Hard Session Isolation & Anti-Self-Review',
          short: 'v0.5.12 closes synthetic owner & same-session bypasses',
          body: 'Code, test, script, CI, and protected doc edits cannot jump directly to DONE. v0.5.12 enforces canonical_base_owner() and session-ID checks pre-lock to reject anonymous reviewers, synthetic suffixes, and same-session self-approval.',
          mechanism: 'Combines P0–P3 findings with strict boolean required_obligations_passed: any failed obligation forces REJECT even with zero P0/P1 defects.',
          boundary: 'Pure doc edits matching 100% doc_only_globs outside protected_docs may complete in one round without ceremony.',
        },
        {
          title: 'Warning Gates & Blast-Radius Invariants',
          short: 'v0.5.15 deterministic verification signals',
          body: 'v0.5.15 introduces verify_signals.py: strips CSI ANSI escapes to capture warnings, fails closed on fail_on_warning_patterns, and auto-runs invariant_cmds whenever edits hit 14 monorepo-safe high-blast-radius globs or T998/T999 convergence gates.',
          mechanism: 'Candidate-bound receipts (verify-<ID>.json) bind receipt_sha256, product_tree_digest, and head_sha; receipt reuse is fail-closed by default.',
          boundary: 'Local run-verify receipts prevent omission and misreporting, not cryptographic execution proof on untrusted local machines — trusted CI remains required.',
        },
        {
          title: 'Bounded Concurrency & Artifact DAG',
          short: 'v0.5.1–v0.5.4 multi-goal & anti-piggyback gates',
          body: 'Supports max_concurrency > 1 via per-unit leases, mutex resource guards, and an artifact-driven DAG with cycle detection (DAG_CYCLE_DETECTED). Semantic conflicts automatically degrade to serial execution.',
          mechanism: 'check-release-gate rejects branches carrying unaccepted goal commits (UNACCEPTED_GOAL_PIGGYBACK) and enforces clean candidate re-verification.',
          boundary: 'Multi-goal umbrella acceptance and release completion verify actual delivery ancestry on the authoritative default branch.',
        },
        {
          title: 'Split-Privilege CI & Hosting Neutrality',
          short: 'GitHub · Gitea · Shared Bare Git',
          body: 'On GitHub, read-only connector-seal (contents:read) verifies and seals payloads while trusted-tx-writeback (contents:write) applies CAS updates strictly on the pinned default branch — candidate code never touches write tokens.',
          mechanism: 'Zero third-party Python dependencies (Python 3.11+ stdlib only). First-class support for self-hosted Gitea and shared bare Git receive hooks.',
          boundary: 'Explicit 4-tier trigger model (event-driven, cron/CI schedule, agent timer, interactive). Never promises unattended execution without a verified trigger.',
        },
      ],
)

async function copyInstall(idx: number, text: string) {
  try {
    await navigator.clipboard.writeText(text)
  } catch {
    // Fallback
  }
  copiedIdx.value = idx
  setTimeout(() => {
    if (copiedIdx.value === idx) copiedIdx.value = null
  }, 1800)
}

const copy = computed(() =>
  zh.value
    ? {
        kicker: 'FORGE · v0.5.15 已发布 · MIT 开源',
        h1: 'Forge',
        h1Sub: '目标驱动的自主软件工程协议',
        lead: '零第三方依赖、托管中立的确定性工具包。复用你已有的 AI 编程 Harness（Codex / Claude Code / OpenCode / 本地模型），围绕可验证目标、硬会话防自审与确定性门禁组织仓库交付。',
        ctaGithub: 'GitHub 源码',
        ctaReleases: '发行版本 (v0.5.15)',
        ctaGuide: '接入指南',
        capTitle: 'v0.5.15 核心机制浏览',
        capSub: '统一 v0.5 架构已全面落地发布。点击左侧任一机制查看协议实现与明确边界。',
        mechLabel: '核心实现机制',
        boundLabel: '显式工程边界',
        roleTitle: '清晰职责边界',
        roleSub: 'Forge 不替代你的编程 Agent，也不强制使用任何专有模型 API。',
        roles: [
          ['意图理解、设计、实现与专业评价', 'Harness 与合格智能资源（Codex / Claude Code / OpenCode / 自定义 CLI）'],
          ['状态恢复、租约协调、防自审与确定性门禁', 'Forge（零依赖 Python 3.11+ 标准库协议引擎）'],
          ['构建、观察、测试与制品托管', '现有 CI/CD、GitHub / Gitea / 共享 Bare Git 与基础设施'],
          ['业务意图、验收标准与高风险授权', '人类工程师与决策者'],
        ],
        honestTitle: '诚实边界声明',
        honestBody: '实际自动化程度取决于宿主 Harness、运行环境与授权范围。在缺乏经过验证的外部触发器（Webhook / Cron / CI Schedule）的平台上，Forge 不承诺无人值守执行。',
        researchLink: '阅读研究与历史谱系',
        copyText: '复制',
        copiedText: '已复制',
      }
    : {
        kicker: 'FORGE · v0.5.15 RELEASED · MIT OPEN SOURCE',
        h1: 'Forge',
        h1Sub: 'Goal-driven autonomous engineering for software repositories',
        lead: 'An independent, zero-dependency protocol and deterministic toolkit. Works with your existing coding harnesses (Codex, Claude Code, OpenCode, or local runners) to enforce resumable state, isolated review, and verifiable gates.',
        ctaGithub: 'Source on GitHub',
        ctaReleases: 'Releases (v0.5.15)',
        ctaGuide: 'Adoption Guide',
        capTitle: 'Inside v0.5.15',
        capSub: 'The unified v0.5 architecture is shipped and active. Select a mechanism to inspect both how it works and where its boundary stops.',
        mechLabel: 'Mechanism',
        boundLabel: 'Explicit boundary',
        roleTitle: 'Clear separation of responsibilities',
        roleSub: 'Forge does not replace your coding agent or require a proprietary model API.',
        roles: [
          ['Intent understanding, design, implementation & critique', 'Existing harnesses (Codex, Claude Code, OpenCode, or custom CLI)'],
          ['State recovery, leases, anti-self-review & deterministic gates', 'Forge (zero-dependency Python 3.11+ stdlib runtime)'],
          ['Building, testing, observing & hosting artifacts', 'Your existing CI, GitHub, Gitea, or shared bare Git infrastructure'],
          ['Business intent, acceptance criteria & authorization', 'Humans'],
        ],
        honestTitle: 'Explicit limits',
        honestBody: 'Actual capabilities depend on the harness, environment, and authorization. Forge does not promise unattended execution on platforms that lack a verified trigger.',
        researchLink: 'Read research & evidence lineage',
        copyText: 'Copy',
        copiedText: 'Copied',
      },
)
</script>

<template>
  <main class="ag-page">
    <!-- HERO -->
    <section class="ag-hero">
      <div class="ag-wrap ag-hero-grid">
        <div>
          <p class="ag-kicker"><span class="ag-kicker-dot" aria-hidden="true"></span>{{ copy.kicker }}</p>
          <h1>{{ copy.h1 }}</h1>
          <p class="ag-lead" style="margin-top: 14px; font-weight: 600; color: var(--ag-ink);">{{ copy.h1Sub }}</p>
          <p class="ag-lead" style="margin-top: 10px;">{{ copy.lead }}</p>
          <div class="ag-actions">
            <a class="ag-btn primary" href="https://github.com/agateon/forge" target="_blank" rel="noopener">{{ copy.ctaGithub }} ↗</a>
            <a class="ag-btn secondary" href="https://github.com/agateon/forge/releases" target="_blank" rel="noopener">{{ copy.ctaReleases }}</a>
            <a class="ag-btn secondary" href="https://github.com/agateon/forge/blob/main/docs/ADOPTION-GUIDE.md" target="_blank" rel="noopener">{{ copy.ctaGuide }}</a>
          </div>
        </div>

        <!-- Interactive Install Switcher -->
        <div class="ag-console">
          <div class="ag-console-bar">
            <div class="ag-console-dots" aria-hidden="true"><span></span><span></span><span></span></div>
            <span class="ag-console-title">agateon/forge · v0.5.15</span>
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
          <div class="ag-console-body">
            <p class="ag-console-scenario">{{ installModes[activeInstall].desc }}</p>
            <div class="ag-cmd-box" style="margin-bottom: 12px;">
              <code>$ {{ installModes[activeInstall].cmd }}</code>
              <button type="button" class="ag-copy-btn" @click="copyInstall(activeInstall, installModes[activeInstall].cmd)">
                {{ copiedIdx === activeInstall ? copy.copiedText : copy.copyText }}
              </button>
            </div>
            <div class="ag-cmd-box" style="margin-bottom: 0; opacity: 0.9;">
              <code>$ {{ installModes[activeInstall].follow }}</code>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- INTERACTIVE CAPABILITIES EXPLORER -->
    <section class="ag-section">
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
              <strong>{{ cap.title }}</strong>
              <span>{{ cap.short }}</span>
            </button>
          </div>

          <div class="ag-explorer-panel" aria-live="polite">
            <h3>{{ capabilities[activeCap].title }}</h3>
            <p>{{ capabilities[activeCap].body }}</p>
            <div class="ag-spec-pair">
              <div>
                <h4>{{ copy.mechLabel }}</h4>
                <p>{{ capabilities[activeCap].mechanism }}</p>
              </div>
              <div>
                <h4>{{ copy.boundLabel }}</h4>
                <p>{{ capabilities[activeCap].boundary }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- RESPONSIBILITY MATRIX -->
    <section class="ag-section ag-section-alt">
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

        <p style="margin-top: 24px; font-size: 14.5px; color: var(--ag-muted); max-width: 72ch;">
          <strong>{{ copy.honestTitle }}：</strong>{{ copy.honestBody }}
        </p>
      </div>
    </section>
  </main>
</template>
