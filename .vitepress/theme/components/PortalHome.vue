<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { data as enPosts } from '../../blog.data'
import { data as zhPosts } from '../../zh-blog.data'

const { localeIndex } = useData()
const zh = computed(() => localeIndex.value === 'zh')
const prefix = computed(() => (zh.value ? '/zh' : ''))

const posts = computed(() => (zh.value ? zhPosts : enPosts))
const leadPost = computed(() => posts.value[0])
const sidePosts = computed(() => posts.value.slice(1, 3))

const activeScene = ref(0)
const copied = ref(false)
const forgeCmd = 'pipx run agateon-forge guard init'

async function copyCmd() {
  try {
    await navigator.clipboard.writeText(forgeCmd)
  } catch {
    // Fallback for restricted contexts
  }
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 1800)
}

const scenes = computed(() =>
  zh.value
    ? [
        {
          tab: '防自审硬隔离',
          title: 'Forge v0.5.12+ 拦截 Worker 伪装独立审查',
          scenario: '同一编码会话刚修改完核心鉴权逻辑，试图直接提交通过评审并关闭任务。',
          steps: [
            { stage: 'Execution', detail: 'worker-alpha 提交 auth.mjs 改动，请求转入 DONE', kind: '' },
            { stage: 'Gate Check', detail: 'canonical_base_owner() 检测到评审者与实现者同源', kind: 'is-block' },
            { stage: 'Recovery', detail: '强制保留 IN_REVIEW，派发隔离上下文 worker-beta 复核', kind: 'is-pass' },
          ],
          verdictLabel: '协议裁决',
          verdictCode: 'SELF_REVIEW_FORBIDDEN',
          isBlock: true,
        },
        {
          tab: '权威越权拦截',
          title: 'Agateon 阻止 Agent 静默删除用户显式约束',
          scenario: '用户在对话中明确要求“仅读取生产配置，严禁写回”，后续 Agent 尝试放宽该条款。',
          steps: [
            { stage: 'Authority', detail: '条款标记为 user_explicit，受控制面写保护', kind: '' },
            { stage: 'Attempt', detail: 'harness:pi-1.8.0 发起 DELETE 约束请求', kind: 'is-block' },
            { stage: 'Assurance', detail: '控制面零落盘拦截，保留原约束并升级人类决策', kind: 'is-pass' },
          ],
          verdictLabel: '控制面裁决',
          verdictCode: '403 CONTRACT_AUTHORITY_VIOLATION',
          isBlock: true,
        },
        {
          tab: '分权 CI 写回',
          title: '候选 PR 代码零触碰高权限写令牌',
          scenario: '外部贡献或自动生成的候选分支进入 CI 验证，需要安全封存回执并合入主线。',
          steps: [
            { stage: 'Seal (Read)', detail: 'connector-seal 仅持 contents:read 运行验证并签发回执', kind: '' },
            { stage: 'Verify', detail: 'product_tree_digest 与告警门禁全部通过，零告警溢出', kind: '' },
            { stage: 'Writeback', detail: 'trusted-tx-writeback 仅在默认分支执行 CAS 原子写回', kind: 'is-pass' },
          ],
          verdictLabel: '集成结果',
          verdictCode: 'PASS · VERIFIED_CAS_COMMIT',
          isBlock: false,
        },
      ]
    : [
        {
          tab: 'Anti-Self-Review',
          title: 'Forge v0.5.12+ blocks same-author review bypass',
          scenario: 'A coding session modifies core auth logic and tries to self-approve and close the task.',
          steps: [
            { stage: 'Execution', detail: 'worker-alpha edits auth.mjs and requests DONE transition', kind: '' },
            { stage: 'Gate Check', detail: 'canonical_base_owner() catches same-session reviewer identity', kind: 'is-block' },
            { stage: 'Recovery', detail: 'Locks task in IN_REVIEW and dispatches isolated worker-beta', kind: 'is-pass' },
          ],
          verdictLabel: 'Protocol verdict',
          verdictCode: 'SELF_REVIEW_FORBIDDEN',
          isBlock: true,
        },
        {
          tab: 'Authority Guard',
          title: 'Agateon stops an agent from weakening explicit user constraints',
          scenario: 'A human sets a read-only boundary; a later turn attempts to delete that constraint silently.',
          steps: [
            { stage: 'Authority', detail: 'Clause sealed as user_explicit in SQLite WAL control plane', kind: '' },
            { stage: 'Attempt', detail: 'harness:pi-1.8.0 issues DELETE against protected clause', kind: 'is-block' },
            { stage: 'Assurance', detail: 'Zero disk mutation; escalated cleanly for human decision', kind: 'is-pass' },
          ],
          verdictLabel: 'Control verdict',
          verdictCode: '403 CONTRACT_AUTHORITY_VIOLATION',
          isBlock: true,
        },
        {
          tab: 'Split-Privilege CI',
          title: 'Candidate code never touches write-scoped tokens',
          scenario: 'An autonomous candidate branch runs verification and merges safely without PAT exposure.',
          steps: [
            { stage: 'Seal (Read)', detail: 'connector-seal verifies candidate with contents:read only', kind: '' },
            { stage: 'Verify', detail: 'product_tree_digest & v0.5.15 warning gates pass cleanly', kind: '' },
            { stage: 'Writeback', detail: 'trusted-tx-writeback applies CAS payload from default branch', kind: 'is-pass' },
          ],
          verdictLabel: 'Integration',
          verdictCode: 'PASS · VERIFIED_CAS_COMMIT',
          isBlock: false,
        },
      ],
)

