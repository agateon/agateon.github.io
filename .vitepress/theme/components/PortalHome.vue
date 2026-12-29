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
          num: '01',
          tab: '摘要与目标',
          breadcrumb: '战略规划 / 市场进入',
          title: 'Q4 市场进入策略与预算方案',
          badge: '已核验 3/3 约束',
          constraint: '锁定约束 · 总预算 ≤ ¥1,250,000 · 保留 20% 研发预备金',
          summary: '聚焦亚太核心区域 SaaS 渗透，目标 Q4 新增 ARR ¥4.2M',
          metric: '¥1,250,000',
          segments: [45, 35, 20],
          legend: ['市场推广 45%', '渠道合作 35%', '研发预备 20%'],
          checks: ['预算总额未超上限', '研发预备 20% 已按原始要求锁定'],
          footerNote: '写入后可随时一键撤回',
          approvedText: '已写入工作区 · 快照已归档，可随时一键撤回',
          undoneText: '已安全撤回 AI 改动 · 你的手工批注完整保留',
        },
        {
          num: '02',
          tab: '渠道路径',
          breadcrumb: '战略规划 / 渠道扩张',
          title: '区域合作伙伴与直销分工',
          badge: '已核验 3/3 约束',
          constraint: '锁定约束 · 直销占比 ≥ 55% · 合规审查零跳过',
          summary: '优先复用 6 家认证区域伙伴覆盖制造业客户，直销团队聚焦头部标杆。',
          metric: '6 认证渠道',
          segments: [55, 30, 15],
          legend: ['头部直销 55%', '认证伙伴 30%', '联合活动 15%'],
          checks: ['6 份伙伴资质已交叉核验', '合规条款未擅自放宽'],
          footerNote: '写入后可随时一键撤回',
          approvedText: '已更新渠道矩阵 · 原文基线已保存',
          undoneText: '已恢复原渠道分配 · 外部编辑未受影响',
        },
        {
          num: '03',
          tab: '预算分配',
          breadcrumb: '战略规划 / 财务边界',
          title: '分阶段拨付与风险缓冲表',
          badge: '已核验 3/3 约束',
          constraint: '锁定约束 · 单月峰值 ≤ ¥450,000 · 预备金不可挪用',
          summary: '按 M1 试点、M2 放量、M3 复盘三阶段拨付，超出阈值自动挂起等待拍板。',
          metric: '¥250,000 预备',
          segments: [38, 42, 20],
          legend: ['M1 试点 38%', 'M2 放量 42%', '锁定预备金 20%'],
          checks: ['单月现金流峰值在授权线内', '预备金硬边界已控制面锁死'],
          footerNote: '写入后可随时一键撤回',
          approvedText: '已落盘预算表 · 支持无损回退',
          undoneText: '已撤销预算调整 · 手工批注完好无损',
        },
        {
          num: '04',
          tab: '执行里程碑',
          breadcrumb: '战略规划 / 交付排期',
          title: 'Q4 关键节点与验收门禁',
          badge: '已核验 3/3 约束',
          constraint: '锁定约束 · 法务验收不少于 4 个工作日 · 零静默改期',
          summary: '将 6 周串行流程拆为双轨并行，关键路径压缩至 3.5 周并保留完整复核窗。',
          metric: '3.5 周路径',
          segments: [40, 40, 20],
          legend: ['调研定稿 40%', '试点上线 40%', '独立验收 20%'],
          checks: ['3 组跨团队依赖零冲突', '对外发布日期改动需人类确认'],
          footerNote: '写入后可随时一键撤回',
          approvedText: '已同步里程碑排期 · 随时可撤回',
          undoneText: '已回退至原排期 · 你的备注未受影响',
        },
      ]
    : [
        {
          num: '01',
          tab: 'Overview',
          breadcrumb: 'Strategy / Market Entry',
          title: 'Q4 Market Entry & Budget Brief',
          badge: '3/3 Constraints Verified',
          constraint: 'Locked constraints · Budget ≤ $1.25M · Keep 20% R&D reserve',
          summary: 'Focus on APAC SaaS expansion; target $4.2M net-new ARR in Q4.',
          metric: '$1,250,000',
          segments: [45, 35, 20],
          legend: ['GTM 45%', 'Channels 35%', 'R&D Reserve 20%'],
          checks: ['Total budget within $1.25M cap', '20% R&D reserve locked to your request'],
          footerNote: 'Reversible anytime after apply',
          approvedText: 'Applied with snapshot · One-click undo ready anytime',
          undoneText: 'Reverted AI changes cleanly · Your manual edits stayed intact',
        },
        {
          num: '02',
          tab: 'Channels',
          breadcrumb: 'Strategy / Distribution',
          title: 'Regional Partners & Direct Sales Split',
          badge: '3/3 Constraints Verified',
          constraint: 'Locked constraints · Direct ≥ 55% · Zero unvetted partners',
          summary: 'Route mid-market accounts through 6 verified regional partners while keeping enterprise direct.',
          metric: '6 Verified Partners',
          segments: [55, 30, 15],
          legend: ['Enterprise Direct 55%', 'Certified Partners 30%', 'Co-Marketing 15%'],
          checks: ['All 6 partner credentials cross-checked', 'Compliance rules preserved intact'],
          footerNote: 'Reversible anytime after apply',
          approvedText: 'Channel plan applied · Baseline snapshot archived',
          undoneText: 'Restored original split · External notes preserved',
        },
        {
          num: '03',
          tab: 'Budget',
          breadcrumb: 'Strategy / Financial Guardrails',
          title: 'Phased Allocation & Risk Reserve',
          badge: '3/3 Constraints Verified',
          constraint: 'Locked constraints · Monthly cap ≤ $450k · Reserve sealed',
          summary: 'Release funds across pilot, scale, and review milestones; pause automatically before crossing caps.',
          metric: '$250,000 Reserve',
          segments: [38, 42, 20],
          legend: ['Pilot 38%', 'Scale 42%', 'Sealed Reserve 20%'],
          checks: ['Monthly burn stays inside approved ceiling', 'Reserve constraint sealed by control plane'],
          footerNote: 'Reversible anytime after apply',
          approvedText: 'Budget sheet updated · Clean rollback available',
          undoneText: 'Reverted budget draft · Manual annotations untouched',
        },
        {
          num: '04',
          tab: 'Timeline',
          breadcrumb: 'Strategy / Delivery Schedule',
          title: 'Q4 Milestones & Verification Gates',
          badge: '3/3 Constraints Verified',
          constraint: 'Locked constraints · 4-day legal buffer · No silent date shifts',
          summary: 'Parallelize research and pilot tracks to cut critical path to 3.5 weeks without shrinking review.',
          metric: '3.5 Weeks Path',
          segments: [40, 40, 20],
          legend: ['Research 40%', 'Pilot Rollout 40%', 'Independent Review 20%'],
          checks: ['Zero cross-team dependency conflicts', 'Launch date changes require explicit sign-off'],
          footerNote: 'Reversible anytime after apply',
          approvedText: 'Milestones synced · Previous baseline stored',
          undoneText: 'Restored original dates · Personal notes intact',
        },
      ],
)

