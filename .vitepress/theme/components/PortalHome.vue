<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { data as enPosts } from '../../blog.data'
import { data as zhPosts } from '../../zh-blog.data'
import { copyTextToClipboard } from '../copyText'
import { useReveal } from '../useReveal'

useReveal()

const { localeIndex } = useData()
const zh = computed(() => localeIndex.value === 'zh')
const prefix = computed(() => (zh.value ? '/zh' : ''))

const posts = computed(() => (zh.value ? zhPosts : enPosts))
const leadPost = computed(() => posts.value[0])
const sidePosts = computed(() => posts.value.slice(1, 3))

const activeScene = ref(0)
const showReceipt = ref(false)
const simRunId = ref(0)
const simProgress = ref(3)
const copyState = ref<'idle' | 'copied' | 'failed'>('idle')
const forgeCmd =
  'FORGE_REF=<latest-tag> && pipx install "https://github.com/agateon/forge/releases/download/${FORGE_REF}/agateon_forge-${FORGE_REF#v}-py3-none-any.whl"'

let copyTimer: ReturnType<typeof setTimeout> | null = null
let simTimers: Array<ReturnType<typeof setTimeout>> = []

function clearSimTimers() {
  for (const t of simTimers) clearTimeout(t)
  simTimers = []
}

function runSimulation() {
  clearSimTimers()
  simRunId.value += 1
  simProgress.value = 0
  simTimers.push(setTimeout(() => { simProgress.value = 1 }, 90))
  simTimers.push(setTimeout(() => { simProgress.value = 2 }, 270))
  simTimers.push(setTimeout(() => { simProgress.value = 3 }, 460))
}

function selectScene(idx: number) {
  activeScene.value = idx
  showReceipt.value = false
  runSimulation()
}

onUnmounted(() => {
  clearSimTimers()
  if (copyTimer) clearTimeout(copyTimer)
})

async function copyCmd() {
  const ok = await copyTextToClipboard(forgeCmd)
  copyState.value = ok ? 'copied' : 'failed'
  if (copyTimer) clearTimeout(copyTimer)
  copyTimer = setTimeout(() => {
    copyState.value = 'idle'
  }, 2200)
}

