<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'
import { useReveal } from '../useReveal'

useReveal()

const { localeIndex } = useData()
const zh = computed(() => localeIndex.value === 'zh')
const prefix = computed(() => (zh.value ? '/zh' : ''))

const activeScenario = ref(0)
const activeStage = ref(0)
const simulateGuard = ref(false)

const scenarios = computed(() =>
  zh.value
    ? [
        {
          tab: '开放域研究与决策',
          title: '自然对话直接产出交付物，按需升级受控目标',
          summary: '面向产品调研、技术选型与复杂个人规划：无需预先填写表单，直接对话产出结构化方案；当需要跨会话核查或设定硬边界时，一键升级为可追溯目标。',
          userPrompt: '帮我对比三种边缘部署方案，只引用官方一手文档，最终给我一份可复核的决策简报。',
          boundary: '显式约束已锁定：仅引用官方一手来源 · 不得虚构基准数据',
          outcome: '直接生成带来源索引的决策简报；未核实项诚实标注为 UNKNOWN，等待人类确认而非编造补全。',
          verdict: 'NEEDS_HUMAN_DECISION · 1 项前提待确认',
          verdictTone: 'is-warn',
        },
        {
          tab: '受控代码与文档委托',
          title: '挂载既有 Harness，在沙箱与授权边界内交付',
          summary: '复用你已安装的 Pi、OpenCode 或 Codex 引擎，在操作系统隔离环境中执行变更；任何试图静默放宽只读约束或越界修改的动作都会被控制面零落盘拦截。',
          userPrompt: '在当前工作区整理配置校验逻辑并补充单测，但禁止修改生产部署脚本。',
          boundary: '授权范围：src/config/** 与 tests/** 可写 · deploy/** 显式拒绝',
          outcome: '独立采集测试退出码与文件摘要，明确拒绝模型口头自报“已通过”；全量证据齐备后进入可预览应用状态。',
          verdict: 'PASS · 证据回执已核验',
          verdictTone: 'is-pass',
        },
        {
          tab: '预览应用与冲突安全撤销',
          title: '应用前先看差异，撤销时不覆盖你的手工改动',
          summary: '每一项落盘改动都附带基线哈希校验（CAS）与可逆记录。即便你在外部编辑器手动微调了同一文件，撤销流程也会检测漂移并保护你的人工编辑。',
          userPrompt: '应用刚才验证通过的文档修订；如果我后面反悔，确保能安全回退。',
          boundary: '基线校验：CAS 哈希匹配后写入 · 保留完整可逆快照',
          outcome: '先展示变更预览再应用；若后续检测到外部手工编辑，撤销操作暂停并保留外部改动，绝不粗暴覆盖。',
          verdict: 'REVERSIBLE · 外部编辑冲突受保护',
          verdictTone: 'is-pass',
        },
      ]
    : [
        {
          tab: 'Open-Domain Research',
          title: 'Start in natural dialogue; escalate to tracked goals on demand',
          summary: 'Built for product research, technical decisions, and complex planning: produce usable artifacts immediately without upfront forms, and escalate into traceable delegation only when work spans sessions.',
          userPrompt: 'Compare three edge deployment options using official primary docs only, and draft a verifiable decision brief.',
          boundary: 'Sealed constraint: primary official sources only · no fabricated benchmarks',
          outcome: 'Produces a sourced brief directly; unverified items surface honestly as UNKNOWN rather than guessed filler.',
          verdict: 'NEEDS_HUMAN_DECISION · 1 assumption open',
          verdictTone: 'is-warn',
        },
        {
          tab: 'Bounded Code & Docs',
          title: 'Mount existing harnesses inside explicit authority boundaries',
          summary: 'Reuse Pi, OpenCode, or Codex inside OS-level isolation. Attempts to silently weaken read-only rules or touch out-of-scope paths are blocked with zero disk writes.',
          userPrompt: 'Refactor config validation and add unit tests in this workspace, without touching production deploy scripts.',
          boundary: 'Scoped grant: src/config/** & tests/** writable · deploy/** denied',
          outcome: 'Captures objective exit codes and file digests independently instead of trusting model self-reports.',
          verdict: 'PASS · Objective receipts verified',
          verdictTone: 'is-pass',
        },
        {
          tab: 'Preview & Safe Undo',
          title: 'Preview before apply; roll back without clobbering manual edits',
          summary: 'Every applied change checks workspace baseline hashes (CAS) and remains reversible. If you edit a file manually outside Agateon, rollback detects the drift and protects your work.',
          userPrompt: 'Apply the verified doc revision, and make sure I can cleanly undo it later.',
          boundary: 'Baseline check: CAS hash verified before write · reversible snapshot stored',
          outcome: 'Shows diff preview before apply; if external manual edits occur later, undo preserves them instead of overwriting.',
          verdict: 'REVERSIBLE · External edits protected',
          verdictTone: 'is-pass',
        },
      ],
)

