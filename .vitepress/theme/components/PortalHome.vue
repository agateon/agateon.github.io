<script setup lang="ts">
import { computed } from 'vue'
import { useData, withBase } from 'vitepress'
import { data as enPosts } from '../../blog.data'
import { data as zhPosts } from '../../zh-blog.data'
const { localeIndex } = useData()
const zh = computed(() => localeIndex.value === 'zh')
const prefix = computed(() => zh.value ? '/zh' : '')
const latest = computed(() => (zh.value ? zhPosts : enPosts)[0])
const copy = computed(() => zh.value ? {
  eyebrow: 'AGATEON / 独立工程研究',
  line1: '让 AI 工作，', line2: '让成果可信。',
  intro: '从人的真实目标出发，让智能、工具与工程机制协同工作。把注意力留给真正需要人的决定。',
  explore: '了解 Agateon', forge: '探索 Forge',
  diagram: '工程理念示意 · 非产品界面',
  intent: '目标与授权', work: '智能与执行', evidence: '观察与验证', outcome: '可信成果',
  products: '两种产品，共同理念', productIntro: '面向人的智能协作，面向仓库的自主工程。各自独立，彼此促进。',
  aStatus: '私有研发中', aTitle: '让复杂委托更自然', aBody: 'Agateon 围绕用户目标组织智能协作与原生 Harness，追求更少的人工协调和更可靠的成果。尚未公开发布。',
  aLink: '了解 Agateon', fStatus: 'MIT 开源 · 已发布', fTitle: '让自主研发可持续', fBody: 'Forge 为软件仓库提供目标驱动、可恢复、可验证的工程协议与确定性工具。复用已有智能资源，而非替代它们。',
  fLink: '探索 Forge', principles: '我们相信', p1: '目标优先', d1: '不是完成更多步骤，而是解决真正的问题。', p2: '证据优先', d2: '运行成功不等于成果合格。', p3: '人的注意力优先', d3: '自动处理可自动化的事务，必要时才请人决定。',
  research: '研究不是承诺，而是验证。', researchBody: '从工程反例、真实运行与独立评价中学习。公开研究保留其证据边界；尚未交付的能力不会被包装成现有功能。', researchLink: '研究与历史', journal: '工程实录', all: '全部文章', read: '阅读全文'
} : {
  eyebrow: 'AGATEON / INDEPENDENT ENGINEERING',
  line1: 'AI at work.', line2: 'Work you can trust.',
  intro: 'Start with human intent. Bring intelligence, tools and engineering together. Keep human attention for decisions that matter.',
  explore: 'Discover Agateon', forge: 'Explore Forge',
  diagram: 'Engineering philosophy · conceptual illustration',
  intent: 'Intent & authority', work: 'Intelligence & action', evidence: 'Observe & verify', outcome: 'Trusted outcome',
  products: 'Two products. One conviction.', productIntro: 'Collaboration for people. Autonomous engineering for repositories. Independent products, a shared purpose.',
  aStatus: 'Private development', aTitle: 'Delegate with confidence', aBody: 'Agateon brings native harnesses and intelligent collaboration around your goals, aiming for less manual coordination and more reliable outcomes. Not publicly released.',
  aLink: 'About Agateon', fStatus: 'Released · MIT open source', fTitle: 'Engineering that continues', fBody: 'Forge gives software repositories a goal-driven, resumable, verifiable engineering protocol and deterministic tools. Build on the intelligence you already use.',
  fLink: 'Discover Forge', principles: 'What we believe', p1: 'Goals before steps', d1: 'Solve the real problem, not just complete a checklist.', p2: 'Evidence before claims', d2: 'A successful run is not necessarily a successful outcome.', p3: 'Attention is precious', d3: 'Automate routine coordination; involve people where it matters.',
  research: 'Research is a practice, not a promise.', researchBody: 'We learn from counterexamples, real execution and independent evaluation. Research is explicit about its limits; unshipped capabilities are not presented as available.', researchLink: 'Research & lineage', journal: 'Engineering journal', all: 'All articles', read: 'Read article'
})
</script>
<template>
  <main class="ag-home">
    <section class="ag-hero">
      <div class="ag-wrap ag-hero-grid">
        <div>
          <p class="ag-kicker">{{ copy.eyebrow }}</p>
          <h1>{{ copy.line1 }}<br><span>{{ copy.line2 }}</span></h1>
          <p class="ag-lead">{{ copy.intro }}</p>
          <div class="ag-actions"><a class="ag-button primary" :href="prefix + '/product'">{{ copy.explore }} ↗</a><a class="ag-button secondary" :href="prefix + '/forge'">{{ copy.forge }} →</a></div>
        </div>
        <figure class="ag-figure">
          <svg viewBox="0 0 440 342" role="img" :aria-label="copy.diagram">
            <defs><pattern id="ag-grid" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#647b70" stroke-opacity=".19"/></pattern></defs>
            <rect x="1" y="1" width="438" height="340" rx="10" fill="#14241f" stroke="#42594d"/>
            <rect x="14" y="14" width="412" height="314" rx="4" fill="url(#ag-grid)"/>
            <path d="M220 57V91M220 132V164M220 208V248" stroke="#79b49b" stroke-width="1.7" stroke-dasharray="3 5"/>
            <path d="M220 152H75V185H126M220 152H365V185H314" stroke="#537c69" fill="none" stroke-width="1.2"/>
            <rect x="129" y="25" width="182" height="34" rx="4" fill="#243a30" stroke="#547563"/>
            <text x="220" y="46" text-anchor="middle" fill="#e2eae1" font-size="12">{{ copy.intent }}</text>
            <rect x="105" y="90" width="230" height="44" rx="5" fill="#253c33" stroke="#6a8b7b"/>
            <text x="220" y="116" text-anchor="middle" fill="#e2eae1" font-size="13">{{ copy.work }}</text>
            <circle cx="75" cy="185" r="13" fill="#233b32" stroke="#7a9b89"/><path d="M70 185h10M75 180v10" stroke="#a8c9b9"/>
            <circle cx="365" cy="185" r="13" fill="#233b32" stroke="#7a9b89"/><path d="m360 185 3 3 6-6" stroke="#a8c9b9" fill="none"/>
            <rect x="126" y="164" width="188" height="45" rx="4" fill="#1b392e" stroke="#54c99c" stroke-width="1.8"/>
            <text x="220" y="191" text-anchor="middle" fill="#b5e9d3" font-size="13">{{ copy.evidence }}</text>
            <path d="M165 250V310M275 250V310M165 250H275" stroke="#dbede4" stroke-width="9" fill="none"/>
            <path d="m183 278 21 18 47-44" stroke="#4cc393" stroke-width="8" fill="none" stroke-linecap="square"/>
            <text x="220" y="325" text-anchor="middle" fill="#b5e9d3" font-size="11">{{ copy.outcome }}</text>
          </svg>
          <figcaption>{{ copy.diagram }}</figcaption>
        </figure>
      </div>
    </section>
    <section class="ag-wrap ag-section">
      <p class="ag-kicker">01 / PRODUCTS</p><h2>{{ copy.products }}</h2><p class="ag-sub">{{ copy.productIntro }}</p>
      <div class="ag-products">
        <article class="ag-product"><div class="ag-product-top"><span>AGATEON</span><span class="ag-status">{{ copy.aStatus }}</span></div><div class="ag-art ag-art-a" aria-hidden="true"><svg viewBox="0 0 440 150"><g fill="none" stroke="currentColor" stroke-width="1.1"><path d="M80 75H157M283 75H360M220 47V24M220 103V126"/><circle cx="220" cy="75" r="64" stroke-dasharray="2 5"/><rect x="157" y="47" width="126" height="56" rx="8"/><circle cx="66" cy="75" r="14"/><circle cx="374" cy="75" r="14"/><circle cx="220" cy="18" r="6"/><circle cx="220" cy="132" r="6"/><path d="M175 64h42m-42 12h86m-86 12h60"/></g><circle cx="66" cy="75" r="5" fill="currentColor"/><path d="m368 75 4 4 8-9" stroke="currentColor" stroke-width="2" fill="none"/></svg></div><h3>{{ copy.aTitle }}</h3><p>{{ copy.aBody }}</p><a :href="prefix + '/product'">{{ copy.aLink }} →</a></article>
        <article class="ag-product"><div class="ag-product-top"><span>FORGE</span><span class="ag-status">{{ copy.fStatus }}</span></div><div class="ag-art ag-art-f" aria-hidden="true"><svg viewBox="0 0 440 150"><g fill="none" stroke="currentColor" stroke-width="1.2"><path d="M38 75H402M113 75V36H280V75M195 75V114H335V75"/><circle cx="38" cy="75" r="6"/><circle cx="113" cy="75" r="6"/><circle cx="195" cy="75" r="6"/><circle cx="280" cy="75" r="6"/><circle cx="335" cy="75" r="6"/><circle cx="402" cy="75" r="10"/><rect x="175" y="24" width="43" height="24" rx="3" fill="#192b23"/><rect x="250" y="102" width="43" height="24" rx="3" fill="#192b23"/><path d="m187 36 5 5 12-11m58 84 5 5 12-11m119-44 3 3 6-7" stroke-width="2"/></g></svg></div><h3>{{ copy.fTitle }}</h3><p>{{ copy.fBody }}</p><a :href="prefix + '/forge'">{{ copy.fLink }} →</a></article>
      </div>
    </section>
    <section class="ag-principles"><div class="ag-wrap ag-section"><p class="ag-kicker">02 / PRINCIPLES</p><h2>{{ copy.principles }}</h2><div class="ag-three"><div v-for="(p,i) in [[copy.p1,copy.d1],[copy.p2,copy.d2],[copy.p3,copy.d3]]" :key="i"><span class="ag-number">0{{ i+1 }}</span><h3>{{ p[0] }}</h3><p>{{ p[1] }}</p></div></div></div></section>
    <section class="ag-wrap ag-section ag-research"><div><p class="ag-kicker">03 / RESEARCH</p><h2>{{ copy.research }}</h2><p class="ag-sub">{{ copy.researchBody }}</p></div><a class="ag-button secondary" :href="prefix + '/research'">{{ copy.researchLink }} →</a></section>
    <section class="ag-wrap ag-section ag-journal"><div class="ag-section-head"><div><p class="ag-kicker">04 / JOURNAL</p><h2>{{ copy.journal }}</h2></div><a :href="prefix + '/blog/'">{{ copy.all }} →</a></div><a v-if="latest" class="ag-article" :href="withBase(latest.url)"><img v-if="latest.cover" :src="withBase(latest.cover)" alt=""><div><p class="ag-kicker">{{ latest.date }} · {{ latest.readingMinutes }} min</p><h3>{{ latest.title }}</h3><p>{{ latest.description }}</p><span>{{ copy.read }} →</span></div></a></section>
  </main>
</template>
