<script setup lang="ts">
import { useData } from 'vitepress'
import { computed, onMounted, onUnmounted, ref } from 'vue'

const { localeIndex } = useData()
const footerEl = ref<HTMLElement | null>(null)
let raf = 0

function updateSidebarBottom() {
  const sidebar = document.querySelector('.VPSidebar') as HTMLElement | null
  if (!footerEl.value || !sidebar) return
  const ft = footerEl.value.getBoundingClientRect()
  const vh = window.innerHeight
  if (ft.top < vh) {
    sidebar.style.bottom = Math.max(0, vh - ft.top) + 'px'
  } else {
    sidebar.style.bottom = ''
  }
}

function onScroll() {
  if (raf) cancelAnimationFrame(raf)
  raf = requestAnimationFrame(updateSidebarBottom)
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll, { passive: true })
  updateSidebarBottom()
})
onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  if (raf) cancelAnimationFrame(raf)
})

const zh = computed(() => localeIndex.value === 'zh')
const year = new Date().getFullYear()

const cols = computed(() =>
  zh.value
    ? [
        {
          head: '产品与方向',
          items: [
            { text: 'Agateon', link: '/zh/product' },
            { text: 'Forge', link: '/zh/forge' },
            { text: '研究与历史谱系', link: '/zh/research' },
            { text: '关于组织', link: '/zh/about' },
          ],
        },
        {
          head: '技术文章',
          items: [
            { text: '博客（中文）', link: '/zh/blog/' },
            { text: 'Blog (EN)', link: '/blog/' },
            { text: 'dev.to', link: 'https://dev.to/agateon' },
          ],
        },
        {
          head: 'GitHub',
          items: [
            { text: 'Agateon Organization', link: 'https://github.com/agateon' },
            { text: '历史工程归档 (Legacy)', link: 'https://github.com/agateon/agateon-legacy' },
            { text: '官网源码', link: 'https://github.com/agateon/agateon.github.io' },
          ],
        },
      ]
    : [
        {
          head: 'Product',
          items: [
            { text: 'Agateon', link: '/product' },
            { text: 'Forge', link: '/forge' },
            { text: 'Research & Legacy', link: '/research' },
            { text: 'About', link: '/about' },
          ],
        },
        {
          head: 'Writing',
          items: [
            { text: 'Blog (EN)', link: '/blog/' },
            { text: '博客中文', link: '/zh/blog/' },
            { text: 'dev.to', link: 'https://dev.to/agateon' },
          ],
        },
        {
          head: 'GitHub',
          items: [
            { text: 'Agateon Organization', link: 'https://github.com/agateon' },
            { text: 'Legacy Archive', link: 'https://github.com/agateon/agateon-legacy' },
            { text: 'Website Source', link: 'https://github.com/agateon/agateon.github.io' },
          ],
        },
      ],
)
</script>

<template>
  <footer ref="footerEl" class="site-footer">
    <div class="sf-inner">
      <div class="sf-brand">
        <div class="sf-brand-row">
          <img class="sf-logo sf-logo-light" src="/logo-mark.svg" alt="Agateon" width="26" height="26" />
          <img class="sf-logo sf-logo-dark" src="/logo-mark-dark-bg.svg" alt="Agateon" width="26" height="26" />
          <span class="sf-name">Agateon</span>
        </div>
        <p class="sf-tag">
          {{ zh ? '放心把工作交出去。简单事自然聊完，复杂事平滑转为可核验的长期委托。' : 'Delegate work you can actually trust. Verifiable AI collaboration and Git-native engineering.' }}
        </p>
        <p class="sf-mit">{{ zh ? 'Agateon Organization · 独立工程研究' : 'Agateon Organization · Independent engineering' }}</p>
      </div>
      <nav v-for="col in cols" :key="col.head" class="sf-col" :aria-label="col.head">
        <p class="sf-head">{{ col.head }}</p>
        <a
          v-for="item in col.items"
          :key="item.text"
          :href="item.link"
          :target="item.link.startsWith('http') ? '_blank' : undefined"
          :rel="item.link.startsWith('http') ? 'noopener' : undefined"
        >{{ item.text }}</a>
      </nav>
    </div>
    <div class="sf-bottom">
      <span>© {{ year }} Agateon</span>
      <span class="sf-dot">·</span>
      <a href="https://github.com/agateon" target="_blank" rel="noopener">GitHub</a>
    </div>
  </footer>
</template>