const stages = computed(() =>
  zh.value
    ? [
        {
          num: '01',
          key: '01 · Authorization',
          short: '授权与否决账本',
          title: 'Authorization：先有清晰边界，再允许行动',
          body: '自然对话形成共识，显式约束受控制面硬保护。哪怕只读授权也经过策略评估；人类否决会写入作用域绑定的否决账本，并自动阻断关联任务。',
          protects: '防止 Agent 静默放宽权限、擅自删除或降级用户显式约束（越权直接拒绝且零落盘）。',
          refuses: '拒绝“先斩后奏”以及绕过授权评估的有界修改。',
          guardSignal: '403 · AUTHORITY_PROTECTED（零落盘拦截）',
        },
        {
          num: '02',
          key: '02 · Execution',
          short: '多 Harness 沙箱执行',
          title: 'Execution：复用最强原生 Harness，隔离系统边界',
          body: '不重复造封闭模型壳，而是通过统一注册表挂载 Pi、OpenCode、Codex 等原生引擎，并在操作系统隔离沙箱与受控出网代理下运行。',
          protects: '保护宿主机文件系统、凭证与外联边界，同时保留跨会话崩溃重启的快速恢复能力。',
          refuses: '拒绝将模型密钥明文落盘或让未授权子进程越界读写项目外资产。',
          guardSignal: 'SANDBOX_ENFORCED · 出网与文件边界受控',
        },
        {
          num: '03',
          key: '03 · Evidence',
          short: '客观回执与哈希',
          title: 'Evidence：只认机器证据，不信口头汇报',
          body: '执行结束不等于成果可信。控制面独立采集命令退出码、产物内容哈希、差异快照与运行回执，将“做了什么”固化为可追溯的结构化证据。',
          protects: '确保每一项宣称的完成状态都可回溯到真实执行记录与文件指纹。',
          refuses: '底层显式拒绝将模型自报（model_self_report）作为验收依据，切断长上下文中的自我强化幻觉。',
          guardSignal: 'REJECTED · model_self_report 不得作为证据',
        },
        {
          num: '04',
          key: '04 · Assurance',
          short: '独立四态裁决',
          title: 'Assurance：诚实区分通过、失败、未知与待决',
          body: '独立核验层输出严格的四态裁决：PASS / FAIL / UNKNOWN / NEEDS_HUMAN_DECISION。未确认的前提假设或缺失证据不会被包装成绿灯通过。',
          protects: '把人类的稀缺注意力集中在真正存在分歧或未确认假设的关键决策点。',
          refuses: '拒绝把“探针没跑通”或“环境报错”模糊处理成通过。',
          guardSignal: 'UNKNOWN / NEEDS_HUMAN_DECISION · 绝不伪装绿灯',
        },
        {
          num: '05',
          key: '05 · Application',
          short: 'CAS 写入与可反悔撤销',
          title: 'Application：可预览、可验证、随时可反悔',
          body: '最终写回工作区前执行基线哈希校验（CAS），支持预览与可逆应用。即便用户在外部手动修改了同一文件，撤销流程也会检测并保留外部编辑冲突。',
          protects: '让委托拥有安全网——敢把复杂任务交给 AI，源于随时可以无损核对与撤回。',
          refuses: '拒绝在基线已漂移时静默覆盖用户手工改动。',
          guardSignal: 'CAS_CONFLICT · 已保留你的外部手工修改',
        },
      ]
    : [
        {
          num: '01',
          key: '01 · Authorization',
          short: 'Policy, grants & deny ledger',
          title: 'Authorization: explicit boundaries before action',
          body: 'Natural conversation builds shared understanding while explicit human constraints are sealed by the control plane. Even read-only grants pass policy evaluation, and human denials write scope-bound entries to the deny ledger.',
          protects: 'Prevents agents from silently deleting or weakening explicit user constraints (blocked with zero disk writes).',
          refuses: 'Refuses ungranted bounded mutations and silent privilege widening.',
          guardSignal: '403 · AUTHORITY_PROTECTED (zero disk writes)',
        },
        {
          num: '02',
          key: '02 · Execution',
          short: 'Native harnesses in OS sandboxes',
          title: 'Execution: harness-first with OS-level isolation',
          body: 'Rather than locking you into one proprietary agent, Agateon mounts native harnesses (Pi, OpenCode, Codex) inside OS-level sandboxes with mediated network egress.',
          protects: 'Isolates host filesystems, credentials, and network egress while keeping cross-session restart recovery fast.',
          refuses: 'Refuses plaintext key sprawl on disk or unmediated cross-project memory leakage.',
          guardSignal: 'SANDBOX_ENFORCED · filesystem & egress mediated',
        },
        {
          num: '03',
          key: '03 · Evidence',
          short: 'Digests, exit codes & receipts',
          title: 'Evidence: objective receipts over self-reports',
          body: 'A completed turn is not a verified outcome. The control plane captures independent exit codes, artifact digests, and execution receipts as structured provenance.',
          protects: 'Grounds every claim of completion in verifiable hashes and observed execution records.',
          refuses: 'Explicitly rejects model self-reports (model_self_report) as sufficient acceptance evidence.',
          guardSignal: 'REJECTED · model_self_report cannot certify completion',
        },
        {
          num: '04',
          key: '04 · Assurance',
          short: 'Independent 4-state verdicts',
          title: 'Assurance: honest PASS, FAIL, UNKNOWN & NEEDS_HUMAN_DECISION',
          body: 'Independent evaluation emits four explicit states instead of forcing a binary green check. Unconfirmed assumptions and missing probes surface honestly as NEEDS_HUMAN_DECISION or UNKNOWN.',
          protects: 'Reserves human attention strictly for real tradeoffs and unresolved assumptions.',
          refuses: 'Refuses to paper over incomplete verification or inconclusive probes as passing.',
          guardSignal: 'UNKNOWN / NEEDS_HUMAN_DECISION · never masked as PASS',
        },
        {
          num: '05',
          key: '05 · Application',
          short: 'CAS apply & conflict-safe undo',
          title: 'Application: previewable, CAS-checked, and reversible',
          body: 'Applying results checks baseline file hashes via CAS and supports clean undo. If you edited a file manually outside Agateon, rollback preserves your external edits instead of clobbering them.',
          protects: 'Makes delegation safe by ensuring every applied change remains auditable and reversible.',
          refuses: 'Refuses silent overwrites when workspace baselines have drifted.',
          guardSignal: 'CAS_CONFLICT · external manual edit preserved',
        },
      ],
)

