<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData } from 'vitepress'

const { localeIndex } = useData()
const zh = computed(() => localeIndex.value === 'zh')
const prefix = computed(() => (zh.value ? '/zh' : ''))

const activeStage = ref(0)

const stages = computed(() =>
  zh.value
    ? [
        {
          key: '01 · Authorization',
          short: '授权与否决账本',
          title: 'Authorization：先有清晰边界，再允许行动',
          body: '自然对话形成共识，显式约束标记为 user_explicit 并受控制面硬保护。哪怕只读授权也经过策略评估；用户否决会写入作用域绑定 Deny Ledger，并自动阻断关联任务。',
          protects: '防止 Agent 静默放宽权限、擅自删除或降级用户显式约束（越权直接返回 403 CONTRACT_AUTHORITY_VIOLATION，零落盘）。',
          refuses: '拒绝“先斩后奏”以及绕过授权评估的有界修改（无合法 Grant 返回 403 AUTHORIZATION_REQUIRED）。',
        },
        {
          key: '02 · Execution',
          short: '多 Harness 沙箱执行',
          title: 'Execution：复用最强原生 Harness，隔离系统边界',
          body: '不重复造封闭模型壳，而是通过统一注册表挂载 Pi 1.8.0、OpenCode 1.19.6、Codex 等原生引擎，并在 Linux unshare/bwrap 沙箱与 AF_UNIX EgressBroker 约束下受控执行。',
          protects: '保护宿主机文件系统、环境变量与外联网络边界，同时保留跨会话崩溃重启的快速恢复能力。',
          refuses: '拒绝将模型密钥明文落盘或让未授权子进程越界读写项目外资产。',
        },
        {
          key: '03 · Evidence',
          short: '客观回执与哈希',
          title: 'Evidence：只认机器证据，不信口头汇报',
          body: '执行结束不等于成果可信。控制面独立采集命令退出码、产物内容哈希、差异快照与运行回执，将“做了什么”固化为可追溯的结构化证据。',
          protects: '确保每一项宣称的完成状态都可回溯到真实执行记录与文件指纹。',
          refuses: '底层显式拒绝 model_self_report 作为验收依据，切断长上下文中的自我强化幻觉。',
        },
        {
          key: '04 · Assurance',
          short: '独立四态裁决',
          title: 'Assurance：诚实区分通过、失败、未知与待决',
          body: '独立核验层输出严格的四态裁决：PASS / FAIL / UNKNOWN / NEEDS_HUMAN_DECISION。未确认的前提假设或缺失证据不会被包装成绿灯通过。',
          protects: '把人类的稀缺注意力集中在真正存在分歧或未确认假设的关键决策点。',
          refuses: '拒绝把“探针没跑通”或“环境报错”模糊处理成通过。',
        },
        {
          key: '05 · Application',
          short: 'CAS 写入与可反悔撤销',
          title: 'Application：可预览、可验证、随时可反悔',
          body: '最终写回工作区前执行 CAS 基线哈希校验，支持预览与可逆应用。即便用户在外部手动修改了同一文件，撤销流程也会检测并保留外部编辑冲突，不粗暴覆盖人类心血。',
          protects: '让委托拥有安全网——敢把复杂任务交给 AI，源于随时可以无损核对与撤回。',
          refuses: '拒绝在基线已漂移时静默覆盖用户手工改动。',
        },
      ]
    : [
        {
          key: '01 · Authorization',
          short: 'Policy, grants & deny ledger',
          title: 'Authorization: explicit boundaries before action',
          body: 'Natural conversation builds shared understanding while explicit human constraints are sealed as user_explicit. Even read-only grants pass policy evaluation, and human denials write scope-bound entries to the deny ledger.',
          protects: 'Prevents agents from silently deleting or weakening user_explicit constraints (blocked with 403 CONTRACT_AUTHORITY_VIOLATION and zero disk writes).',
          refuses: 'Refuses ungranted bounded mutations (403 AUTHORIZATION_REQUIRED) and silent privilege widening.',
        },
        {
          key: '02 · Execution',
          short: 'Native harnesses in OS sandboxes',
          title: 'Execution: harness-first with OS-level isolation',
          body: 'Rather than locking you into one proprietary agent, Agateon mounts native harnesses (Pi 1.8.0, OpenCode 1.19.6, Codex) inside Linux unshare/bwrap sandboxes mediated by an AF_UNIX EgressBroker.',
          protects: 'Isolates host filesystems, credentials, and network egress while keeping cross-session restart recovery fast.',
          refuses: 'Refuses plaintext key sprawl on disk or unmediated cross-project memory leakage.',
        },
        {
          key: '03 · Evidence',
          short: 'Digests, exit codes & receipts',
          title: 'Evidence: objective receipts over self-reports',
          body: 'A completed turn is not a verified outcome. The control plane captures independent exit codes, artifact digests, and execution receipts as structured provenance.',
          protects: 'Grounds every claim of completion in verifiable hashes and observed execution records.',
          refuses: 'Explicitly rejects model_self_report as sufficient acceptance evidence.',
        },
        {
          key: '04 · Assurance',
          short: 'Independent 4-state verdicts',
          title: 'Assurance: honest PASS, FAIL, UNKNOWN & NEEDS_HUMAN_DECISION',
          body: 'Independent evaluation emits four explicit states instead of forcing a binary green check. Unconfirmed assumptions and missing probes surface honestly as NEEDS_HUMAN_DECISION or UNKNOWN.',
          protects: 'Reserves human attention strictly for real tradeoffs and unresolved assumptions.',
          refuses: 'Refuses to paper over incomplete verification or inconclusive probes as passing.',
        },
        {
          key: '05 · Application',
          short: 'CAS apply & conflict-safe undo',
          title: 'Application: previewable, CAS-checked, and reversible',
          body: 'Applying results checks baseline file hashes via CAS and supports clean undo. If you edited a file manually outside Agateon, rollback preserves your external edits instead of clobbering them.',
          protects: 'Makes delegation safe by ensuring every applied change remains auditable and reversible.',
          refuses: 'Refuses silent overwrites when workspace baselines have drifted.',
        },
      ],
)

