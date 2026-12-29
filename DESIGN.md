---
version: alpha
name: Agateon
description: Architectural obsidian-agate dark and sunlit-alabaster light design system for Agateon (open-domain verifiable human-AI collaboration) and Agateon Forge (MIT open-source Git-native engineering protocol). High-contrast monochrome primary actions with emerald-jade reserved strictly as precision inlay.

colors:
  primary: "#0F7653"
  dark:
    canvas: "#070A08"
    surface: "#101512"
    surface-elevated: "#151C18"
    surface-subtle: "#1B241F"
    ink: "#F3F6F4"
    ink-secondary: "#9CA6A0"
    accent: "#34D399"
    accent-deep: "#124231"
    accent-surface: "#0F2920"
    cta-bg: "#F3F4F2"
    cta-ink: "#0C100E"
    cta-bg-hover: "#FFFFFF"
    error: "#F87171"
  light:
    canvas: "#FAF8F4"
    surface: "#FFFFFF"
    surface-elevated: "#FAF9F6"
    surface-subtle: "#EFECE4"
    ink: "#141715"
    ink-secondary: "#525854"
    accent: "#0F7653"
    accent-surface: "#E6F4EE"
    cta-bg: "#141715"
    cta-ink: "#FAF9F6"
    cta-bg-hover: "#262C28"
    error: "#B91C1C"

typography:
  headline-display:
    fontFamily: "'Space Grotesk', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif"
    fontSize: 56px
    fontWeight: "600"
    lineHeight: "1.1"
    letterSpacing: -0.03em
  headline-lg:
    fontFamily: "'Space Grotesk', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif"
    fontSize: 38px
    fontWeight: "600"
    lineHeight: "1.18"
    letterSpacing: -0.025em
  headline-editorial:
    fontFamily: "'Source Serif 4', 'Songti SC', 'Noto Serif SC', Georgia, serif"
    fontSize: 40px
    fontWeight: "600"
    lineHeight: "1.22"
    letterSpacing: -0.02em
  headline-md:
    fontFamily: "'Space Grotesk', 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: 22px
    fontWeight: "600"
    lineHeight: "1.32"
    letterSpacing: -0.015em
  body-lg:
    fontFamily: "'IBM Plex Sans', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif"
    fontSize: 18px
    fontWeight: "400"
    lineHeight: "1.68"
    letterSpacing: 0em
  body-md:
    fontFamily: "'IBM Plex Sans', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif"
    fontSize: 16px
    fontWeight: "400"
    lineHeight: "1.72"
    letterSpacing: 0em
  body-sm:
    fontFamily: "'IBM Plex Sans', 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: 14px
    fontWeight: "400"
    lineHeight: "1.58"
    letterSpacing: 0em
  label-md:
    fontFamily: "'IBM Plex Sans', 'PingFang SC', 'Microsoft YaHei', sans-serif"
    fontSize: 13px
    fontWeight: "500"
    lineHeight: "1.4"
    letterSpacing: 0.02em
  mono-md:
    fontFamily: "'JetBrains Mono', ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace"
    fontSize: 13px
    fontWeight: "500"
    lineHeight: "1.55"
    letterSpacing: 0em
    fontFeature: "'tnum' 1, 'zero' 1"

rounded:
  none: 0px
  sm: 6px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px

spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  2xl: 48px
  3xl: 80px

motion:
  state-change:
    duration: 160ms
    timingFunction: cubic-bezier(0.2, 0.8, 0.2, 1)
  surface-enter:
    duration: 280ms
    timingFunction: cubic-bezier(0.16, 1, 0.3, 1)
  surface-exit:
    duration: 180ms
    timingFunction: cubic-bezier(0.4, 0, 1, 1)