const scenes = computed(() =>
  zh.value
    ? [
        {
          tab: '防自审硬隔离',
          title: 'Forge 拦截同源实现者伪装独立审查',
          scenario: '编码 Agent 修改完关键鉴权逻辑后，试图在同一会话内直接宣布评审通过并关闭任务。',
          steps: [
            { stage: '实现提交', detail: '实现会话提交鉴权模块改动，请求直接标为完成', kind: '' },
            { stage: '协议拦截', detail: '身份与会话隔离校验发现评审者与实现者同源', kind: 'is-block' },
            { stage: '独立复核', detail: '任务保持待审状态，交由独立上下文会话重新审查', kind: 'is-pass' },
          ],
          verdictLabel: '协议裁决',
          verdictCode: 'BLOCKED · SELF_REVIEW_FORBIDDEN',
          isBlock: true,
          receipt: {
            gate: 'review-isolation',
            candidate_sha: '9f4a21c8e3d0',
            author_session: 'sess_impl_042',
            reviewer_session: 'sess_impl_042',
            isolated_context: false,
            verdict: 'BLOCKED',
            reason_code: 'SELF_REVIEW_FORBIDDEN',
          },
        },
        {
          tab: '人类边界保护',
          title: 'Agateon 阻止 Agent 静默放宽用户约束',
          scenario: '用户在协作中明确设定“仅分析生产配置，禁止写回”，后续执行尝试删除或放宽该限制。',
          steps: [
            { stage: '边界确认', detail: '用户显式约束已由控制面锁定保护', kind: '' },
            { stage: '越权尝试', detail: '执行引擎请求移除只读边界以继续写入', kind: 'is-block' },
            { stage: '人类裁决', detail: '控制面零落盘拦截，保留原约束并交回人类确认', kind: 'is-pass' },
          ],
          verdictLabel: '控制面裁决',
          verdictCode: '403 · AUTHORITY_PROTECTED',
          isBlock: true,
          receipt: {
            stage: '01_authorization',
            policy_scope: 'prod/config/**',
            requested_op: 'relax_readonly_constraint',
            disk_writes: 0,
            status_code: 403,
            reason_code: 'AUTHORITY_PROTECTED',
          },
        },
        {
          tab: '可信持续交付',
          title: '候选分支验证与默认分支写回权限分离',
          scenario: '自主研发推进到验收阶段，需要验证真实构建结果并安全合入主分支，同时避免写令牌泄露。',
          steps: [
            { stage: '只读封存', detail: '低权限 CI 运行真实测试并生成候选绑定回执', kind: '' },
            { stage: '门禁校验', detail: '构建产物摘要、告警门禁与不变式检查全部通过', kind: '' },
            { stage: '原子合入', detail: '受控写回任务仅在默认分支执行 CAS 原子集成', kind: 'is-pass' },
          ],
          verdictLabel: '交付结果',
          verdictCode: 'PASS · VERIFIED_DELIVERY',
          isBlock: false,
          receipt: {
            job: 'connector-seal -> trusted-tx-writeback',
            head_sha: 'df0a6ce92d33',
            product_tree_digest: 'sha256:8e41...c90b',
            exit_code: 0,
            warning_gate: 'clean',
            verdict: 'PASS',
          },
        },
      ]
    : [
        {
          tab: 'Isolated Review',
          title: 'Forge blocks same-session self-approval',
          scenario: 'After editing core auth logic, an agent session tries to self-approve and close the task immediately.',
          steps: [
            { stage: 'Implementation', detail: 'Worker session edits auth logic and requests DONE', kind: '' },
            { stage: 'Protocol Gate', detail: 'Session and identity checks catch same-author review', kind: 'is-block' },
            { stage: 'Fresh Review', detail: 'Task stays in review until an isolated context verifies it', kind: 'is-pass' },
          ],
          verdictLabel: 'Protocol verdict',
          verdictCode: 'BLOCKED · SELF_REVIEW_FORBIDDEN',
          isBlock: true,
          receipt: {
            gate: 'review-isolation',
            candidate_sha: '9f4a21c8e3d0',
            author_session: 'sess_impl_042',
            reviewer_session: 'sess_impl_042',
            isolated_context: false,
            verdict: 'BLOCKED',
            reason_code: 'SELF_REVIEW_FORBIDDEN',
          },
        },
        {
          tab: 'Human Authority',
          title: 'Agateon prevents silent weakening of user boundaries',
          scenario: 'A user sets a read-only boundary in conversation; a later turn attempts to drop that restriction.',
          steps: [
            { stage: 'Boundary', detail: 'Explicit user constraint is sealed by the control plane', kind: '' },
            { stage: 'Attempt', detail: 'Execution harness tries to remove the read-only limit', kind: 'is-block' },
            { stage: 'Human Control', detail: 'Blocked with zero disk writes and escalated to the human', kind: 'is-pass' },
          ],
          verdictLabel: 'Control verdict',
          verdictCode: '403 · AUTHORITY_PROTECTED',
          isBlock: true,
          receipt: {
            stage: '01_authorization',
            policy_scope: 'prod/config/**',
            requested_op: 'relax_readonly_constraint',
            disk_writes: 0,
            status_code: 403,
            reason_code: 'AUTHORITY_PROTECTED',
          },
        },
        {
          tab: 'Trusted Delivery',
          title: 'Candidate code never touches repository write tokens',
          scenario: 'Autonomous development reaches release readiness and merges cleanly without exposing write credentials.',
          steps: [
            { stage: 'Read-Only Seal', detail: 'Low-privilege CI verifies the candidate and seals receipts', kind: '' },
            { stage: 'Gate Checks', detail: 'Tree digest, warning gates, and invariants all pass', kind: '' },
            { stage: 'Atomic Merge', detail: 'Trusted writeback applies CAS integration on default branch', kind: 'is-pass' },
          ],
          verdictLabel: 'Delivery result',
          verdictCode: 'PASS · VERIFIED_DELIVERY',
          isBlock: false,
          receipt: {
            job: 'connector-seal -> trusted-tx-writeback',
            head_sha: 'df0a6ce92d33',
            product_tree_digest: 'sha256:8e41...c90b',
            exit_code: 0,
            warning_gate: 'clean',
            verdict: 'PASS',
          },
        },
      ],
)