const copy = computed(() =>
  zh.value
    ? {
        kicker: 'AGATEON · 私有研发中 · 尚未公开发布',
        h1: 'Agateon',
        h1Sub: 'Harness-first、成果驱动、可核验且可反悔的开放式人机协作环境',
        lead: '自然对话直接形成共识与可用产物；仅在需要跨会话推进、严格授权边界或独立核验时，按需升级为可追溯的受控委托。不是又一个让人疲于奔命的 Agent 监控大屏。',
        ctaForge: '先使用已开源的 Forge v0.5.15',
        ctaResearch: '了解研究与演进谱系',
        stageTitle: '五阶段正交控制面',
        stageSub: 'Agateon 将一次人机委托拆分为五个严格正交的阶段，点击每一阶段查看它保护什么、拒绝什么。',
        protectsLabel: '保护什么',
        refusesLabel: '拒绝什么',
        pillarsTitle: '面向真实工作的架构底色',
        pillars: [
          {
            title: '不止于写代码',
            body: '覆盖深度研究与决策、复杂个人与生活规划、数字交付物创作以及软件工程协作，让日常自然对话与严肃受控交付在同一空间平滑衔接。',
            meta: 'Conversation-Native Artifacts · 0..N Goals',
          },
          {
            title: '多 Harness 与本地主权',
            body: '基于 Node.js 24 与内置 SQLite WAL 本地控制面，原生适配 Pi 1.8.0、OpenCode 1.19.6 与 Codex，把项目资产、记忆与配置主权留在你自己的设备上。',
            meta: 'Pi 1.8.0 · OpenCode 1.19.6 · SQLite WAL',
          },
          {
            title: '克制发布，诚实边界',
            body: 'Agateon 当前处于私有研发阶段，暂无公开发行版或公开安装包。以上架构与机制描述我们的真实研发方向，而非已全面开放的商业承诺。',
            meta: 'Private Development · No Public Installer Yet',
          },
        ],
      }
    : {
        kicker: 'AGATEON · PRIVATE DEVELOPMENT · NOT PUBLICLY RELEASED',
        h1: 'Agateon',
        h1Sub: 'A harness-first, verifiable, reversible collaboration environment',
        lead: 'Start with natural conversation and usable artifacts; escalate on demand into traceable, bounded delegation only when work spans sessions or demands independent assurance. Built for calm human judgment, not agent ops clutter.',
        ctaForge: 'Use open-source Forge v0.5.15 today',
        ctaResearch: 'Read research & lineage',
        stageTitle: 'Five-stage orthogonal control plane',
        stageSub: 'Every delegation separates five orthogonal responsibilities. Select any stage to inspect what it protects and what it refuses.',
        protectsLabel: 'What it protects',
        refusesLabel: 'What it refuses',
        pillarsTitle: 'Designed for real work, not dashboards',
        pillars: [
          {
            title: 'Beyond coding sessions',
            body: 'Supports deep research, complex planning, digital deliverables, and software engineering — letting casual dialogue and strict controlled delegation coexist without static upfront forms.',
            meta: 'Conversation-Native Artifacts · 0..N Goals',
          },
          {
            title: 'Harness-first & local sovereignty',
            body: 'Built on a Node.js 24 + SQLite WAL local control plane mounting Pi 1.8.0, OpenCode 1.19.6, and Codex, keeping project memory, assets, and scoped policies under your control.',
            meta: 'Pi 1.8.0 · OpenCode 1.19.6 · SQLite WAL',
          },
          {
            title: 'Honest availability',
            body: 'Agateon is currently in private development with no public installer or general-availability release. For repositories today, use our independently released MIT protocol, Forge v0.5.15.',
            meta: 'Private Development · No Public Installer Yet',
          },
        ],
      },
)
</script>