components:
  page-canvas-dark:
    backgroundColor: "{colors.dark.canvas}"
    textColor: "{colors.dark.ink}"
    typography: "{typography.body-md}"
  page-canvas-light:
    backgroundColor: "{colors.light.canvas}"
    textColor: "{colors.light.ink}"
    typography: "{typography.body-md}"
  button-primary-dark:
    backgroundColor: "{colors.dark.cta-bg}"
    textColor: "{colors.dark.cta-ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: 12px
  button-primary-dark-hover:
    backgroundColor: "{colors.dark.cta-bg-hover}"
    textColor: "{colors.dark.cta-ink}"
  button-primary-light:
    backgroundColor: "{colors.light.cta-bg}"
    textColor: "{colors.light.cta-ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: 12px
  button-primary-light-hover:
    backgroundColor: "{colors.light.cta-bg-hover}"
    textColor: "{colors.light.cta-ink}"
  button-secondary-dark:
    backgroundColor: "{colors.dark.surface-elevated}"
    textColor: "{colors.dark.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: 12px
  button-secondary-light:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.md}"
    padding: 12px
  button-confirm-dark:
    backgroundColor: "{colors.dark.accent-deep}"
    textColor: "{colors.dark.ink}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    padding: 8px
  badge-verified-dark:
    backgroundColor: "{colors.dark.accent-surface}"
    textColor: "{colors.dark.accent}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 6px
  badge-verified-light:
    backgroundColor: "{colors.light.accent-surface}"
    textColor: "{colors.light.accent}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 6px
  badge-error-dark:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.error}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 6px
  badge-error-light:
    backgroundColor: "{colors.light.surface}"
    textColor: "{colors.light.error}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: 6px
  strip-constraint-dark:
    backgroundColor: "{colors.dark.surface-subtle}"
    textColor: "{colors.dark.ink-secondary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 10px
  strip-constraint-light:
    backgroundColor: "{colors.light.surface-subtle}"
    textColor: "{colors.light.ink-secondary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 10px
  surface-workbench-dark:
    backgroundColor: "{colors.dark.surface}"
    textColor: "{colors.dark.ink}"
    rounded: "{rounded.xl}"
    padding: 24px
  surface-workbench-light:
    backgroundColor: "{colors.light.surface-elevated}"
    textColor: "{colors.light.ink}"
    rounded: "{rounded.xl}"
    padding: 24px
---

## Overview

Agateon is built around a calm, architectural material metaphor: **Obsidian Agate** in dark mode and **Sunlit Alabaster** in light mode. Both themes are strictly isomorphic in layout, spacing, and information hierarchy—switching themes changes the physical material, never the geometry or component structure.

The brand covers two sibling offerings under one coherent visual roof:
- **Agateon** — Open-domain verifiable human-AI collaboration (research, planning, deliverables, and software). Visual tone: quiet confidence, editorial restraint, warm stone and obsidian surfaces.
- **Agateon Forge** — MIT open-source, Git-native autonomous software engineering protocol. Visual tone: same base palette with a faint engineering coordinate grid and monospace verification telemetry.

Emerald-jade (`#34D399` in dark, `#0F7653` in light) is treated like a **precious mineral inlay**, never a loud paint bucket. Primary call-to-action buttons remain high-contrast architectural monochrome so emerald retains unmistakable semantic meaning for verified constraints, active indicators, and the Logo 04 precision wedge.

## Colors

All color pairings must maintain WCAG AA contrast (`>= 4.5:1` for body text and UI labels, `>= 3:1` for large display headlines and geometric marks).

- **Obsidian Agate (Dark Mode)**
  - `canvas` (`#070A08`): Deep obsidian base with subtle mineral-banded agate edge framing (`agate-tl.webp` / `agate-br.webp`) across pages.
  - `surface` (`#101512`) and `surface-elevated` (`#151C18`): Layered architectural panels separated by `1px` hairlines (`rgba(243, 246, 244, 0.10)`) and a restrained top specular emerald rim on primary workbenches.
  - `ink` (`#F3F6F4`) on `canvas`: `18.3:1` contrast. `ink-secondary` (`#9CA6A0`) on `surface`: `7.4:1` contrast.
  - `cta-bg` (`#F3F4F2`) with `cta-ink` (`#0C100E`): `17.5:1` contrast.
  - `accent` (`#34D399`) on `accent-surface` (`#0F2920`): `8.1:1` contrast.
