<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { data as enPosts } from '../../blog.data'
import { data as zhPosts } from '../../zh-blog.data'
import type { BlogPillar } from '../../posts'

const { localeIndex } = useData()
const zh = computed(() => localeIndex.value === 'zh')
const allPosts = computed(() => (zh.value ? zhPosts : enPosts))

const activePillar = ref<'all' | BlogPillar>('all')

const pillars = computed(() =>
  zh.value
    ? [
        { id: 'all' as const, label: '全部' },
        { id: 'product' as const, label: '产品与协作' },
        { id: 'architecture' as const, label: '架构与验证' },
        { id: 'protocol' as const, label: '开源协议' },
        { id: 'engineering' as const, label: '工程实践' },
      ]
    : [
        { id: 'all' as const, label: 'All' },
        { id: 'product' as const, label: 'Product' },
        { id: 'architecture' as const, label: 'Architecture' },
        { id: 'protocol' as const, label: 'Protocol' },
        { id: 'engineering' as const, label: 'Engineering' },
      ],
)

const pillarLabels = computed<Record<BlogPillar, string>>(() =>
  zh.value
    ? {
        product: '产品与协作',
        architecture: '架构与验证',
        protocol: '开源协议',
        engineering: '工程实践',
      }
    : {
        product: 'Product',
        architecture: 'Architecture',
        protocol: 'Protocol',
        engineering: 'Engineering',
      },
)

const filteredPosts = computed(() => {
  if (activePillar.value === 'all') return allPosts.value
  return allPosts.value.filter((p) => p.pillar === activePillar.value)
})

const featuredPost = computed(() => filteredPosts.value[0] || null)
const gridPosts = computed(() => filteredPosts.value.slice(1, 7))
const archivePosts = computed(() => filteredPosts.value.slice(7))

const copy = computed(() =>
  zh.value
    ? {
        kicker: 'JOURNAL & NOTES',
        title: '博客',
        sub: '关于人机协作、验证门禁与开源工程的长期笔记',
        readMore: '阅读全文 →',
        minUnit: '分钟阅读',
        legacy: '历史归档',
        archiveTitle: '更多归档',
        empty: '该分类下暂无文章。',
      }
    : {
        kicker: 'JOURNAL & NOTES',
        title: 'Blog',
        sub: 'Field notes on trustworthy human-AI collaboration, verification gates, and Git-native engineering.',
        readMore: 'Read article →',
        minUnit: 'min read',
        legacy: 'Legacy Archive',
        archiveTitle: 'Earlier notes',
        empty: 'No posts in this category yet.',
      },
)
</script>

<template>
  <section class="ag-blog-index">
    <header class="ag-blog-hero">
      <div class="ag-blog-kicker">{{ copy.kicker }}</div>
      <h1 class="ag-blog-h1">{{ copy.title }}</h1>
      <p class="ag-blog-sub">{{ copy.sub }}</p>
    </header>

    <div class="ag-blog-toolbar">
      <div class="ag-blog-filters" role="tablist" aria-label="Blog category filter">
        <button
          v-for="item in pillars"
          :key="item.id"
          type="button"
          role="tab"
          :aria-selected="activePillar === item.id"
          class="ag-blog-pill"
          :class="{ active: activePillar === item.id }"
          @click="activePillar = item.id"
        >
          {{ item.label }}
        </button>
      </div>
      <div class="ag-blog-count">{{ filteredPosts.length }} {{ zh ? '篇笔记' : 'entries' }}</div>
    </div>

    <p v-if="!featuredPost" class="ag-blog-empty">{{ copy.empty }}</p>

    <!-- Featured Split Card (50/50 Cover + Editorial Copy, matching Mockup 05) -->
    <a
      v-if="featuredPost"
      :href="withBase(featuredPost.url)"
      class="ag-blog-featured"
    >
      <div class="ag-blog-featured-media" :class="{ 'has-dark-cover': Boolean(featuredPost.coverDark) }">
        <img
          v-if="featuredPost.cover"
          :src="withBase(featuredPost.cover)"
          :alt="featuredPost.title"
          :class="{ 'ag-img-light': Boolean(featuredPost.coverDark) }"
          loading="eager"
        />
        <img
          v-if="featuredPost.coverDark"
          :src="withBase(featuredPost.coverDark)"
          :alt="featuredPost.title"
          class="ag-img-dark"
          loading="eager"
        />
      </div>
      <div class="ag-blog-featured-body">
        <div class="ag-blog-meta-line">
          <span class="ag-blog-cat">{{ pillarLabels[featuredPost.pillar] }}</span>
          <span aria-hidden="true">·</span>
          <span>{{ featuredPost.date }}</span>
          <template v-if="featuredPost.readingMinutes">
            <span aria-hidden="true">·</span>
            <span>{{ featuredPost.readingMinutes }} {{ copy.minUnit }}</span>
          </template>
          <span v-if="featuredPost.isLegacy" class="ag-blog-legacy-badge">{{ copy.legacy }}</span>
        </div>
        <h2 class="ag-blog-featured-title">{{ featuredPost.title }}</h2>
        <p v-if="featuredPost.description" class="ag-blog-featured-desc">{{ featuredPost.description }}</p>
        <span class="ag-blog-read-link">{{ copy.readMore }}</span>
      </div>
    </a>

    <!-- 3-Column Editorial Visual Cover Grid (matching Mockup 05) -->
    <div v-if="gridPosts.length" class="ag-blog-grid">
      <a
        v-for="post in gridPosts"
        :key="post.url"
        :href="withBase(post.url)"
        class="ag-blog-card"
      >
        <div class="ag-blog-card-media" :class="{ 'has-dark-cover': Boolean(post.coverDark) }">
          <img
            v-if="post.cover"
            :src="withBase(post.cover)"
            :alt="post.title"
            :class="{ 'ag-img-light': Boolean(post.coverDark) }"
            loading="lazy"
          />
          <img
            v-if="post.coverDark"
            :src="withBase(post.coverDark)"
            :alt="post.title"
            class="ag-img-dark"
            loading="lazy"
          />
        </div>
        <div class="ag-blog-card-body">
          <div class="ag-blog-meta-line">
            <span class="ag-blog-cat">{{ pillarLabels[post.pillar] }}</span>
            <span aria-hidden="true">·</span>
            <span>{{ post.date }}</span>
            <template v-if="post.readingMinutes">
              <span aria-hidden="true">·</span>
              <span>{{ post.readingMinutes }} {{ copy.minUnit }}</span>
            </template>
          </div>
          <h3 class="ag-blog-card-title">{{ post.title }}</h3>
          <p v-if="post.description" class="ag-blog-card-desc">{{ post.description }}</p>
          <span class="ag-blog-read-link">{{ copy.readMore }}</span>
        </div>
      </a>
    </div>

    <!-- Clean Hairline Archive Ledger for Older Posts -->
    <div v-if="archivePosts.length" class="ag-blog-archive">
      <h2 class="ag-blog-archive-head">{{ copy.archiveTitle }}</h2>
      <a
        v-for="post in archivePosts"
        :key="post.url"
        :href="withBase(post.url)"
        class="ag-blog-row"
      >
        <span class="ag-blog-row-date">{{ post.date }}</span>
        <span class="ag-blog-row-cat">{{ pillarLabels[post.pillar] }}</span>
        <span class="ag-blog-row-title">{{ post.title }}</span>
        <span class="ag-blog-row-arrow" aria-hidden="true">↗</span>
      </a>
    </div>
  </section>
</template>