<template>
  <main class="ag-page">
    <section class="ag-hero">
      <div class="ag-wrap">
        <p class="ag-kicker"><span class="ag-kicker-dot" aria-hidden="true"></span>{{ copy.kicker }}</p>
        <h1>{{ copy.h1 }}</h1>
        <p class="ag-lead" style="max-width: 720px; font-weight: 600; color: var(--ag-ink); margin-top: 14px;">{{ copy.h1Sub }}</p>
        <p class="ag-lead" style="max-width: 720px; margin-top: 10px;">{{ copy.lead }}</p>
        <div class="ag-actions">
          <a class="ag-btn primary" :href="prefix + '/forge'">{{ copy.ctaForge }} →</a>
          <a class="ag-btn secondary" :href="prefix + '/research'">{{ copy.ctaResearch }} ↗</a>
        </div>
      </div>
    </section>

    <section class="ag-section">
      <div class="ag-wrap">
        <div class="ag-section-head">
          <div>
            <h2>{{ copy.stageTitle }}</h2>
            <p class="ag-sub">{{ copy.stageSub }}</p>
          </div>
        </div>

        <div class="ag-explorer">
          <div class="ag-explorer-nav" role="tablist">
            <button
              v-for="(st, idx) in stages"
              :key="st.key"
              type="button"
              role="tab"
              :aria-selected="activeStage === idx"
              class="ag-explorer-btn"
              :class="{ active: activeStage === idx }"
              @click="activeStage = idx"
            >
              <strong>{{ st.key }}</strong>
              <span>{{ st.short }}</span>
            </button>
          </div>

          <div class="ag-explorer-panel" aria-live="polite">
            <h3>{{ stages[activeStage].title }}</h3>
            <p>{{ stages[activeStage].body }}</p>
            <div class="ag-spec-pair">
              <div>
                <h4>{{ copy.protectsLabel }}</h4>
                <p>{{ stages[activeStage].protects }}</p>
              </div>
              <div>
                <h4>{{ copy.refusesLabel }}</h4>
                <p>{{ stages[activeStage].refuses }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="ag-section ag-section-alt">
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