- **Sunlit Alabaster (Light Mode)**
  - `canvas` (`#FAF8F4`): Luminous warm alabaster paper, accented by a soft architectural diagonal window-shadow texture (`window-light.svg`) rather than muddy gray gradients.
  - `surface` (`#FFFFFF`) and `surface-subtle` (`#EFECE4`): Crisp paper cards and warm linen constraint strips separated by `1px` hairlines (`rgba(20, 23, 21, 0.10)`).
  - `ink` (`#141715`) on `canvas`: `17.0:1` contrast. `ink-secondary` (`#525854`) on `surface`: `7.1:1` contrast.
  - `cta-bg` (`#141715`) with `cta-ink` (`#FAF9F6`): `16.9:1` contrast.
  - `accent` (`#0F7653`) on `accent-surface` (`#E6F4EE`): `5.2:1` contrast.
- **Brand Mark (Logo 04) Dual-Theme Contrast Rule**
  - On dark surfaces (`#070A08` / `#101512`), render the dark-bg SVG variant (`#F3F6F4` folded `A` body and wordmark + `#34D399` emerald wedge).
  - On light surfaces (`#FAF8F4` / `#FFFFFF`), render the light-bg SVG variant (`#111613` folded `A` body and wordmark + `#0F7653` emerald wedge).
  - Never rely on CSS opacity hacks or `filter: invert(1)` to adapt Logo 04 across themes; swap explicit theme-bound SVG assets so the emerald wedge stays color-accurate and razor-sharp in both modes.

## Typography

Agateon uses a **100% locally self-hosted bilingual typographic system** (zero external Google Fonts or third-party font CDNs). All WOFF2 font subsets are bundled locally via `@fontsource/*` packages imported in `.vitepress/theme/index.ts`.

- **Display & UI Headings (`Space Grotesk`)**: Geometric precision for Latin headlines, product labels, and numerical titles (`-0.03em` to `-0.015em` tracking). Paired with crisp CJK sans-serif (`PingFang SC`, `Hiragino Sans GB`, `Microsoft YaHei`) at balanced optical weight (`600`, never faux-bold `800+`).
- **Editorial Blog Headlines (`Source Serif 4` + CJK Songti/Serif)**: Used specifically for long-form blog mastheads and article H1s (`40px`, `1.22` line-height) to create an unmistakable editorial calm distinct from marketing hero pages.
- **Body & Interface Copy (`IBM Plex Sans`)**: Neutral, high-legibility neo-grotesque for English prose and UI metadata (`16px` body, `1.72` line-height for long-form reading; `1.68` for hero copy; CJK body gets `+0.02em` breathing room via `:lang(zh)`).
- **Technical & Numerical Telemetry (`JetBrains Mono`)**: Strictly for CLI commands, hashes, branch leases, dates, reading time, and budget figures with `font-variant-numeric: tabular-nums` (`'tnum' 1, 'zero' 1`) so columns and counters align without horizontal jitter.

## Layout

