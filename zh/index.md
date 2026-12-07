---
layout: home

hero:
  name: Agateon
  text: 可验证的 AI 协作，让委托真正放心。
  tagline: 新一代 Agateon 正在建设中——围绕自然协作、可信执行与真实证据交付重建，在保护人类注意力的前提下把复杂工作做到位。
  actions:
    - theme: brand
      text: 了解新一代产品
      link: /zh/product
    - theme: alt
      text: 阅读技术博客
      link: /zh/blog/
    - theme: alt
      text: 研究与历史谱系
      link: /zh/research
---

<div class="feature-grid">
  <div class="feature-card">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 3l7 3v5c0 4-3 7-7 9-4-2-7-5-7-9V6z"/>
      <path d="M9 12l2 2 4-4"/>
    </svg>
    <h3>新一代 Agateon（建设中）</h3>
    <p>从第一性原理彻底重建的新世代产品，聚焦自然意图理解、隔离执行与原始意图验证。当前采用 Private-first 策略推进，将在形成真实可信履约闭环后再评估公开发布。</p>
  </div>

  <div class="feature-card">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 4v16M20 4v16M4 4h16"/>
      <path d="M9 13l3 3 5-6"/>
    </svg>
    <h3>Agateon Forge（规划中）</h3>
    <p>目标驱动的自主研发协议与工程工具（Goal-Driven Autonomous Engineering），源于 Agateon 研发实践，未来将作为独立开源工程体系服务任意软件仓库。尚未正式发布。</p>
  </div>

  <div class="feature-card">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 3h8l4 4v14H6z"/>
      <path d="M14 3v4h4"/>
      <path d="M9 12h6M9 16h4"/>
    </svg>
    <h3>工程实录与技术文章</h3>
    <p>技术博客持续沉淀我们在真实自主 Agent 工程中踩过的坑与方法论：自授权循环、飞行记录仪、独立裁判、证据阶梯与验证边界。</p>
  </div>

  <div class="feature-card">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="7" width="5" height="10" rx="1.5"/>
      <rect x="9.5" y="7" width="5" height="10" rx="1.5"/>
      <rect x="16" y="7" width="5" height="10" rx="1.5"/>
    </svg>
    <h3>历史工程归档</h3>
    <p>经典 P0–P8 编排协议（v0.83.4）、有状态控制面运行时（v0.90.0）与 vpre1 工程预研已统一以只读方式归档，与新一代正式产品清晰区隔。</p>
  </div>
</div>

## 当前状态说明

<div class="callout-band">

Agateon 已在 [Agateon GitHub Organization](https://github.com/agateon) 下启动新世代建设。早期的 `v0.x` / `v0.90.0` 版本及旧版安装脚本均**仅作历史研究归档，不再作为当前正式产品提供**。完整版本演进请见 [研究与历史谱系](/zh/research)。

</div>

## 博客最新动态

<script setup>
import { data as posts } from '../.vitepress/zh-blog.data.ts'
import { withBase } from 'vitepress'

const latest = posts[0]
</script>

<a class="home-featured" :href="withBase(latest.url)">
  <img v-if="latest.cover" :src="withBase(latest.cover)" alt="" />
  <div class="hf-body">
    <p class="hf-kicker">最新 · {{ latest.date }} · 约 {{ latest.readingMinutes }} 分钟</p>
    <p class="hf-title">{{ latest.title }}</p>
    <p class="hf-desc">{{ latest.description }}</p>
    <span class="hf-more">阅读全文 →</span>
  </div>
</a>

[阅读全部文章 →](/zh/blog/)