const copy = computed(() =>
  zh.value
    ? {
        kicker: 'AGATEON · 开放域可信人机协作',
        h1: 'Agateon',
        h1Sub: '面向开放域任务的通用、Harness-first、可信人机协作产品',
        lead: '从自然对话直接产出真实成果；仅在需要跨会话推进、严格授权边界或独立核验时，按需升级为可追溯、可反悔的受控委托。让人始终掌握方向与最终控制权，而不是疲于应付 Agent 监控大屏。',
        ctaForge: '先使用已开源的 Forge',
        ctaResearch: '了解研究与演进谱系',
        sceneTitle: '典型使用场景与交互预览',
        sceneSub: '以下交互演示基于内部已验收的核心控制面能力整理，展示真实协作流程与控制边界（不含任何私有仓库源码或敏感信息）。',
        promptLabel: '自然对话请求',
        boundaryLabel: '控制面边界',
        outcomeLabel: '交付与核验行为',
        verdictLabel: '核验状态',
        stageTitle: '五阶段正交控制面',
        stageSub: 'Agateon 将一次受控委托拆分为五个严格正交的阶段。点击任意节点，或开启“模拟拦截”观察每一道关口如何挡住越界行为。',
        guardToggleOn: '正在模拟越界拦截',
        guardToggleOff: '模拟越界拦截',
        protectsLabel: '保护什么',
        refusesLabel: '拒绝什么',
        pillarsTitle: '面向真实工作的产品底色',
        pillars: [
          {
            title: '不止于写代码',
            body: '覆盖深度研究与决策、复杂个人与生活规划、数字交付物创作以及软件工程协作，让日常自然对话与严肃受控交付在同一空间平滑衔接。',
            meta: 'Open-Domain · Conversation-Native Artifacts',
          },
          {
            title: '多 Harness 与本地主权',
            body: '基于本地持久化控制面原生适配 Pi、OpenCode 与 Codex 等引擎，把项目资产、记忆与授权策略主权留在你自己的设备上。',
            meta: 'Harness-First · Local-First Sovereignty',
          },
          {
            title: '透明边界与开源协同',
            body: '复杂协作以可追溯边界与独立核验为前提；面向软件仓库的持续自主研发能力，已作为独立 MIT 开源项目 Agateon Forge 对外开放。',
            meta: 'Transparent Boundaries · MIT Forge Sibling',
          },
        ],
      }
    : {
        kicker: 'AGATEON · OPEN-DOMAIN TRUSTWORTHY COLLABORATION',
        h1: 'Agateon',
        h1Sub: 'A general-purpose, harness-first, trustworthy human-AI collaboration product',
        lead: 'Start with natural conversation and real outcomes; escalate on demand into traceable, reversible delegation only when work spans sessions or demands independent assurance. Built to keep humans in control, not buried in agent ops dashboards.',
        ctaForge: 'Use open-source Forge today',
        ctaResearch: 'Read research & lineage',
        sceneTitle: 'Real usage scenarios & workflow preview',
        sceneSub: 'Public-safe interactive walkthrough grounded in verified internal control-plane capabilities — showing how natural collaboration, boundaries, and reversible apply work together.',
        promptLabel: 'Natural request',
        boundaryLabel: 'Control-plane boundary',
        outcomeLabel: 'Delivery & assurance behavior',
        verdictLabel: 'Assurance state',
        stageTitle: 'Five-stage orthogonal control plane',
        stageSub: 'Every bounded delegation separates five orthogonal responsibilities. Select any stage or toggle violation simulation to see how each gate holds.',
        guardToggleOn: 'Simulating gate block',
        guardToggleOff: 'Simulate gate block',
        protectsLabel: 'What it protects',
        refusesLabel: 'What it refuses',
        pillarsTitle: 'Designed for real work, not dashboards',
        pillars: [
          {
            title: 'Beyond coding sessions',
            body: 'Supports deep research, complex planning, digital deliverables, and software engineering — letting casual dialogue and strict controlled delegation coexist without static upfront forms.',
            meta: 'Open-Domain · Conversation-Native Artifacts',
          },
          {
            title: 'Harness-first & local sovereignty',
            body: 'Mounts Pi, OpenCode, and Codex over a local persistent control plane, keeping project memory, assets, and scoped policies under your own control.',
            meta: 'Harness-First · Local-First Sovereignty',
          },
          {
            title: 'Transparent boundaries & open-source Forge',
            body: 'Complex delegation runs on explicit boundaries and independent verification. For software repositories today, our sibling tool Agateon Forge is available under the MIT license.',
            meta: 'Transparent Boundaries · MIT Forge Sibling',
          },
        ],
      },
)
</script>

