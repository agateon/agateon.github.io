<script setup lang="ts">
import { computed, ref } from 'vue'
import { useData, withBase } from 'vitepress'
import { data as enPosts } from '../../blog.data'
import { data as zhPosts } from '../../zh-blog.data'
import type { BlogPillar, Post } from '../../posts'

const { localeIndex } = useData()
const zh = computed(() => localeIndex.value === 'zh')
const allPosts = computed<Post[]>(() => (zh.value ? zhPosts : enPosts))

const activePillar = ref<'all' | BlogPillar>('all')

const pillarLabels = computed<Record<'all' | BlogPillar, string>>(() =>
  zh.value
    ? {
        all: '全部',
        product: '产品与协作',
        architecture: '架构与验证',
        protocol: '开源协议',
        engineering: '工程实践',
      }
    : {
        all: 'All',
        product: 'Product & Collaboration',
        architecture: 'Architecture & Gates',
        protocol: 'Open Protocol',
        engineering: 'Engineering',
      },
)

const pillarOrder: Array<'all' | BlogPillar> = [
  'all',
  'product',
  'architecture',
  'protocol',
  'engineering',
]

function countFor(p: 'all' | BlogPillar): number {
  if (p === 'all') return allPosts.value.length
  return allPosts.value.filter((item) => item.pillar === p).length
}

const filteredPosts = computed<Post[]>(() => {
  if (activePillar.value === 'all') return allPosts.value
  return allPosts.value.filter((p) => p.pillar === activePillar.value)
})

const featured = computed<Post | null>(() => filteredPosts.value[0] ?? null)

const groupedArchive = computed<Array<[string, Post[]]>>(() => {
  const rest = filteredPosts.value.slice(1)
  const groups: Array<[string, Post[]]> = []
  for (const p of rest) {
    const year = p.date.slice(0, 4)
    const found = groups.find((g) => g[0] === year)
    if (found) found[1].push(p)
    else groups.push([year, [p]])
  }
  return groups
})
</script>

<template>
  <div class="ag-blog-index">
    <header class="ag-blog-masthead">
      <p class="ag-blog-eyebrow">JOURNAL &amp; NOTES</p>
      <h1 class="ag-blog-title">{{ zh ? '博客' : 'Blog' }}</h1>
      <p class="ag-blog-sub">
        {{
          zh
            ? '关于人机协作、独立验证门禁与开源工程协议的长期笔记。'
            : 'Long-form notes on verifiable human-AI collaboration, independent gates, and open-source engineering protocols.'
        }}
      </p>

      <div class="ag-blog-controls">
        <div class="ag-pillar-bar" role="tablist" :aria-label="zh ? '按主题筛选' : 'Filter by pillar'">
          <button
            v-for="p in pillarOrder"
            :key="p"
            type="button"
            role="tab"
            :aria-selected="activePillar === p"
            class="ag-pillar-pill"
            :class="{ active: activePillar === p }"
            @click="activePillar = p"
          >
            <span>{{ pillarLabels[p] }}</span>
            <span class="ag-pillar-count">{{ countFor(p) }}</span>
          </button>
        </div>
      </div>
    </header>

    <a v-if="featured" class="ag-featured-card" :href="withBase(featured.url)">
      <div v-if="featured.cover" class="ag-featured-media">
        <img :src="withBase(featured.cover)" :alt="featured.title" loading="eager" />
      </div>
      <div class="ag-featured-body">
        <p class="ag-featured-meta">
          <span class="ag-meta-pillar">{{ pillarLabels[featured.pillar] }}</span>
          <span class="ag-meta-dot">·</span>
          <span>{{ featured.date }}</span>
          <span v-if="featured.readingMinutes" class="ag-meta-dot">·</span>
          <span v-if="featured.readingMinutes">
            {{ zh ? `${featured.readingMinutes} 分钟阅读` : `${featured.readingMinutes} min read` }}
          </span>
        </p>
        <h2 class="ag-featured-title">{{ featured.title }}</h2>
        <p v-if="featured.description" class="ag-featured-desc">{{ featured.description }}</p>
        <span class="ag-featured-cta">{{ zh ? '阅读全文 →' : 'Read article →' }}</span>
      </div>
    </a>

    <section v-for="[year, list] in groupedArchive" :key="year" class="ag-archive-group">
      <div class="ag-archive-year">{{ year }}</div>
      <ul class="ag-ledger-list">
        <li v-for="post in list" :key="post.url" class="ag-ledger-item">
          <a class="ag-ledger-link" :href="withBase(post.url)">
            <span class="ag-ledger-date">{{ post.date.slice(5) }}</span>
            <span class="ag-ledger-main">
              <span class="ag-ledger-title">{{ post.title }}</span>
              <span v-if="post.description" class="ag-ledger-desc">{{ post.description }}</span>
            </span>
            <span class="ag-ledger-pillar">{{ pillarLabels[post.pillar] }}</span>
            <span class="ag-ledger-min">
              {{ zh ? `${post.readingMinutes ?? 3} 分钟` : `${post.readingMinutes ?? 3} min` }}
            </span>
          </a>
        </li>
      </ul>
    </section>

    <p v-if="!filteredPosts.length" class="ag-blog-empty">
      {{ zh ? '该分类下暂无文章。' : 'No posts in this category yet.' }}
    </p>
  </div>
</template>