const currentDomain = computed(() => domains.value[activeDomain.value])

const copy = computed(() =>
  zh.value
    ? {
        h1a: '放心把工作',
        h1b: '交出去。',
        lead: '简单事自然聊完，复杂事平滑转为长期委托。你的要求不被悄悄改写，成果经核验再落盘，随时可撤回。',
        ctaAgateon: '查看产品工作台',
        ctaForge: 'Forge 开源协议 →',
        approveBtn: '确认写入工作区',
        undoBtn: '查看变更 / 撤回',
        forgeCardTitle: 'Agateon Forge · MIT 开源',
        forgeCardSub: 'Git 原生自主软件工程协议',
        forgeCardLink: '查看仓库 ↗',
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
        ctaAgateon: 'See How It Works',
        ctaForge: 'Explore Forge (MIT) →',
        approveBtn: 'Apply to Workspace',
        undoBtn: 'Review / Undo',
        forgeCardTitle: 'Agateon Forge · MIT Open Source',
        forgeCardSub: 'Git-native autonomous engineering protocol',
        forgeCardLink: 'GitHub ↗',
        productsTitle: 'Two focused products',
        agateonState: 'Open-Domain',
        agateonDesc: 'An open-domain AI work partner for research, planning, and writing—preview changes first and undo without losing your own edits.',
        agateonLink: 'Explore Agateon →',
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
    <!-- HERO: Faithful to 01-home-dark-zh & 02-home-light-en -->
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
          <!-- Elevated macOS-style Agateon Delegation Workbench -->
          <div class="ag-workspace ag-wb-v3">
            <div class="ag-wb-chrome">
              <div class="ag-wb-dots" aria-hidden="true"><span></span><span></span><span></span></div>
            </div>

            <div class="ag-wb-header">
              <div>
                <div class="ag-wb-crumb">{{ currentDomain.breadcrumb }}</div>
                <div class="ag-ws-title ag-wb-title">{{ currentDomain.title }}</div>
              </div>
              <span class="ag-wb-pill">
                <span class="ag-wb-pill-dot" aria-hidden="true"></span>
                {{ currentDomain.badge }}
              </span>
            </div>

            <div class="ag-wb-split">
              <nav class="ag-wb-rail" role="tablist" aria-label="Workspace sections">
                <button
                  v-for="(item, idx) in domains"
                  :key="item.num"
                  type="button"
                  role="tab"
                  :aria-selected="activeDomain === idx"
                  class="ag-ws-tab ag-wb-tab"
                  :class="{ active: activeDomain === idx }"
                  @click="selectDomain(idx)"
                >
                  <span class="ag-wb-tab-num">{{ item.num }}</span>
                  <span>{{ item.tab }}</span>
                </button>
              </nav>

              <Transition name="ag-panel" mode="out-in">
                <div :key="activeDomain" class="ag-wb-canvas">
                  <div class="ag-wb-constraint">
                    <svg class="ag-wb-lock" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                      <rect x="3" y="7" width="10" height="7" rx="1.8" stroke="currentColor" stroke-width="1.4" />
                      <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" />
                    </svg>
                    <span>{{ currentDomain.constraint }}</span>
                  </div>

                  <p class="ag-wb-summary">{{ currentDomain.summary }}</p>

                  <div class="ag-wb-metric-card">
                    <div class="ag-wb-metric-val">{{ currentDomain.metric }}</div>
                    <div class="ag-wb-bar" aria-hidden="true">
                      <span class="ag-wb-seg seg-1" :style="{ flex: currentDomain.segments[0] }"></span>
                      <span class="ag-wb-seg seg-2" :style="{ flex: currentDomain.segments[1] }"></span>
                      <span class="ag-wb-seg seg-3" :style="{ flex: currentDomain.segments[2] }"></span>
                    </div>
                    <div class="ag-wb-legend">
                      <span v-for="item in currentDomain.legend" :key="item" class="ag-wb-legend-item">{{ item }}</span>
                    </div>
                  </div>

                  <ul class="ag-wb-checks">
                    <li v-for="chk in currentDomain.checks" :key="chk">
                      <span class="ag-wb-chk-icon" aria-hidden="true">✓</span>
                      <span>{{ chk }}</span>
                    </li>
                  </ul>
                </div>
              </Transition>
            </div>

            <div
              class="ag-wb-footer"
              :class="{
                'is-approved': decisionState === 'approved',
                'is-undone': decisionState === 'undone',
              }"
            >
              <span class="ag-wb-foot-note">
                <template v-if="decisionState === 'pending'">{{ currentDomain.footerNote }}</template>
                <template v-else-if="decisionState === 'approved'">✓ {{ currentDomain.approvedText }}</template>
                <template v-else>↺ {{ currentDomain.undoneText }}</template>
              </span>
              <div class="ag-wb-foot-actions">
                <button
                  type="button"
                  class="ag-ws-undo ag-wb-btn-sec"
                  :aria-pressed="decisionState === 'undone'"
                  @click="undoProposal"
                >
                  {{ copy.undoBtn }}
                </button>
                <button
                  type="button"
                  class="ag-ws-approve ag-wb-btn-pri"
                  :aria-pressed="decisionState === 'approved'"
                  @click="approveProposal"
                >
                  {{ copy.approveBtn }}
                </button>
              </div>
            </div>
          </div>

          <!-- Directly Below Workbench: Clean Full-Width Sibling Forge Bar -->
          <a href="https://github.com/agateon/forge" target="_blank" rel="noopener noreferrer" class="ag-forge-sibling-bar">
            <div class="ag-forge-sibling-left">
              <svg class="ag-forge-sibling-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle cx="6" cy="6" r="2.5" stroke="currentColor" stroke-width="1.8" />
                <circle cx="18" cy="8" r="2.5" stroke="currentColor" stroke-width="1.8" />
                <circle cx="6" cy="18" r="2.5" stroke="currentColor" stroke-width="1.8" />
                <path d="M6 8.5v7M18 10.5c0 3.5-2.5 5-6 5H8.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" />
              </svg>
              <div>
                <div class="ag-forge-sibling-title">{{ copy.forgeCardTitle }}</div>
                <div class="ag-forge-sibling-sub">{{ copy.forgeCardSub }}</div>
              </div>
            </div>
            <span class="ag-forge-sibling-link">{{ copy.forgeCardLink }}</span>
          </a>
        </div>
      </div>
    </section>

    <!-- TWO PRODUCTS: Clean Hairline Split -->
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
