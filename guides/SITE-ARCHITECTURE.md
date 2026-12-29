# Agateon Website Implementation & Architecture Guide

This engineering specification complements root `DESIGN.md` (which follows the `@google/design.md` visual token standard) with VitePress-specific architecture, 100% local asset bundling, blog data pipeline, and CI verification rules for `agateon/agateon.github.io`.

## 1. Zero External CDN Policy (100% Local Assets)

Remove all third-party CDN links from `.vitepress/config.mts` (`fonts.googleapis.com`, `fonts.gstatic.com`, external icon CDNs, external scripts):

1. **Self-Hosted Fonts**:
   - Install local WOFF2 packages (`@fontsource-variable/space-grotesk`, `@fontsource/ibm-plex-sans`, `@fontsource-variable/source-serif-4`, `@fontsource-variable/jetbrains-mono`) OR vendor minimal Latin + punctuation `.woff2` subsets into `public/fonts/`.
   - Register via `@font-face` in `.vitepress/theme/fonts.css` with `font-display: swap` under canonical local family names (`Space Grotesk Local`, `IBM Plex Sans Local`, `Source Serif 4 Local`, `JetBrains Mono Local`).
   - Pair with native OS CJK stacks (`'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif` for UI/headings; `'Songti SC', 'Noto Serif SC', Georgia, serif` for editorial blog H1s) so Chinese pages render instantly with zero multi-megabyte font blocking and zero external network calls.
2. **Self-Hosted Brand & Atmospheric Textures**:
   - Brand SVGs/PNGs/ICO in `public/` synced from `brand/` (`logo-lockup.svg`, `logo-lockup-dark-bg.svg`, `logo-mark.svg`, `logo-mark-dark-bg.svg`, `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`).
   - Hero obsidian-agate dark texture and sunlit-alabaster light texture stored locally as optimized `.avif` / `.webp` (or pure inline SVG) under `public/textures/` (`< 60KB` each).

## 2. Theme Switching & Logo 04 Dual-Theme Contrast Guarantee

Root-cause fix for the light-mode white-logo bug:
- VitePress toggles `html.dark` on `<html>`.
- Never write an unguarded `html:not(.dark)` block *after* `[data-theme="dark"]` in CSS, or standalone previews using `data-theme="dark"` without `.dark` will collide and force light background colors while dark-mode white SVGs stay visible.
- **Canonical rule**:
  - In VitePress: drive all tokens from `:root` (Light default) and `html.dark` (Dark override).
  - In standalone HTML boards: synchronize `document.documentElement.classList.toggle('dark', isDark)` AND `document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light')`, and scope CSS strictly via `[data-theme="light"]` vs `[data-theme="dark"]`.
- **Logo 04 Swapping**:
  - `.logo-for-dark` (`#F3F6F4` + `#34D399`) is visible **only** when dark theme is active.
  - `.logo-for-light` (`#111613` + `#0F7653`) is visible **only** when light theme is active.

## 3. Navigation Bar & OS-Agnostic Search

- Preserve all 5 primary routes + Home via Logo click:
  - EN: `Agateon` (`/product`), `Forge` (`/forge`), `Research` (`/research`), `Blog` (`/blog/`), `About` (`/about`)
  - ZH: `产品` (`/zh/product`), `Forge` (`/zh/forge`), `研究与历史` (`/zh/research`), `博客` (`/zh/blog/`), `关于` (`/zh/about`)
- **Globe Locale Dropdown**: Keep VitePress native multi-locale Globe dropdown (preserves current route path across EN/ZH); do NOT replace it with a bare `EN / 中文` text switch.
- **Search Trigger (Zero `⌘K`)**:
  - Keep VitePress local search (`search: { provider: 'local' }`), styled cleanly with a magnifying-glass icon + `Search` / `搜索` label.
  - Hide `.DocSearch-Button-Keys` / `.VPNavBarSearchButton .DocSearch-Button-Keys` via CSS so no OS-specific `⌘K` or `Ctrl K` keycap clutter appears in the header.

## 4. Blog System Overhaul (18 -> 100+ Posts)

1. **Remove Forced Left Sidebar**: Remove the `/blog/` and `/zh/blog/` sidebar entries in `.vitepress/config.mts` so blog index and article pages use clean editorial geometry.
2. **Extend `.vitepress/posts.ts`**:
   - Parse `tags: string[]` and `pillar: 'product' | 'architecture' | 'protocol' | 'engineering'` from post frontmatter (aligned with `guides/BLOG-STANDARDS.md`), with graceful fallback inference for legacy posts.
   - Continue syncing `1200x630` SVG covers to `public/covers/`.
3. **Blog Index (`/blog/` and `/zh/blog/`)**:
   - Editorial masthead (`JOURNAL & NOTES` eyebrow, `Source Serif 4` / Songti title, 4 pillar filter pills + `全部 / All`, right-aligned `RSS` link).
   - 1 Featured Asymmetric Lead (cover + summary) -> 3 Recent Highlights -> De-carded Hairline Archive Ledger (monospaced date, title, pillar tag, reading minutes) for rapid scanning at 18–100+ posts.
4. **Blog Article Reading Experience**:
   - `2px` emerald reading progress bar pinned under the `64px` nav bar.
   - `680px` centered prose column (`840px` breakout for wide tables/Mermaid diagrams) + `200px` sticky right TOC with emerald active bar.
   - Quiet notice strip at top of posts tagged `agateon-legacy`.
   - Dark-mode SVG cover plate (`#EFECE4` matte frame, `8px` radius, `1px` hairline) — **never** `filter: invert(1)`.
   - Mermaid dark/light theme synchronization on theme toggle.

## 5. Pre-Merge Verification Gate (Playwright CI)

Before merging PR #12, run headless browser checks across Desktop (`1440x900`) and Mobile (`390x844`) in **both Dark and Light modes** on `/`, `/zh/`, `/product`, `/zh/product`, `/forge`, `/zh/blog/`, and a sample blog post:
- Zero external requests to `fonts.googleapis.com` or `fonts.gstatic.com` (verify via network request listener).
- Logo 04 rendered ink luminance matches active theme (dark ink on light bg, light ink on dark bg; contrast `>= 10:1`).
- Zero `⌘` characters rendered anywhere in DOM text.
- Zero horizontal overflow at `390px` viewport.
- `npx -p @google/design.md designmd lint DESIGN.md` exits with zero errors.