<template>
  <main class="ag-page" data-page="product">
    <!-- HERO: Faithful to Mockup 03 (Centered Editorial Header + 3-Column Embedded UI Showcase) -->
    <section class="ag-hero ag-product-hero-v3">
      <div class="ag-wrap">
        <div class="ag-product-hero-head">
          <p class="ag-kicker"><span class="ag-kicker-dot" aria-hidden="true"></span>{{ copy.kicker }}</p>
          <h1>{{ zh ? '从日常对话，到可核验的长期委托。' : 'From natural conversation to verifiable delegation.' }}</h1>
          <p class="ag-lead ag-product-lead-center">
            {{
              zh
                ? '覆盖调研决策、复杂规划、文档成果与软件协作。平时轻量自然，复杂时稳健托底。'
                : 'Research, planning, deliverables, and software—effortless for everyday tasks, rock-solid when stakes rise.'
            }}
          </p>
        </div>

        <div class="ag-triptych">
          <!-- Card 01 -->
          <article class="ag-trip-card">
            <div class="ag-trip-num">01</div>
            <h3>{{ zh ? '自然起步，按需升维' : 'Start natural, escalate on demand' }}</h3>
            <p class="ag-trip-sub">
              {{ zh ? '从日常轻量对话渐进式升格为长期委托目标。' : 'Move seamlessly from quick dialogue to durable tracked goals.' }}
            </p>
            <div class="ag-mini-ui">
              <div class="ag-mini-bubble">
                {{
                  zh
                    ? '帮我调研一下华东智能制造供应链的现状，并制定一个长期采购规划'
                    : 'Research East China smart-manufacturing suppliers and build a long-term sourcing plan'
                }}
              </div>
              <div class="ag-mini-arrow" aria-hidden="true">↓</div>
              <div class="ag-mini-goal">
                <div class="ag-mini-goal-title">{{ zh ? '长期委托目标 · 供应链调研与规划' : 'Tracked Goal · Supply Chain Brief' }}</div>
                <div class="ag-mini-goal-status"><span class="ag-dot-green"></span>{{ zh ? '进行中 · 目标已锁定' : 'Active · Goal Sealed' }}</div>
                <ul>
                  <li>{{ zh ? '市场供需调研 (1/1)' : 'Market supply scan (1/1)' }}</li>
                  <li>{{ zh ? '核心供应商评估 (进行中)' : 'Tier-1 supplier audit (running)' }}</li>
                  <li>{{ zh ? '风险控制与账期方案 (待启动)' : 'Risk & payment terms (queued)' }}</li>
                </ul>
                <span class="ag-mini-chip">{{ zh ? '自然起步 · 升维托管' : 'Chat → Bounded Goal' }}</span>
              </div>
            </div>
          </article>

          <!-- Card 02 -->
          <article class="ag-trip-card">
            <div class="ag-trip-num">02</div>
            <h3>{{ zh ? '你的要求不被悄悄改写' : 'Your constraints stay intact' }}</h3>
            <p class="ag-trip-sub">
              {{ zh ? '硬性约束严格锁死，每一步执行均可回溯校验。' : 'Explicit rules are sealed by the control plane and checked at every step.' }}
            </p>
            <div class="ag-mini-ui">
              <div class="ag-mini-table-head">{{ zh ? '硬性约束列表 (Locked Constraints)' : 'Locked Constraints' }}</div>
              <ul class="ag-mini-rules">
                <li>
                  <span>✓ {{ zh ? '约束 01：预算总额不超过 1,500 万元' : 'Rule 01: Total budget ≤ $1.5M' }}</span>
                  <em>{{ zh ? '已锁定' : 'Sealed' }}</em>
                </li>
                <li>
                  <span>✓ {{ zh ? '约束 02：仅选择 ISO 9001 一级供应商' : 'Rule 02: ISO 9001 Tier-1 only' }}</span>
                  <em>{{ zh ? '已锁定' : 'Sealed' }}</em>
                </li>
                <li>
                  <span>✓ {{ zh ? '约束 03：必须包含风险评估与账期分析' : 'Rule 03: Include risk & terms' }}</span>
                  <em>{{ zh ? '已锁定' : 'Sealed' }}</em>
                </li>
                <li>
                  <span>✓ {{ zh ? '约束 04：数据源仅限官方一手文档' : 'Rule 04: Primary official docs' }}</span>
                  <em>{{ zh ? '已锁定' : 'Sealed' }}</em>
                </li>
              </ul>
              <div class="ag-mini-table-foot">
                {{ zh ? '约束合规率: 100% · 语义完整性已锁定' : 'Compliance: 100% · Semantic integrity sealed' }}
              </div>
            </div>
          </article>

          <!-- Card 03 -->
          <article class="ag-trip-card">
            <div class="ag-trip-num">03</div>
            <h3>{{ zh ? '核验后再落盘，随时可撤回' : 'Verified before write, reversible anytime' }}</h3>
            <p class="ag-trip-sub">
              {{ zh ? '成果预生成预览，关键落盘核验确认，随时无损撤回。' : 'Preview diffs first, verify receipts, and roll back without losing manual edits.' }}
            </p>
            <div class="ag-mini-ui">
              <div class="ag-mini-doc-title">{{ zh ? '交付物预览：《供应链调研与规划报告.pdf》' : 'Preview: Supply_Chain_Strategy_Brief.pdf' }}</div>
              <div class="ag-mini-progress-row">
                <div class="ag-mini-progress"><span style="width: 92%"></span></div>
                <span>92%</span>
              </div>
              <div class="ag-mini-skeleton">
                <div><strong>1.</strong> {{ zh ? '区域供需格局分析...' : 'Regional supply & demand map...' }}</div>
                <div><strong>2.</strong> {{ zh ? '供应链风险矩阵...' : 'Supplier risk matrix...' }}</div>
                <div><strong>3.</strong> {{ zh ? '核心节点与替代方案...' : 'Critical nodes & fallback paths...' }}</div>
              </div>
              <div class="ag-mini-doc-foot">
                <span><span class="ag-dot-green"></span>{{ zh ? '已写入 · 快照已归档' : 'Applied · Snapshot saved' }}</span>
                <span class="ag-mini-undo-pill">↺ {{ zh ? '一键撤回' : 'One-click Undo' }}</span>
              </div>
            </div>
          </article>
        </div>

        <div class="ag-actions ag-actions-center">
          <a class="ag-btn primary" :href="prefix + '/forge'">{{ copy.ctaForge }} <span class="ag-arrow" aria-hidden="true">→</span></a>
          <a class="ag-btn secondary" :href="prefix + '/research'">{{ copy.ctaResearch }} <span class="ag-arrow" aria-hidden="true">↗</span></a>
        </div>
      </div>
    </section>

    <!-- REAL SCENARIOS & PUBLIC-SAFE WORKSPACE PREVIEW -->
    <section class="ag-section" data-reveal>
      <div class="ag-wrap">
        <div class="ag-section-head">
          <div>
            <h2>{{ copy.sceneTitle }}</h2>
            <p class="ag-sub">{{ copy.sceneSub }}</p>
          </div>
        </div>

        <div class="ag-console ag-workspace-preview" aria-live="polite">
          <div class="ag-console-bar">
            <div class="ag-console-dots" aria-hidden="true"><span></span><span></span><span></span></div>
            <span class="ag-console-title">Agateon · {{ scenarios[activeScenario].title }}</span>
          </div>
          <div class="ag-console-tabs" role="tablist">
            <button
              v-for="(sc, idx) in scenarios"
              :key="sc.tab"
              type="button"
              role="tab"
              :aria-selected="activeScenario === idx"
              class="ag-console-tab"
              :class="{ active: activeScenario === idx }"
              @click="activeScenario = idx"
            >
              {{ sc.tab }}
            </button>
          </div>
          <Transition name="ag-panel" mode="out-in">
            <div :key="activeScenario" class="ag-console-body">
              <p class="ag-console-scenario">{{ scenarios[activeScenario].summary }}</p>
              <ul class="ag-trace">
                <li class="is-active-step">
                  <span class="ag-trace-stage">{{ copy.promptLabel }}</span>
                  <span class="ag-trace-detail">“{{ scenarios[activeScenario].userPrompt }}”</span>
                </li>
                <li class="is-block is-active-step">
                  <span class="ag-trace-stage">{{ copy.boundaryLabel }}</span>
                  <span class="ag-trace-detail">{{ scenarios[activeScenario].boundary }}</span>
                </li>
                <li class="is-pass is-active-step">
                  <span class="ag-trace-stage">{{ copy.outcomeLabel }}</span>
                  <span class="ag-trace-detail">{{ scenarios[activeScenario].outcome }}</span>
                </li>
              </ul>
              <div class="ag-console-verdict">
                <div class="ag-verdict-left">
                  <span class="ag-verdict-label">{{ copy.verdictLabel }}</span>
                  <span class="ag-verdict-code" :class="scenarios[activeScenario].verdictTone">
                    {{ scenarios[activeScenario].verdict }}
                  </span>
                </div>
              </div>
            </div>
          </Transition>
        </div>
      </div>
    </section>

    <!-- FIVE-STAGE ORTHOGONAL CONTROL PLANE -->
    <section class="ag-section ag-section-alt" data-reveal>
      <div class="ag-wrap">
        <div class="ag-section-head">
          <div>
            <h2>{{ copy.stageTitle }}</h2>
            <p class="ag-sub">{{ copy.stageSub }}</p>
          </div>
          <button
            type="button"
            class="ag-guard-toggle"
            :class="{ 'is-on': simulateGuard }"
            :aria-pressed="simulateGuard"
            @click="simulateGuard = !simulateGuard"
          >
            <span class="ag-guard-dot" aria-hidden="true"></span>
            {{ simulateGuard ? copy.guardToggleOn : copy.guardToggleOff }}
          </button>
        </div>

        <!-- Animated 5-stage horizontal pipeline strip -->
        <div class="ag-pipeline-strip" :class="{ 'is-guard-mode': simulateGuard }" role="tablist">
          <template v-for="(st, idx) in stages" :key="st.key">
            <button
              type="button"
              role="tab"
              :aria-selected="activeStage === idx"
              class="ag-explorer-btn ag-pipeline-node"
              :class="{ active: activeStage === idx, 'is-passed': idx < activeStage, 'is-blocked-node': simulateGuard && activeStage === idx }"
              @click="activeStage = idx"
            >
              <span class="ag-pipeline-num">{{ st.num }}</span>
              <strong>{{ st.key.split(' · ')[1] }}</strong>
              <span>{{ st.short }}</span>
            </button>
            <div v-if="idx < stages.length - 1" class="ag-pipeline-wire" :class="{ 'is-lit': idx < activeStage, 'is-halted': simulateGuard && idx >= activeStage }" aria-hidden="true">
              <svg viewBox="0 0 40 12" preserveAspectRatio="none">
                <line x1="0" y1="6" x2="40" y2="6" class="ag-wire-base" />
                <line x1="0" y1="6" x2="40" y2="6" class="ag-wire-flow" />
              </svg>
            </div>
          </template>
        </div>

        <Transition name="ag-panel" mode="out-in">
          <div :key="`${activeStage}-${simulateGuard}`" class="ag-explorer-panel ag-pipeline-panel" :class="{ 'is-guard-active': simulateGuard }" aria-live="polite">
            <div class="ag-panel-top-row">
              <span class="ag-panel-kicker">{{ stages[activeStage].key }}</span>
              <span v-if="simulateGuard" class="ag-guard-banner">{{ stages[activeStage].guardSignal }}</span>
            </div>
            <h3>{{ stages[activeStage].title }}</h3>
            <p>{{ stages[activeStage].body }}</p>
            <div class="ag-spec-pair">
              <div class="ag-spec-card">
                <h4>{{ copy.protectsLabel }}</h4>
                <p>{{ stages[activeStage].protects }}</p>
              </div>
              <div class="ag-spec-card is-boundary" :class="{ 'is-highlighted': simulateGuard }">
                <h4>{{ copy.refusesLabel }}</h4>
                <p>{{ stages[activeStage].refuses }}</p>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </section>

    <!-- ARCHITECTURE PILLARS -->
    <section class="ag-section" data-reveal>
      <div class="ag-wrap">
        <div class="ag-section-head">
          <div>
            <h2>{{ copy.pillarsTitle }}</h2>
          </div>
        </div>
        <div class="ag-contrast-grid">
          <div v-for="p in copy.pillars" :key="p.title" class="ag-contrast-col">
            <h3>{{ p.title }}</h3>
            <p>{{ p.body }}</p>
            <span class="ag-contrast-meta">{{ p.meta }}</span>
          </div>
        </div>
      </div>
    </section>
  </main>
</template>
