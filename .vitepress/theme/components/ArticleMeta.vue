<script setup lang="ts">
import { useData, useRoute, withBase } from 'vitepress'
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { data as enPosts } from '../../blog.data'
import { data as zhPosts } from '../../zh-blog.data'
import type { BlogPillar } from '../../posts'

const { frontmatter, localeIndex } = useData()
const route = useRoute()
const zh = computed(() => localeIndex.value === 'zh')

const post = computed(() => {
  const path = route.path.replace(/\.html$/, '')
  const list = zh.value ? zhPosts : enPosts
  return list.find((p) => p.url === path) ?? null
})

const pillarName = computed(() => {
  if (!post.value) return ''
  const map: Record<BlogPillar, [string, string]> = {
    product: ['Product & Collaboration', '产品与协作'],
    architecture: ['Architecture & Gates', '架构与验证'],
    protocol: ['Open Protocol', '开源协议'],
    engineering: ['Engineering', '工程实践'],
  }
  return map[post.value.pillar][zh.value ? 1 : 0]
})

const tags = computed(() => {
  const t = frontmatter.value.tags
  if (Array.isArray(t)) return t as string[]
  return post.value?.tags ?? []
})

const dateLabel = computed(() => (post.value?.date ? post.value.date.replace(/-/g, '.') : ''))
const blogHomeUrl = computed(() => withBase(zh.value ? '/zh/blog/' : '/blog/'))

const progress = ref(0)
function updateProgress() {
  const doc = document.documentElement
  const scrollTop = window.scrollY || doc.scrollTop
  const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
  progress.value = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100))
}

onMounted(() => {
  updateProgress()
  window.addEventListener('scroll', updateProgress, { passive: true })
})
onUnmounted(() => {
  window.removeEventListener('scroll', updateProgress)
})
</script>

<template>
  <div v-if="post" class="ag-article-header-chrome">
    <div class="ag-read-progress" :style="{ width: `${progress}%` }" aria-hidden="true" />
    <a class="ag-back-blog" :href="blogHomeUrl">
      {{ zh ? '← 返回博客' : '← Back to Blog' }}
    </a>
    <div v-if="post.isLegacy" class="ag-legacy-notice">
      {{
        zh
          ? '历史归档笔记：本文记录了 Agateon 早期演进阶段的架构思考，部分术语已随双面拆分演进。'
          : 'Archival note: this post reflects an earlier stage of Agateon before the Forge / Control Plane split.'
      }}
    </div>
    <div class="article-meta">
      <span class="am-pillar">{{ pillarName }}</span>
      <span class="am-sep">·</span>
      <span class="am-date">{{ dateLabel }}</span>
      <span v-if="post.readingMinutes" class="am-sep">·</span>
      <span v-if="post.readingMinutes" class="am-min">{{
        zh ? `约 ${post.readingMinutes} 分钟阅读` : `${post.readingMinutes} min read`
      }}</span>
      <span v-if="tags.length" class="am-tags">
        <span v-for="t in tags" :key="t" class="am-tag">#{{ t }}</span>
      </span>
    </div>
  </div>
</template>