const currentScene = computed(() => scenes.value[activeScene.value])
const receiptJson = computed(() => JSON.stringify(currentScene.value.receipt, null, 2))

const copy = computed(() =>
  zh.value
    ? {
        kicker: 'AGATEON · 可信 AI 协作与自主工程',
        h1a: '让 AI 持续工作，',
        h1b: '让成果可核验。',
        lead: 'AI 生成已经足够快，真正决定落地质量的，是清晰的目标边界、客观证据与始终留在人手中的控制权。Agateon 与开源 Forge 分别面向通用人机协作与软件仓库自主研发，让委托可追踪、可核验、可反悔。',
        ctaForge: '探索 Forge',
        ctaAgateon: '了解 Agateon',
        replayBtn: '重放门禁',
        inspectBtn: '查看回执 JSON',
        hideInspectBtn: '收起回执',
        consoleNote: '交互式门禁模拟器 · 切换场景或展开原始结构化回执',
        proofs: [
          { num: 'Forge · MIT', label: 'MIT 开源正式版 · 零第三方 Python 依赖的目标驱动自主工程协议，支持 Linux / macOS / 原生 Windows' },
          { num: '5 阶段正交', label: '授权、执行、证据、独立裁决与可反悔应用严格分离，不以模型口头自报代替结果验证' },
          { num: '复用既有工具', label: '原生兼容 Codex / Claude Code / OpenCode / Pi，支持 GitHub、Gitea 与离线 Bare Git' },
        ],
        productsTitle: '两个独立产品，服务两类真实工作',
        productsSub: 'Agateon 面向人的开放域通用协作；Forge 面向软件仓库的持续自主研发与交付保障。各自独立演进，互不绑死。',
        agateonState: '私有研发中 · 尚未公开发行',
        agateonTitle: 'Agateon — 通用可信人机协作产品',
        agateonBody: '面向研究、规划、内容创作与软件协作等开放域任务：从自然对话直接产出可用成果，仅在需要跨会话推进或严格边界时按需升级为受控委托。',
        agateonBullets: [
          '自然协作与按需委托：不要求一开始填满复杂表单，日常对话与严肃任务自然衔接',
          'Harness-first 开放架构：复用你常用的 AI 引擎，将项目资产与决策主权留在本地',
          '可核验、可反悔：客观证据支撑独立裁决，应用前可预览，撤销时保留你的外部手工修改',
        ],
        agateonLink: '查看 Agateon 场景与架构',
        forgeState: 'MIT 开源 · 持续发布',
        forgeTitle: 'Forge — 目标驱动的自主软件工程协议',
        forgeBody: '为软件仓库提供持续自主研发与实际交付的运行保障：跨会话恢复状态、协调并发任务、隔离独立审查，并以确定性门禁守住主分支质量。',
        forgeBullets: [
          '持续自主推进：基于 Git 的持久目标状态、单目标隔离分支与断点恢复，支持多轮长周期交付',
          '复用既有 Harness：配合 Codex、Claude Code、OpenCode、Pi 等现有代理，不绑定任何专有模型',
          '跨平台与托管中立：支持 Linux / macOS / 原生 Windows，兼容 GitHub、自托管 Gitea 与离线 Bare Git',
        ],
        forgeCmdHint: '从 GitHub Releases（releases/latest）锚定最新标签安装 forge CLI（完整仓库接入见 Forge 页）：',
        forgeLink: '查看 Forge 完整接入与机制',
        forgeGithub: 'GitHub 源码',
        whyTitle: '为什么不是“又一个多 Agent 看板”？',
        whySub: '单纯堆叠并行对话窗口无法解决信任瓶颈。决定 AI 能否真正托付给真实工作的，是下面三条工程底线。',
        contrasts: [
          {
            title: '客观证据，而非口头汇报',
            body: '模型在长上下文中容易对自身输出产生盲区，一句“测试已通过”远远不够。我们将结果与真实退出码、产物摘要和独立验证回执绑定。',
            meta: '真实执行回执 · 独立核验裁决',
          },
          {
            title: '独立视角，而非同会话自审',
            body: '写代码与审代码必须在隔离上下文与独立身份下完成。跳过必选验收项或由同一会话自我批准的行为会被协议直接拦截。',
            meta: '硬会话隔离 · 必选义务门禁',
          },
          {
            title: '开放中立，而非平台绑死',
            body: '不强迫更换模型供应商，不绑死单一云托管平台。状态、审计轨迹与控制权始终留在你自己的仓库与本地环境中。',
            meta: 'GitHub · Gitea · Bare Git · 本地主权',
          },
        ],
        journalTitle: '工程实录与实证研究',
        journalSub: '来自真实运行日志、反例复盘与定量测量的公开笔记。',
        allPosts: '全部文章',
        readMore: '阅读全文',
        lineageTitle: '公开演进谱系：从反例中生长',
        lineageSub: '我们明确区分机制验证、实验探索与正式验收，完整历史归档于只读仓库 agateon/agateon-legacy。',
        lineageLink: '查看研究与历史谱系',
        lineage: [
          { ver: 'v0.83.4 · 2026.11', title: '经典阶段门禁协议', desc: 'P0–P8 版本化状态机与执行/裁判角色分离。' },
          { ver: 'v0.90.0 · 2026.12', title: '有状态控制面探索', desc: '引入本地持久化状态、活性检测与四态独立裁决。' },
          { ver: 'vpre1 · 2026.12', title: '安全边界预研', desc: '成果契约、操作系统沙箱隔离与自主研发协议雏形。' },
          { ver: '当前 · Active', title: 'Forge 开源演进 & Agateon 私有深耕', desc: 'Forge 按单目标隔离分支持续发布 MIT 版本；Agateon 私有推进通用可信协作控制面。', current: true },
        ],
        copiedText: '已复制',
        copyText: '复制',
        copyFailedText: '复制失败',
      }
    : {
        kicker: 'AGATEON · VERIFIABLE AI COLLABORATION & AUTONOMOUS ENGINEERING',
        h1a: 'AI at work. ',
        h1b: 'Work you can verify.',
        lead: 'Generation is already fast; what makes delegation trustworthy is clear human boundaries, objective evidence, and reversible control. Agateon and open-source Forge serve open-domain human-AI collaboration and autonomous software delivery respectively.',
        ctaForge: 'Explore Forge',
        ctaAgateon: 'Discover Agateon',
        replayBtn: 'Replay',
        inspectBtn: 'Inspect receipt',
        hideInspectBtn: 'Hide receipt',
        consoleNote: 'Interactive gate simulator · switch scenarios or inspect the structured receipt',
        proofs: [
          { num: 'Forge · MIT', label: 'MIT open-source release · zero-dependency autonomous engineering protocol across Linux, macOS, and native Windows' },
          { num: '5 Orthogonal Stages', label: 'Authorization, execution, evidence, assurance, and reversible application stay strictly separated' },
          { num: 'Bring Your Harness', label: 'Works with Codex, Claude Code, OpenCode, and Pi across GitHub, self-hosted Gitea, and bare Git' },
        ],
        productsTitle: 'Two independent products for two real workflows',
        productsSub: 'Agateon is built for general-purpose human-AI collaboration; Forge powers continuous autonomous engineering and reliable delivery in software repositories.',
        agateonState: 'Private development · Not publicly released',
        agateonTitle: 'Agateon — Trustworthy General-Purpose Collaboration',
        agateonBody: 'Designed for open-domain work — research, planning, writing, and software — starting from natural conversation and escalating into bounded, verifiable delegation only when needed.',
        agateonBullets: [
          'Natural dialogue to on-demand delegation: produce usable outcomes immediately without heavy upfront forms',
          'Harness-first & local control: reuse the AI engines you prefer while keeping memory and authority under your control',
          'Verifiable & reversible: objective receipts back independent verdicts, with previewable apply and conflict-safe undo',
        ],
        agateonLink: 'Explore Agateon scenarios & architecture',
        forgeState: 'MIT Open Source · Released',
        forgeTitle: 'Forge — Goal-Driven Autonomous Engineering Protocol',
        forgeBody: 'A runtime assurance and state protocol for continuous autonomous software development — coordinating resumable goals, isolated review, and deterministic release gates.',
        forgeBullets: [
          'Continuous autonomous delivery: Git-backed goal state, single-goal isolated branches, and crash-resumable multi-session runs',
          'Reuses your existing harnesses: orchestrates Codex, Claude Code, OpenCode, Pi, or custom CLIs without model lock-in',
          'Cross-platform & hosting neutral: runs on Linux, macOS, and native Windows across GitHub, Gitea, and air-gapped bare Git',
        ],
        forgeCmdHint: 'Pin the latest tag from GitHub Releases (releases/latest) to install the forge CLI (or adopt the full repo protocol on the Forge page):',
        forgeLink: 'Explore Forge adoption & architecture',
        forgeGithub: 'Source on GitHub',
        whyTitle: 'Why not another multi-agent dashboard?',
        whySub: 'Stacking parallel chat panes does not solve verification debt. Three engineering guarantees separate real delegation from fragile demos.',
        contrasts: [
          {
            title: 'Objective receipts over self-reports',
            body: 'Models suffer from blind spots in long sessions. Claiming "tests pass" is never accepted without candidate-bound exit codes, digests, and independent verification.',
            meta: 'Bound receipts · Independent verdicts',
          },
          {
            title: 'Isolated review over self-approval',
            body: 'Writing code and reviewing code require separated contexts and identities. Self-approval and skipped obligations are blocked deterministically.',
            meta: 'Session isolation · Mandatory obligations',
          },
          {
            title: 'Neutral substrate over lock-in',
            body: 'Keep your preferred models, harnesses, and Git hosts. Authoritative state and audit trails stay inside your own repository and local environment.',
            meta: 'GitHub · Gitea · Bare Git · Local-First',
          },
        ],
        journalTitle: 'Engineering journal',
        journalSub: 'Field notes from real runs, counterexamples, and quantitative measurements.',
        allPosts: 'All articles',
        readMore: 'Read article',
        lineageTitle: 'Research lineage: forged from counterexamples',
        lineageSub: 'We separate mechanisms, experiments, and product acceptance. Full historical archives live read-only in agateon/agateon-legacy.',
        lineageLink: 'Read research & lineage',
        lineage: [
          { ver: 'v0.83.4 · Nov 2026', title: 'Phase-Gated Protocol', desc: 'P0–P8 versioned state cards with executor/judge role separation.' },
          { ver: 'v0.90.0 · Dec 2026', title: 'Stateful Control Plane', desc: 'Local persistent state, liveness checks, and 4-state verdicts.' },
          { ver: 'vpre1 · Dec 2026', title: 'Boundary Pre-Research', desc: 'Outcome contracts, OS-level sandbox probes, and autonomous protocol foundations.' },
          { ver: 'Current · Active', title: 'Forge MIT & Agateon Private Dev', desc: 'Forge ships MIT releases on a clean single-goal workflow; Agateon advances its 5-stage control plane privately.', current: true },
        ],
        copiedText: 'Copied',
        copyText: 'Copy',
        copyFailedText: 'Copy failed',
      },
)