const currentScene = computed(() => scenes.value[activeScene.value])

const copy = computed(() =>
  zh.value
    ? {
        kicker: 'AGATEON · 独立工程研究 · 2026',
        h1a: '让 AI 工作，',
        h1b: '让成果可核验。',
        lead: '代码生成已经廉价，真正稀缺的是确定性证据与人类注意力。Agateon 与开源 Forge 用独立控制面、防自审隔离和客观回执，把不可控的 Agent 会话变成可托付的工程交付。',
        ctaForge: '探索 Forge v0.5.15',
        ctaAgateon: '了解 Agateon',
        consoleNote: '交互式原理演示 · 源自 Forge v0.5.15 与 Agateon 真实控制面机制',
        proofs: [
          { num: 'v0.5.15', label: 'Forge MIT 正式发行版 · Python 标准库零第三方依赖，支持 30 秒无侵入 forge guard' },
          { num: '5 阶段正交', label: '授权 ≠ 执行 ≠ 证据 ≠ 独立裁决 ≠ 可反悔应用，拒绝模型自报“测试通过”' },
          { num: '3 种托管', label: '原生支持 GitHub、自托管 Gitea 与离线 Bare Git，兼容 Codex / Claude Code / OpenCode / Pi' },
        ],
        productsTitle: '两个独立产品，同一条工程底线',
        productsSub: '面向软件仓库的开源自治协议，与面向人的通用可信协作控制面。各自独立使用，彼此验证演进。',
        agateonState: '私有研发中 · 未公开发布',
        agateonTitle: 'Agateon — 通用可信人机协作环境',
        agateonBody: '围绕人的真实目标组织多引擎协作，覆盖深度研究、复杂规划与软件交付，而不是又一套监控 Agent 的仪表盘。',
        agateonBullets: [
          '原生挂载 Pi 1.8.0、OpenCode 1.19.6 与 Codex 等现有 Harness，不绑定专有模型 API',
          'user_explicit 权威条款底层硬保护，越权修改触发 403 拦截与可追溯否决账本',
          'Linux unshare/bwrap 隔离沙箱 + CAS 基线校验，支持冲突保留的可反悔撤销',
        ],
        agateonLink: '深入 Agateon 架构',
        forgeState: 'MIT 开源 · v0.5.15 已发布',
        forgeTitle: 'Forge — 目标驱动的仓库自主工程协议',
        forgeBody: '为软件仓库提供基于 Git 的持久状态机、租约协调、硬会话防自审与确定性门禁，让多会话研发可恢复、可审计。',
        forgeBullets: [
          'v0.5.15 新增告警门禁、14 类高影响面不变式自动触发与无侵入 forge guard 模式',
          'v0.5.12 硬会话隔离彻底堵死同会话自审，分权 CI 确保候选代码零触碰写令牌',
          '支持 pipx/uvx 与双锚定 SHA256 离线包，适应气隙内网与自托管 Gitea/Bare Git',
        ],
        forgeLink: '探索 Forge v0.5.15',
        forgeGithub: 'GitHub 源码',
        whyTitle: '为什么不是“又一个多 Agent 看板”？',
        whySub: '单纯给终端套壳或堆叠并行 Agent 无法解决信任天花板。真正决定自主工程上限的，是下面三道硬边界。',
        contrasts: [
          {
            title: '证据回执，而非模型自报',
            body: '模型在长上下文中存在自我强化盲区，口头声称“测试已通过”不可信。我们强制将结果绑定到候选树哈希、客观退出码与外部验证回执。',
            meta: 'reject(model_self_report) → verify-<ID>.json',
          },
          {
            title: '独立视角，而非同会话自审',
            body: '实现代码与评审代码必须在隔离上下文与独立身份下完成。任何伪装同源评审或跳过必选义务的行为都会被协议层直接阻断。',
            meta: 'canonical_base_owner() → SELF_REVIEW_FORBIDDEN',
          },
          {
            title: '中立底座，而非平台绑死',
            body: '不强迫更换模型供应商，不绑死单一云厂商或 Issue 工具。把控制权、状态与审计轨迹留在你自己的 Git 仓库与本地 SQLite 中。',
            meta: 'GitHub · Gitea · Bare Git · Local-First',
          },
        ],
        journalTitle: '工程实录与实证研究',
        journalSub: '来自真实运行日志、反例复盘与定量测量的公开笔记。',
        allPosts: '全部文章',
        readMore: '阅读全文',
        lineageTitle: '公开演进谱系：从反例中生长',
        lineageSub: '我们明确区分机制、实验与正式验收，完整历史归档于只读仓库 agateon/agateon-legacy。',
        lineageLink: '查看研究与历史谱系',
        lineage: [
          { ver: 'v0.83.4 · 2026.11', title: '经典阶段门禁协议', desc: 'P0–P8 Markdown 卡片状态机与执行/裁判角色分离。' },
          { ver: 'v0.90.0 · 2026.12', title: '有状态控制面探索', desc: '引入 SQLite 持久化、CmdStream 活性检测与四态裁决。' },
          { ver: 'vpre1 · 2026.12', title: '安全边界预研', desc: 'OutcomeContract、Linux unshare 沙箱与 AutoDev v7.0 雏形。' },
          { ver: 'v0.5.15 · 当前', title: 'Forge 独立发布 & Agateon Next', desc: 'Forge MIT 正式演进至 v0.5.15；Agateon 私有深耕五阶段正交控制面。', current: true },
        ],
        copiedText: '已复制',
        copyText: '复制',
      }
    : {
        kicker: 'AGATEON · INDEPENDENT ENGINEERING · 2026',
        h1a: 'AI at work. ',
        h1b: 'Work you can verify.',
        lead: 'Code generation is abundant; deterministic evidence and human attention are scarce. Agateon and open-source Forge turn fragile agent sessions into resumable, auditable outcomes with independent review and hard authority boundaries.',
        ctaForge: 'Explore Forge v0.5.15',
        ctaAgateon: 'Discover Agateon',
        consoleNote: 'Interactive mechanism walkthrough · grounded in Forge v0.5.15 & Agateon control-plane invariants',
        proofs: [
          { num: 'v0.5.15', label: 'MIT-licensed Forge release · zero third-party Python dependencies, plus zero-config forge guard' },
          { num: '5 Orthogonal Stages', label: 'Authorization ≠ Execution ≠ Evidence ≠ Assurance ≠ Application — never trust model self-reports' },
          { num: '3 Git Hosts', label: 'Works natively across GitHub, self-hosted Gitea, and air-gapped bare Git with your existing harnesses' },
        ],
        productsTitle: 'Two independent products. One engineering standard.',
        productsSub: 'An open-source autonomous engineering protocol for repositories, and a verifiable collaboration control plane for people.',
        agateonState: 'Private development · Not publicly released',
        agateonTitle: 'Agateon — Verifiable AI Collaboration',
        agateonBody: 'A harness-first environment for research, planning, and software delivery — built around human intent and reversible execution rather than agent ops clutter.',
        agateonBullets: [
          'Mounts existing native harnesses (Pi 1.8.0, OpenCode 1.19.6, Codex) with zero model lock-in',
          'Protects user_explicit constraints at the control plane (403 on unauthorized agent edits)',
          'OS-level unshare/bwrap isolation + CAS-checked reversible apply with external-edit safety',
        ],
        agateonLink: 'Explore Agateon architecture',
        forgeState: 'MIT Open Source · v0.5.15 Released',
        forgeTitle: 'Forge — Goal-Driven Autonomous Engineering',
        forgeBody: 'A deterministic Git-backed state machine, lease coordinator, and verification gate toolkit that keeps multi-session AI engineering resumable and honest.',
        forgeBullets: [
          'v0.5.15 adds deterministic warning gates, 14 high-blast-radius invariant globs, and stateless forge guard',
          'v0.5.12 hard session isolation blocks self-review; split-privilege CI isolates write tokens from candidate code',
          'Ships as pipx/uvx wheel or dual-anchored SHA256 offline bundle for GitHub, Gitea, and bare Git',
        ],
        forgeLink: 'Explore Forge v0.5.15',
        forgeGithub: 'Source on GitHub',
        whyTitle: 'Why not another multi-agent dashboard?',
        whySub: 'Wrapping terminals in Kanban cards does not fix verification debt. Three hard guarantees separate durable engineering from fragile demos.',
        contrasts: [
          {
            title: 'Receipts over self-reports',
            body: 'Models suffer from self-conditioning in long sessions. Saying "tests pass" is never accepted without candidate-bound exit codes, digests, and external evidence.',
            meta: 'reject(model_self_report) → verify-<ID>.json',
          },
          {
            title: 'Isolated review over self-approval',
            body: 'Implementation and review require strictly separated contexts and identities. Synthetic owner aliases and skipped obligations are blocked deterministically.',
            meta: 'canonical_base_owner() → SELF_REVIEW_FORBIDDEN',
          },
          {
            title: 'Neutral substrate over lock-in',
            body: 'Keep your preferred models, harnesses, and Git hosts. Authoritative state and audit trails live in your own repository and local SQLite store.',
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
          { ver: 'v0.83.4 · Nov 2026', title: 'Phase-Gated Protocol', desc: 'P0–P8 versioned Markdown cards with executor/judge role split.' },
          { ver: 'v0.90.0 · Dec 2026', title: 'Stateful Control Plane', desc: 'SQLite persistence, CmdStream liveness checks, and 4-state verdicts.' },
          { ver: 'vpre1 · Dec 2026', title: 'Boundary Pre-Research', desc: 'OutcomeContract, Linux unshare probes, and AutoDev Protocol v7.0.' },
          { ver: 'v0.5.15 · Current', title: 'Forge MIT & Agateon Next', desc: 'Forge v0.5.15 shipped open source; Agateon private 5-stage control plane.', current: true },
        ],
        copiedText: 'Copied',
        copyText: 'Copy',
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
          <h1>{{ copy.h1a }}<br><em>{{ copy.h1b }}</em></h1>
          <p class="ag-lead">{{ copy.lead }}</p>
          <div class="ag-actions">
            <a class="ag-btn primary" :href="prefix + '/forge'">{{ copy.ctaForge }} →</a>
            <a class="ag-btn secondary" :href="prefix + '/product'">{{ copy.ctaAgateon }} ↗</a>
          </div>
        </div>

        <div>
          <div class="ag-console" aria-live="polite">
            <div class="ag-console-bar">
              <div class="ag-console-dots" aria-hidden="true">
                <span></span><span></span><span></span>
              </div>
              <span class="ag-console-title">{{ currentScene.title }}</span>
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
                @click="activeScene = idx"
              >
                {{ scene.tab }}
              </button>
            </div>

            <div class="ag-console-body">
              <p class="ag-console-scenario">{{ currentScene.scenario }}</p>
              <ul class="ag-trace">
                <li v-for="step in currentScene.steps" :key="step.stage" :class="step.kind">
                  <span class="ag-trace-stage">{{ step.stage }}</span>
                  <span class="ag-trace-detail">{{ step.detail }}</span>
                </li>
              </ul>
              <div class="ag-console-verdict">
                <span>{{ currentScene.verdictLabel }}</span>
                <span class="ag-verdict-code" :class="{ 'is-block': currentScene.isBlock }">
                  {{ currentScene.verdictCode }}
                </span>
              </div>
            </div>
          </div>
          <p class="ag-console-note">{{ copy.consoleNote }}</p>
        </div>
      </div>
    </section>

    <!-- PROOF STRIP -->
    <section class="ag-proof-band">
      <div class="ag-wrap ag-proof-grid">
        <div v-for="item in copy.proofs" :key="item.num" class="ag-proof-item">
          <span class="ag-proof-num">{{ item.num }}</span>
          <span class="ag-proof-label">{{ item.label }}</span>
        </div>
      </div>
    </section>

    <!-- TWO PRODUCTS -->
    <section class="ag-section">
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
            <div class="ag-cmd-box">
              <code>$ {{ forgeCmd }}</code>
              <button type="button" class="ag-copy-btn" @click="copyCmd">
                {{ copied ? copy.copiedText : copy.copyText }}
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
    <section class="ag-section ag-section-alt">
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
    <section v-if="leadPost" class="ag-section">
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
            <img v-if="leadPost.cover" :src="withBase(leadPost.cover)" :alt="leadPost.title" />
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
    <section class="ag-section ag-section-alt">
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