- **Max Container Width**: `1200px` centered (`1160px` on Blog Index, `1280px` on Blog Article shell) with `24px` mobile / `40px` desktop horizontal gutters.
- **Navigation Bar**: Fixed `64px` height, `1px` bottom hairline, backdrop blur (`12px`). Left: Logo 04 lockup. Right: 5 primary routes (`Agateon / 产品`, `Forge`, `Research / 研究与历史`, `Blog / 博客`, `About / 关于`), native Globe locale dropdown, clean OS-agnostic Search trigger (`搜索` / `Search`), Theme toggle, and GitHub link.
- **Home Hero Grid**: Asymmetric 2-column split (`5fr` narrative left, `7fr` interactive Delegation Workbench + full-width Forge sibling bar below) with `48px`–`64px` gap; collapses cleanly to single column below `1024px`.
- **Product 3-Pillar Grid**: Centered `720px` header above a 3-column architectural card row (`1fr 1fr 1fr`, `24px` gap), each card pairing a numbered claim (`01`, `02`, `03`) with a concrete embedded micro-UI specimen.
- **Blog Index & Article Reading Geometry**:
  - No forced left navigation sidebar on `/blog/` or `/zh/blog/` so editorial pages breathe.
  - Index page (`layout: page`, `1160px` max width): Editorial masthead (`JOURNAL & NOTES` + serif title + 4 pillar filter pills + entry counter) -> 50/50 Featured Cover Lead -> 3-column Recent SVG Card Grid -> De-carded Hairline Archive Ledger (scales cleanly from 18 to 100+ posts).
  - Article page: Top `2px` emerald reading progress bar, `ArticleMeta` header inside `doc-before` above a `760px` prose measure, sticky `296px` right Table of Contents with multi-line wrapping, independent vertical scroll, and emerald active indicator bar, plus `PostNav.vue` prev/next cards at the bottom.
- **Site Footer**: 4-column architectural footer (`SiteFooter.vue`) with theme-aware Logo 04 lockup, product/resource/community columns, and MIT / copyright baseline.

## Elevation & Depth

Depth is expressed through **surface luminance stepping, hairline borders, and subtle physical light**—never heavy neon glows or muddy shadows.

- **Dark Mode**: `canvas` (`#070A08`) -> `surface` (`#101512`) -> `surface-elevated` (`#151C18`), bounded by `1px` subtle hairlines. Primary hero workbenches carry a single `1px` top-edge emerald specular highlight and subtle obsidian-agate mineral textures (`agate-tl.webp` / `agate-br.webp`) in outer viewport corners.
- **Light Mode**: `canvas` (`#FAF8F4`) -> `surface` (`#FFFFFF`), bounded by `1px` hairline and a single soft architectural drop shadow (`0 24px 60px -20px rgba(20, 23, 21, 0.10)`). Outer viewport space carries a warm diagonal architectural window-shadow cast (`window-light.svg`).
- **Dark-Mode SVG Covers**: Never apply `filter: invert(1)` to light-ground `1200x630` architectural SVG blog covers. Frame them inside a soft alabaster-tinted matte plate (`#EFECE4`) with a `1px` dark hairline and `8px` radius so emerald ink strokes stay crisp and faithful.

## Shapes

Consistent, architectural corner radii reinforce precision without feeling bubbly or harsh:
- **Primary & Secondary Buttons**: `8px` (`{rounded.md}`) across both themes and all pages.
- **Filter Pills, Status Badges & Verification Tags**: `9999px` (`{rounded.full}`).
- **Inner Cards, Constraint Strips & Code Blocks**: `8px`–`12px` (`{rounded.md}` / `{rounded.lg}`).
- **Primary Workbenches & Architectural Feature Panels**: `16px` (`{rounded.xl}`).
- **Precision Progress & Allocation Bars**: `6px` height with `3px` inner radius and segmented emerald-jade shading (`#10B981`, `#34D399`, `#6EE7B7` in dark; `#0F7653`, `#4B9B7E`, `#A7D4C2` in light).

## Motion & Micro-interaction

Motion is crisp, physical, and strictly functional—zero floating loops, zero bounce, zero decorative particle noise.

- **Interactive State Transitions (`160ms`)**: Button hover shifts, filter pill selection, and TOC active-bar slides use `cubic-bezier(0.2, 0.8, 0.2, 1)`.
- **Surface Reveal (`280ms`)**: Initial hero workbench entrance and dropdown menus use `cubic-bezier(0.16, 1, 0.3, 1)` with a restrained `6px` vertical settle.
- **Reduced Motion**: Honor `@media (prefers-reduced-motion: reduce)` globally by disabling transforms and reducing all transitions to `0ms`.

## Voice & Content Strategy

