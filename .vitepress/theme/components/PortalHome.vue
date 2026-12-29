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

const posts = computed(() => (zh.value ? zhPosts : enPosts).slice(0, 4))

const activeDomain = ref(0)
const decisionState = ref<'pending' | 'approved' | 'undone'>('pending')
const copyState = ref<'idle' | 'copied' | 'failed'>('idle')

const forgeCmd =
  'FORGE_REF=<latest-tag> && pipx install "https://github.com/agateon/forge/releases/download/${FORGE_REF}/agateon_forge-${FORGE_REF#v}-py3-none-any.whl"'

let copyTimer: ReturnType<typeof setTimeout> | null = null

function selectDomain(idx: number) {
  activeDomain.value = idx
  decisionState.value = 'pending'
}

function approveProposal() {
  decisionState.value = 'approved'
}

function undoProposal() {
  decisionState.value = 'undone'
}

onUnmounted(() => {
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

const domains = computed(() =>
  zh.value
    ? [
        {
          tab: '策略与调研',
          breadcrumb: 'Agateon / 项目 / Q3 市场拓展简报',
          title: '产品策略与调研简报',
          meta: '已交叉核对 14 份一手资料 · 刚刚更新',
          sections: [
            {
              heading: '01. 核心结论',
              body: '梳理了 14 份区域市场报告与客户访谈，识别出三条高确定性增长路径，并标注了每条结论的原始出处。',
            },
            {
              heading: '02. 方案对比',
              body: '从交付周期、投入成本与合规边界三个维度对比 6 个候选方案，优先收敛到低风险分阶段推进。',
            },
          ],
          boundaryTitle: '更新预算前需要你的确认',
          boundaryBody: 'Agateon 建议将试点预算调整为 ¥145,000，已保留你刚才的手工批注。',
          approvedText: '已应用修订 · 已保存回退快照，你的手工批注完好无损',
          undoneText: '已安全撤销 AI 改动 · 你在外部编辑的内容已完整保留',
          footerChecks: ['14 份资料已核对', '独立复核通过', '等待预算批准'],
        },
        {
          tab: '项目规划',
          breadcrumb: 'Agateon / 规划 / 季度发布排期',
          title: '季度发布计划与风险清单',
          meta: '已同步 3 个团队依赖 · 刚刚更新',
          sections: [
            {
              heading: '01. 里程碑排期',
              body: '将原定 6 周串行流程拆分为两阶段并行交付，关键路径缩短至 3.5 周。',
            },
            {
              heading: '02. 依赖与缓冲',
              body: '自动标记出外部合规审批与文档定稿两处阻塞点，预留 4 天独立验收窗口。',
            },
          ],
          boundaryTitle: '修改对外发布日期前需要你的确认',
          boundaryBody: '拟将公开上线窗口提前 5 天，等待你确认是否同步给协作成员。',
          approvedText: '已更新排期表 · 随时可一键恢复上一版本',
          undoneText: '已恢复原定发布日期 · 你的日程备注未受影响',
          footerChecks: ['排期冲突检查通过', '依赖项已核实', '等待最终拍板'],
        },
        {
          tab: '文稿修订',
          breadcrumb: 'Agateon / 文档 / 年度客户复盘',
          title: '年度复盘与决策备忘录',
          meta: '已核对 8 组数据口径 · 刚刚更新',
          sections: [
            {
              heading: '01. 口径校验',
              body: '发现第三季度留存率引用了旧表口径，已对照最新财务归档给出修订建议。',
            },
            {
              heading: '02. 批注保留',
              body: '你的全部旁注与保留措辞均已锁定，AI 仅在授权段落内提出增补。',
            },
          ],
          boundaryTitle: '替换正文数据前需要你的确认',
          boundaryBody: '仅替换核验后的 2 处数据引用，绝不改动你的结论措辞。',
          approvedText: '已落盘修订 · 原文快照已归档，可随时撤销',
          undoneText: '已回退至修订前版本 · 你的手工修改完整保留',
          footerChecks: ['数据口径一致', '手工批注已保护', '等待应用确认'],
        },
      ]
    : [
        {
          tab: 'Research',
          breadcrumb: 'Agateon / Projects / Q3 Strategy Brief',
          title: 'Product Strategy & Research Brief',
          meta: '14 primary sources verified · Updated 2m ago',
          sections: [
            {
              heading: '01. Executive Summary',
              body: 'Synthesized 14 regional market sources and customer interviews into three concrete expansion paths with direct citations.',
            },
            {
              heading: '02. Option Benchmarking',
              body: 'Compared 6 approaches across timeline, cost, and compliance boundaries—converging on a low-risk phased rollout.',
            },
          ],
          boundaryTitle: 'Permission requested before updating budget',
          boundaryBody: 'Agateon proposes adjusting the Q3 pilot budget to $145,000 while keeping your margin notes intact.',
          approvedText: 'Applied with snapshot · Your manual edits remain untouched',
          undoneText: 'Reverted AI changes safely · Your manual edits were preserved',
          footerChecks: ['14 sources checked', 'Separate review passed', 'Awaiting approval'],
        },
        {
          tab: 'Planning',
          breadcrumb: 'Agateon / Plans / Launch Roadmap',
          title: 'Quarterly Launch Plan & Risk Log',
          meta: '3 team dependencies synced · Updated just now',
          sections: [
            {
              heading: '01. Phased Milestones',
              body: 'Restructured a 6-week sequential schedule into two parallel tracks, trimming critical path to 3.5 weeks.',
            },
            {
              heading: '02. Blockers & Buffers',
              body: 'Flagged legal sign-off and final docs as critical dependencies with a dedicated 4-day review buffer.',
            },
          ],
          boundaryTitle: 'Permission requested before shifting launch date',
          boundaryBody: 'Proposing to move public launch 5 days earlier; confirm before updating shared milestones.',
          approvedText: 'Schedule updated · Previous baseline saved for one-click undo',
          undoneText: 'Restored original launch date · Your personal notes kept intact',
          footerChecks: ['Zero date conflicts', 'Dependencies verified', 'Awaiting sign-off'],
        },
        {
          tab: 'Writing',
          breadcrumb: 'Agateon / Docs / Decision Memo',
          title: 'Annual Review & Decision Memo',
          meta: '8 figures cross-checked · Updated just now',
          sections: [
            {
              heading: '01. Figure Verification',
              body: 'Caught an outdated Q3 retention figure and prepared an updated citation matched against the signed ledger.',
            },
            {
              heading: '02. Margin Note Protection',
              body: 'All of your phrasing and inline annotations stay locked; proposed edits stay strictly inside approved blocks.',
            },
          ],
          boundaryTitle: 'Permission requested before replacing figures',
          boundaryBody: 'Updating 2 verified numbers only without rewriting your conclusions.',
          approvedText: 'Revision applied · Snapshot stored for clean rollback',
          undoneText: 'Reverted cleanly · Your own edits remain untouched',
          footerChecks: ['Numbers verified', 'Your notes protected', 'Ready to apply'],
        },
      ],
)

const currentDomain = computed(() => domains.value[activeDomain.value])

const copy = computed(() =>
  zh.value
    ? {
        h1a: '放心把工作交出去。',
        h1b: '',
        lead: '简单事自然聊完，复杂事平滑转为长期委托。你的要求不被悄悄改写，成果经核验再落盘，随时可撤回。',
        ctaForge: '探索 Forge',
        ctaAgateon: '了解 Agateon',
        approveBtn: '批准应用',
        undoBtn: '撤销',
        forgeChipTitle: 'forge · 开源仓库交付',
        forgeChipLine1: '$ forge check --repo main',
        forgeChipLine2: '✓ 测试与告警检查通过 · 0 阻塞项',
        forgeChipLine3: '✓ 独立复核通过 · 可安全合入',
        productsTitle: '两套独立产品',
        agateonState: '开放域协作',
        agateonDesc: '面向研究、规划、写作与复杂协作的通用 AI 伙伴：先给预览再落盘，撤销不覆盖你自己的修改。',
        agateonLink: '了解 Agateon →',
        forgeState: 'MIT 开源',
        forgeDesc: '面向软件仓库的持续自主研发工具：跨会话推进任务，换独立视角复核，跑通真实测试再合入主分支。',
        forgeLink: '查看 Forge 接入 →',
        forgeGithub: 'GitHub 源码 ↗',
        blogTitle: '工程实录',
        blogAll: '全部文章 →',
        copyIdle: '复制',
        copyDone: '已复制',
        copyFail: '复制失败',
      }
    : {
        h1a: 'Delegate work',
        h1b: 'you can actually trust.',
        lead: 'Handle everyday tasks in natural conversation, and upgrade complex work into verifiable delegation—your constraints stay intact, and every change is reversible.',
        ctaForge: 'Explore Forge',
        ctaAgateon: 'Explore Agateon',
        approveBtn: 'Approve',
        undoBtn: 'Undo',
        forgeChipTitle: 'forge · open-source repo delivery',
        forgeChipLine1: '$ forge check --repo main',
        forgeChipLine2: '✓ Tests & warning checks passed · 0 blockers',
        forgeChipLine3: '✓ Separate review passed · Ready to merge',
        productsTitle: 'Two focused products',
        agateonState: 'Open-Domain',
        agateonDesc: 'An open-domain AI work partner for research, planning, and writing—preview changes first and undo without losing your own edits.',
        agateonLink: 'Meet Agateon →',
        forgeState: 'MIT Open Source',
        forgeDesc: 'Autonomous delivery for software repositories—keeps goals moving across sessions, checks with a separate reviewer, and verifies real tests before merging.',
        forgeLink: 'Explore Forge →',
        forgeGithub: 'GitHub ↗',
        blogTitle: 'Engineering journal',
        blogAll: 'All articles →',
        copyIdle: 'Copy',
        copyDone: 'Copied',
        copyFail: 'Failed',
      },
)
</script>

<template>
  <main class="ag-page" data-page="home">
    <!-- HERO: Scheme B (Dark Asymmetric) / Scheme C (Light Warm Stone) -->
    <section class="ag-hero-v2">
      <div class="ag-wrap ag-hero-v2-grid">
        <div class="ag-hero-v2-left">
          <h1>
            <span>{{ copy.h1a }}</span>
            <span v-if="copy.h1b" class="ag-h1-accent">{{ copy.h1b }}</span>
          </h1>
          <p class="ag-lead-v2">{{ copy.lead }}</p>
          <div class="ag-actions">
            <a :href="withBase(`${prefix}/product`)" class="ag-btn ag-btn-primary">
              {{ copy.ctaAgateon }}
            </a>
            <a :href="withBase(`${prefix}/forge`)" class="ag-btn ag-btn-ghost">
              {{ copy.ctaForge }}
            </a>
          </div>
        </div>

        <div class="ag-hero-v2-stage">
          <!-- Foreground: Open-Domain Agateon Workspace -->
          <div class="ag-workspace">
            <div class="ag-ws-head">
              <span class="ag-ws-crumb">{{ currentDomain.breadcrumb }}</span>
              <div class="ag-ws-tabs" role="tablist">
                <button
                  v-for="(item, idx) in domains"
                  :key="item.tab"
                  type="button"
                  role="tab"
                  :aria-selected="activeDomain === idx"
                  class="ag-ws-tab"
                  :class="{ active: activeDomain === idx }"
                  @click="selectDomain(idx)"
                >
                  {{ item.tab }}
                </button>
              </div>
            </div>

            <Transition name="ag-panel" mode="out-in">
              <div :key="activeDomain" class="ag-ws-body">
                <div class="ag-ws-title">{{ currentDomain.title }}</div>
                <div class="ag-ws-meta">{{ currentDomain.meta }}</div>

                <div class="ag-ws-sections">
                  <div v-for="sec in currentDomain.sections" :key="sec.heading" class="ag-ws-sec">
                    <div class="ag-ws-sec-head">{{ sec.heading }}</div>
                    <p>{{ sec.body }}</p>
                  </div>
                </div>

                <!-- Interactive Human Boundary / Approval Bar -->
                <div
                  class="ag-ws-boundary"
                  :class="{
                    'is-approved': decisionState === 'approved',
                    'is-undone': decisionState === 'undone',
                  }"
                >
                  <div class="ag-ws-boundary-text">
                    <template v-if="decisionState === 'pending'">
                      <strong>{{ currentDomain.boundaryTitle }}</strong>
                      <span>{{ currentDomain.boundaryBody }}</span>
                    </template>
                    <template v-else-if="decisionState === 'approved'">
                      <strong>✓ {{ currentDomain.approvedText }}</strong>
                    </template>
                    <template v-else>
                      <strong>↺ {{ currentDomain.undoneText }}</strong>
                    </template>
                  </div>
                  <div class="ag-ws-boundary-actions">
                    <button
                      type="button"
                      class="ag-ws-approve"
                      :aria-pressed="decisionState === 'approved'"
                      @click="approveProposal"
                    >
                      {{ copy.approveBtn }}
                    </button>
                    <button
                      type="button"
                      class="ag-ws-undo"
                      :aria-pressed="decisionState === 'undone'"
                      @click="undoProposal"
                    >
                      {{ copy.undoBtn }}
                    </button>
                  </div>
                </div>

                <div class="ag-ws-checks">
                  <span v-for="(chk, cIdx) in currentDomain.footerChecks" :key="chk" :class="{ 'is-warn': cIdx === 2 && decisionState === 'pending' }">
                    {{ cIdx === 2 && decisionState === 'pending' ? '•' : '✓' }} {{ chk }}
                  </span>
                </div>
              </div>
            </Transition>
          </div>

          <!-- Tucked Lower-Right: Compact Forge CLI Card -->
          <div class="ag-forge-chip">
            <div class="ag-forge-chip-bar">{{ copy.forgeChipTitle }}</div>
            <div class="ag-forge-chip-body">
              <div class="ag-forge-chip-cmd">{{ copy.forgeChipLine1 }}</div>
              <div class="ag-forge-chip-ok">{{ copy.forgeChipLine2 }}</div>
              <div class="ag-forge-chip-ok">{{ copy.forgeChipLine3 }}</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- TWO PRODUCTS: Clean Hairline Split, Zero Bullet Soup -->
    <section class="ag-section-v2" data-reveal>
      <div class="ag-wrap">
        <h2 class="ag-h2-v2">{{ copy.productsTitle }}</h2>

        <div class="ag-split-v2">
          <article class="ag-product ag-product-v2">
            <div class="ag-product-v2-head">
              <h3>Agateon</h3>
              <span class="ag-product-v2-tag">{{ copy.agateonState }}</span>
            </div>
            <p class="ag-product-v2-desc">{{ copy.agateonDesc }}</p>
            <div class="ag-product-v2-links">
              <a :href="withBase(`${prefix}/product`)" class="ag-link-v2">{{ copy.agateonLink }}</a>
            </div>
          </article>

          <article class="ag-product ag-product-v2">
            <div class="ag-product-v2-head">
              <h3>Forge</h3>
              <span class="ag-product-v2-tag is-open">{{ copy.forgeState }}</span>
            </div>
            <p class="ag-product-v2-desc">{{ copy.forgeDesc }}</p>
            <div class="ag-cmd-v2">
              <code>$ {{ forgeCmd }}</code>
              <button
                type="button"
                class="ag-copy-btn"
                :data-copy-state="copyState"
                @click="copyCmd"
              >
                {{
                  copyState === 'copied'
                    ? copy.copyDone
                    : copyState === 'failed'
                      ? copy.copyFail
                      : copy.copyIdle
                }}
              </button>
            </div>
            <div class="ag-product-v2-links">
              <a :href="withBase(`${prefix}/forge`)" class="ag-link-v2">{{ copy.forgeLink }}</a>
              <a href="https://github.com/agateon/forge" target="_blank" rel="noopener" class="ag-link-v2 is-muted">
                {{ copy.forgeGithub }}
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- ENGINEERING JOURNAL: Minimal Editorial List -->
    <section class="ag-section-v2" data-reveal>
      <div class="ag-wrap">
        <div class="ag-journal-head-v2">
          <h2 class="ag-h2-v2">{{ copy.blogTitle }}</h2>
          <a :href="withBase(`${prefix}/blog/`)" class="ag-link-v2">{{ copy.blogAll }}</a>
        </div>

        <div class="ag-journal-v2">
          <a
            v-for="post in posts"
            :key="post.url"
            :href="withBase(post.url)"
            class="ag-journal-row-v2"
          >
            <span class="ag-journal-date-v2">{{ post.date }}</span>
            <span class="ag-journal-title-v2">{{ post.title }}</span>
            <span class="ag-journal-arrow-v2" aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  </main>
</template>
