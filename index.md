---
layout: home

hero:
  name: Agateon
  text: Verifiable AI work, built for real delegation.
  tagline: Next-generation Agateon is under active development — turning natural intent into trusted execution, real evidence, and usable outcomes without sacrificing human attention.
  actions:
    - theme: brand
      text: Next-Gen Product
      link: /product
    - theme: alt
      text: Read the Blog
      link: /blog/
    - theme: alt
      text: Research & Legacy
      link: /research
---

<div class="feature-grid">
  <div class="feature-card">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M12 3l7 3v5c0 4-3 7-7 9-4-2-7-5-7-9V6z"/>
      <path d="M9 12l2 2 4-4"/>
    </svg>
    <h3>Next-Generation Agateon (In Progress)</h3>
    <p>A new generation rebuilt from first principles around natural collaboration, isolated execution, and evidence-backed delivery. Currently developed private-first; public availability will follow real verification milestones.</p>
  </div>

  <div class="feature-card">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M4 4v16M20 4v16M4 4h16"/>
      <path d="M9 13l3 3 5-6"/>
    </svg>
    <h3>Agateon Forge (Upcoming)</h3>
    <p>Goal-Driven Autonomous Engineering — a standalone protocol and engineering toolkit distilled from our autonomous development research, designed to serve any software repository. Planned as an independent future project.</p>
  </div>

  <div class="feature-card">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M6 3h8l4 4v14H6z"/>
      <path d="M14 3v4h4"/>
      <path d="M9 12h6M9 16h4"/>
    </svg>
    <h3>Engineering Writing &amp; Field Notes</h3>
    <p>Our technical blog documents real lessons from running autonomous agents against objective gates: self-authorization loops, flight recorders, independent review, and verification discipline.</p>
  </div>

  <div class="feature-card">
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <rect x="3" y="7" width="5" height="10" rx="1.5"/>
      <rect x="9.5" y="7" width="5" height="10" rx="1.5"/>
      <rect x="16" y="7" width="5" height="10" rx="1.5"/>
    </svg>
    <h3>Historical Archive</h3>
    <p>Earlier generations — including the classic P0–P8 orchestration protocol (v0.83.4), the stateful runtime (v0.90.0), and vpre1 pre-research — are preserved read-only as engineering heritage, distinct from the next-generation product.</p>
  </div>
</div>

## Status Notice

<div class="callout-band">

Agateon has entered a new generation of development under the [Agateon GitHub Organization](https://github.com/agateon). Earlier `v0.x` / `v0.90.0` releases and legacy installation scripts are **archived for historical reference only** and do not represent the upcoming product. Explore our [Research &amp; Legacy](/research) page for exact version lineage.

</div>

## Latest from the blog

<script setup>
import { data as posts } from './.vitepress/blog.data.ts'
import { withBase } from 'vitepress'

const latest = posts[0]
</script>

<a class="home-featured" :href="withBase(latest.url)">
  <img v-if="latest.cover" :src="withBase(latest.cover)" alt="" />
  <div class="hf-body">
    <p class="hf-kicker">Latest · {{ latest.date }} · {{ latest.readingMinutes }} min read</p>
    <p class="hf-title">{{ latest.title }}</p>
    <p class="hf-desc">{{ latest.description }}</p>
    <span class="hf-more">Read the post →</span>
  </div>
</a>

[Read all posts →](/blog/)