- **Positioning**: Open-domain verifiable collaboration — *"Delegate work you can actually trust."* / *"放心把工作交出去。"* Software engineering is presented via MIT open-source sibling **Agateon Forge**, never framing Agateon as coding-only.
- **Tone**: Calm, concrete, verifiable. Show real artifacts (budget constraints, verification checkmarks, reversible diffs, signed Git receipts) instead of marketing adjectives.
- **Bilingual Parity**: Chinese and English copy are written natively for each language rather than literal translations, keeping headline rhythm balanced (1–2 lines) in both locales.
- **Public Boundary**: Never display internal engineering jargon, private repository paths, internal milestone codes, or "Private Dev / 私有研发中" badges on public surfaces.

## Components

- **Top Navigation Bar**: Logo 04 lockup on left; 5 concise links (`Agateon / 产品`, `Forge`, `Research / 研究与历史`, `Blog / 博客`, `About / 关于`), native Globe locale dropdown, OS-agnostic Search button (`搜索` / `Search` with magnifying-glass icon only—no OS-specific keycap glyphs), Dark/Light theme toggle, and GitHub icon on right.
- **Delegation Workbench (Home Hero)**: Two-pane window featuring neutral window controls, breadcrumb + document title, emerald verification badge (`3/3 Constraints Verified` / `已核验 3/3 约束`), left numbered outline (`01`–`04`) with emerald active bar, right locked-constraints strip, `tabular-nums` primary metric + 3-segment `6px` emerald allocation bar, verified checkmarks, and bottom action bar (`Reversible anytime after apply`, `Review changes (3)`, primary `Apply to Workspace`).
- **Forge Sibling Strip**: Full-width subtle architectural bar anchored below the Home Workbench linking to `Agateon Forge · MIT Open Source` with one-line description and `GitHub ->` link.
- **Forge Verification Pipeline**: 4 sequential stacked stages (`01 Branch Lease (CAS)` -> `02 Independent Gate` -> `03 Signed Receipt` -> `04 Mainline Advance`) connected by emerald directional arrows, ending with an offline integrity telemetry footer (`0 daemons · 100% offline verifiable`).
- **Blog Masthead & Archive Ledger**: Uppercase eyebrow (`JOURNAL & NOTES`), editorial serif title, 4 pillar filter pills (`产品与协作`, `架构与验证`, `开源协议`, `工程实践` + `全部`) aligned with entry count, 50/50 featured cover lead + 3-column recent card grid + hairline-separated archive rows with mono dates, pillar tags, and reading time.
- **Blog Article Header, TOC & PostNav**: `ArticleMeta` editorial header in `doc-before` with date, reading time, pillar badge, and legacy notice strip when tagged `agateon-legacy`; emerald `3px` left-border TL;DR callout box; sticky `296px` right-hand TOC with multi-line wrapping and independent scroll; bottom prev/next navigation cards (`PostNav.vue`).

## Do's and Don'ts

- **Do** self-host every font (`.woff2`), icon, SVG, and background texture locally inside the repository (`public/` or Vite bundle) so the site works cleanly with zero third-party CDN requests.
- **Do** keep Dark and Light CSS selectors strictly mutually exclusive and visually inspect actual Playwright screenshots of both modes before merging—especially Logo 04 contrast, footer layout, and text readability.
- **Do** use monochrome high-contrast primary buttons (`#F3F4F2` dark / `#141715` light) and reserve emerald-jade strictly for verification states, active hairlines, and the Logo 04 wedge.
- **Don't** put macOS-only keyboard shortcut symbols such as `⌘K` anywhere in the UI, search button, or documentation—use clean, OS-agnostic `搜索` / `Search` labels.
- **Don't** load external font CDNs (`fonts.googleapis.com`, `fonts.gstatic.com`) or external icon/CSS CDNs in `.vitepress/config.mts` or HTML templates.
- **Don't** apply `filter: invert(1)` to SVG blog covers in dark mode, or display "Private Dev / 私有研发中" badges on public pages.
- **Don't** replace the native Globe locale switcher with a raw `EN / 中文` text toggle that breaks multi-route locale preservation.