const copyButtonLabel = computed(() => {
  if (copyState.value === 'copied') return copy.value.copiedText
  if (copyState.value === 'failed') return copy.value.copyFailedText
  return copy.value.copyText
})
</script>

<template>
  <main class="ag-page" data-page="home">
    <!-- HERO -->
    <section class="ag-hero">
      <div class="ag-wrap ag-hero-grid">
        <div class="ag-hero-copy">
          <p class="ag-kicker"><span class="ag-kicker-dot" aria-hidden="true"></span>{{ copy.kicker }}</p>
          <h1>{{ copy.h1a }}<br><em>{{ copy.h1b }}</em></h1>
          <p class="ag-lead">{{ copy.lead }}</p>
          <div class="ag-actions">
            <a class="ag-btn primary" :href="prefix + '/forge'">{{ copy.ctaForge }} <span class="ag-arrow" aria-hidden="true">→</span></a>
            <a class="ag-btn secondary" :href="prefix + '/product'">{{ copy.ctaAgateon }} <span class="ag-arrow" aria-hidden="true">↗</span></a>
          </div>
        </div>

        <div class="ag-hero-stage">
          <div class="ag-console" aria-live="polite">
            <div class="ag-console-bar">
              <div class="ag-console-dots" aria-hidden="true">
                <span></span><span></span><span></span>
              </div>
              <span class="ag-console-title">{{ currentScene.title }}</span>
              <button
                type="button"
                class="ag-console-action"
                @click="runSimulation"
              >
                ↻ {{ copy.replayBtn }}
              </button>
            </div>

            <div class="ag-console-tabs" role="tablist">
              <button
                v-for="(scene, idx) in scenes"
                :key="scene.tab"
                type="button"
                role="tab"
                :aria-selected="activeScene === idx"
                class="ag-console-tab"
                :class="{ active: activeScene === idx }"
                @click="selectScene(idx)"
              >
                {{ scene.tab }}
              </button>
            </div>

            <div class="ag-sim-progress" :class="{ 'is-block': currentScene.isBlock }" aria-hidden="true">
              <span class="ag-sim-progress-fill" :style="{ width: `${(simProgress / 3) * 100}%` }"></span>
            </div>

            <Transition name="ag-panel" mode="out-in">
              <div :key="`${activeScene}-${simRunId}`" class="ag-console-body">
                <p class="ag-console-scenario">{{ currentScene.scenario }}</p>
                <ul class="ag-trace">
                  <li
                    v-for="(step, sIdx) in currentScene.steps"
                    :key="step.stage"
                    :class="[step.kind, { 'is-active-step': simProgress > sIdx }]"
                  >
                    <span class="ag-trace-stage">{{ step.stage }}</span>
                    <span class="ag-trace-detail">{{ step.detail }}</span>
                  </li>
                </ul>
                <div class="ag-console-verdict">
                  <div class="ag-verdict-left">
                    <span class="ag-verdict-label">{{ currentScene.verdictLabel }}</span>
                    <span class="ag-verdict-code" :class="{ 'is-block': currentScene.isBlock }">
                      {{ currentScene.verdictCode }}
                    </span>
                  </div>
                  <button
                    type="button"
                    class="ag-receipt-toggle"
                    :aria-expanded="showReceipt"
                    @click="showReceipt = !showReceipt"
                  >
                    {{ showReceipt ? copy.hideInspectBtn : copy.inspectBtn }}
                  </button>
                </div>

                <Transition name="ag-drawer">
                  <pre v-if="showReceipt" class="ag-receipt-drawer"><code>{{ receiptJson }}</code></pre>
                </Transition>
              </div>
            </Transition>
          </div>
          <p class="ag-console-note">{{ copy.consoleNote }}</p>
        </div>
      </div>
    </section>

    <!-- PROOF STRIP -->
    <section class="ag-proof-band" data-reveal>
      <div class="ag-wrap ag-proof-grid">
        <div v-for="item in copy.proofs" :key="item.num" class="ag-proof-item">
          <span class="ag-proof-num">{{ item.num }}</span>
          <span class="ag-proof-label">{{ item.label }}</span>
        </div>
      </div>
    </section>

    <!-- TWO PRODUCTS -->
    <section class="ag-section" data-reveal>
      <div class="ag-wrap">
        <div class="ag-section-head">
          <div>
            <h2>{{ copy.productsTitle }}</h2>
            <p class="ag-sub">{{ copy.productsSub }}</p>
          </div>
        </div>

        <div class="ag-products">
          <article class="ag-product">
            <div class="ag-product-top">
              <span class="ag-product-name">FORGE</span>
              <span class="ag-product-state">{{ copy.forgeState }}</span>
            </div>
            <h3>{{ copy.forgeTitle }}</h3>
            <p>{{ copy.forgeBody }}</p>
            <ul class="ag-feature-list">
              <li v-for="b in copy.forgeBullets" :key="b">{{ b }}</li>
            </ul>
            <p class="ag-cmd-hint">{{ copy.forgeCmdHint }}</p>
            <div class="ag-cmd-box">
              <code>$ {{ forgeCmd }}</code>
              <button
                type="button"
                class="ag-copy-btn"
                :class="{ 'is-failed': copyState === 'failed', 'is-copied': copyState === 'copied' }"
                :data-copy-state="copyState"
                aria-live="polite"
                @click="copyCmd"
              >
                {{ copyButtonLabel }}
              </button>
            </div>
            <div class="ag-product-foot">
              <a class="ag-link" :href="prefix + '/forge'">{{ copy.forgeLink }} →</a>
              <a class="ag-link" href="https://github.com/agateon/forge" target="_blank" rel="noopener">{{ copy.forgeGithub }} ↗</a>
            </div>
          </article>

          <article class="ag-product">
            <div class="ag-product-top">
              <span class="ag-product-name">AGATEON</span>
              <span class="ag-product-state is-private">{{ copy.agateonState }}</span>
            </div>
            <h3>{{ copy.agateonTitle }}</h3>
            <p>{{ copy.agateonBody }}</p>
            <ul class="ag-feature-list">
              <li v-for="b in copy.agateonBullets" :key="b">{{ b }}</li>
            </ul>
            <div class="ag-product-foot">
              <a class="ag-link" :href="prefix + '/product'">{{ copy.agateonLink }} →</a>
              <a class="ag-link" :href="prefix + '/research'">{{ copy.lineageLink }} ↗</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- WHY DETERMINISTIC CONTROL -->
    <section class="ag-section ag-section-alt" data-reveal>
      <div class="ag-wrap">
        <div class="ag-section-head">
          <div>
            <h2>{{ copy.whyTitle }}</h2>
            <p class="ag-sub">{{ copy.whySub }}</p>
          </div>
        </div>
        <div class="ag-contrast-grid">
          <div v-for="item in copy.contrasts" :key="item.title" class="ag-contrast-col">
            <h3>{{ item.title }}</h3>
            <p>{{ item.body }}</p>
            <span class="ag-contrast-meta">{{ item.meta }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- ENGINEERING JOURNAL -->
    <section v-if="leadPost" class="ag-section" data-reveal>
      <div class="ag-wrap">
        <div class="ag-section-head">
          <div>
            <h2>{{ copy.journalTitle }}</h2>
            <p class="ag-sub">{{ copy.journalSub }}</p>
          </div>
          <a class="ag-link" :href="prefix + '/blog/'">{{ copy.allPosts }} →</a>
        </div>

        <div class="ag-journal-grid">
          <a class="ag-lead-post" :href="withBase(leadPost.url)">
            <div v-if="leadPost.cover" class="ag-lead-cover-wrap">
              <img :src="withBase(leadPost.cover)" :alt="leadPost.title" />
            </div>
            <div class="ag-lead-post-body">
              <p class="ag-post-meta">{{ leadPost.date }} · {{ leadPost.readingMinutes }} min</p>
              <h3>{{ leadPost.title }}</h3>
              <p>{{ leadPost.description }}</p>
              <span class="ag-link">{{ copy.readMore }} →</span>
            </div>
          </a>

          <div class="ag-side-posts">
            <a v-for="post in sidePosts" :key="post.url" class="ag-side-post" :href="withBase(post.url)">
              <p class="ag-post-meta">{{ post.date }} · {{ post.readingMinutes }} min</p>
              <h3>{{ post.title }}</h3>
              <p>{{ post.description }}</p>
            </a>
          </div>
        </div>
      </div>
    </section>

    <!-- RESEARCH LINEAGE -->
    <section class="ag-section ag-section-alt" data-reveal>
      <div class="ag-wrap">
        <div class="ag-section-head">
          <div>
            <h2>{{ copy.lineageTitle }}</h2>
            <p class="ag-sub">{{ copy.lineageSub }}</p>
          </div>
          <a class="ag-link" :href="prefix + '/research'">{{ copy.lineageLink }} →</a>
        </div>

        <div class="ag-lineage-row">
          <div
            v-for="step in copy.lineage"
            :key="step.ver"
            class="ag-lineage-step"
            :class="{ 'is-current': step.current }"
          >
            <span class="ag-lineage-ver">{{ step.ver }}</span>
            <h3>{{ step.title }}</h3>
            <p>{{ step.desc }}</p>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>
