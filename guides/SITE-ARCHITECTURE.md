# Agateon Website Implementation & Architecture Guide

This engineering reference complements root [`DESIGN.md`](../DESIGN.md) (which follows the `@google/design.md` visual token standard) with the actual VitePress architecture, 100% local asset pipeline, blog data system, and CI verification rules shipped on `agateon/agateon.github.io`.

## 1. Zero External CDN Policy (100% Local Assets)

The site makes **zero** third-party CDN requests (`fonts.googleapis.com`, `fonts.gstatic.com`, external icon CDNs, or external scripts are forbidden in `.vitepress/config.mts` and theme files):

1. **Self-Hosted Fonts (`@fontsource/*`)**:
   - Bundled locally via npm packages (`@fontsource/space-grotesk`, `@fontsource/ibm-plex-sans`, `@fontsource/source-serif-4`, `@fontsource/jetbrains-mono`) and imported directly in `.vitepress/theme/index.ts`.
   - Paired with native OS CJK stacks (`'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif` for UI/headings; `'Songti SC', 'Noto Serif SC', Georgia, serif` for editorial blog mastheads and article H1s) so Chinese pages render instantaneously with zero external network calls.
2. **Self-Hosted Brand & Atmospheric Textures**:
   - Authoritative brand sources live in `brand/` and are synced into `public/` automatically by `node scripts/sync-brand.mjs` on `npm run dev` / `npm run build` (`public/` is a generated snapshot, not edited directly).
   - Brand SVGs/PNGs/ICO: `logo-lockup.svg`, `logo-lockup-dark-bg.svg`, `logo-mark.svg`, `logo-mark-dark-bg.svg`, `favicon.svg`, `favicon.ico`, `apple-touch-icon.png`.
   - Global atmospheric textures (`brand/textures/` -> `public/textures/`):
     - Dark mode (`#070A08` obsidian canvas): `agate-tl.webp` and text-free `agate-br.webp` applied globally on `.Layout` / `.VPContent`.
     - Light mode (`#FAF8F4` sunlit alabaster canvas): local architectural diagonal window-shadow vector `window-light.svg` layered softly over the warm paper ground.

## 2. Theme Switching, Logo 04 Contrast & Site Footer

- **Strict Token Scoping**:
  - VitePress toggles `html.dark` on `<html>`. All theme tokens in `.vitepress/theme/index.css` are driven cleanly from `:root` (Light default) and `html.dark` (Dark override) with zero conflicting `[data-theme]` overrides.
- **Logo 04 Dual-Theme Swapping**:
  - **Top Navbar**: Uses VitePress native `themeConfig.logo: { light: '/logo-mark.svg', dark: '/logo-mark-dark-bg.svg' }` paired with site title `Agateon`.
  - **Site Footer (`SiteFooter.vue`)**: Renders a 4-column architectural footer with explicit `.sf-logo-light` and `.sf-logo-dark` SVG slots toggled by `html.dark`.
  - Never use `filter: invert(1)` or opacity hacks on Logo 04; both variants preserve exact emerald-wedge chroma (`#34D399` dark / `#0F7653` light).

## 3. Navigation Bar & OS-Agnostic Search

- **Primary Routes** (Home via Logo click):
  - EN: `Agateon` (`/product`), `Forge` (`/forge`), `Research` (`/research`), `Blog` (`/blog/`), `About` (`/about`)
  - ZH: `Agateon` (`/zh/product`), `Forge` (`/zh/forge`), `研究与历史` (`/zh/research`), `博客` (`/zh/blog/`), `关于` (`/zh/about`)
- **Globe Locale Dropdown**: Uses VitePress native multi-locale Globe dropdown so switching EN/ZH preserves the current route path.
- **Search Trigger (Zero `⌘K`)**:
  - Uses VitePress local search (`search: { provider: 'local' }`), displaying only the magnifying-glass icon + `Search` / `搜索` label.
  - `.DocSearch-Button-Keys` / `.VPNavBarSearchButton .DocSearch-Button-Keys` are hidden via CSS so no OS-specific `⌘K` or `Ctrl K` keycap glyphs appear anywhere in the DOM.

## 4. Key Page Architecture

- **Home (`PortalHome.vue`)**: Asymmetric 2-column hero with interactive 4-tab macOS-style Delegation Workbench on the right, anchored above a full-width sibling **Agateon Forge** bar linking directly to `https://github.com/agateon/forge`.
- **Product (`AgateonLanding.vue`)**: Centered editorial header + 3-column architectural triptych (`01` / `02` / `03`) with embedded interactive micro-UI specimens.
- **Forge (`ForgeLanding.vue`)**: Subtle `48px` engineering coordinate grid + 4-step vertical Verification Pipeline (`01 Branch Lease (CAS)` -> `02 Independent Gate` -> `03 Signed Receipt` -> `04 Mainline Advance`).

## 5. Blog System Architecture (18 -> 100+ Posts)

1. **No Left Sidebar**: `/blog/` and `/zh/blog/` have no VitePress left sidebar so editorial content breathes cleanly.
2. **Data Pipeline (`.vitepress/posts.ts`)**:
   - Scans `blog/` and `zh/blog/` frontmatter (`title`, `date`, `description`, `tags`, and optional `pillar: 'product' | 'architecture' | 'protocol' | 'engineering'` with automatic fallback inference for older posts).
   - Syncs `1200x630` covers to `public/covers/` (preferring dual-theme `cover.svg` / `cover-dark.svg` for new posts while keeping legacy single-SVG and PNG covers compatible).
3. **Blog Index (`blog/index.md` & `zh/blog/index.md` -> `BlogIndex.vue`)**:
   - Uses `layout: page` (`1160px` max container width) so the editorial grid uses full horizontal breathing room.
   - Structure: Editorial masthead (`JOURNAL & NOTES` eyebrow, serif title, 4 pillar filter pills + `全部 / All`, right-aligned entry count) -> 50/50 Featured Cover Lead card -> 3-column Recent SVG Card Grid -> De-carded Hairline Archive Ledger (monospaced date, title, pillar tag, reading time).
4. **Blog Article Reading Experience**:
   - Top `2px` emerald reading progress bar pinned under the `64px` nav bar.
   - `ArticleMeta.vue` mounted in `doc-before` (aligned cleanly with the article title column; includes quiet notice strip for `agateon-legacy` posts).
   - `1340px` article shell housing a `760px` prose column + `308px` sticky right TOC (`.VPDoc .aside-container`, `outline: [2, 3]` expanding H2+H3 headings) with multi-line wrapping, `min-height: 0` on `.aside-content` (zero spurious scrollbar on short outlines), and constant `font-weight: 400` on hover (zero reflow jitter).
   - Dual-theme `.ag-theme-figure` SVGs (`.ag-img-light` / `.ag-img-dark`) blend natively into both light and dark canvases with zero white matte frame; legacy single-light SVGs retain the `#EFECE4` matte frame (`8px` radius, `1px` hairline) — **never** `filter: invert(1)`.
   - `PostNav.vue` previous/next article cards at the bottom of each post.

## 6. Pre-Merge Verification Gate (Playwright CI + Visual Inspection)

All L2/L3 site changes must pass both automated checks and visual screenshot inspection across Desktop (`1440x900`) and Mobile (`390x844`) in **both Dark and Light modes**:

- `npm run build` exits cleanly with zero errors.
- `verify-portal.mjs` and `verify-blog.mjs` pass in CI (`portal-browser-evidence` and `blog-browser-evidence` artifacts):
  - Zero external requests to `fonts.googleapis.com` or `fonts.gstatic.com`.
  - Logo 04 contrast matches active theme in both navbar and footer.
  - Zero `⌘` characters rendered anywhere in DOM text.
  - Zero horizontal overflow at `390px` viewport.
- **Mandatory Visual Inspection**: Download and visually inspect the rendered Playwright CI PNG screenshots (`portal-browser-evidence` / `blog-browser-evidence`) before merging—never blind-merge solely on green script status.
- Whenever root `DESIGN.md` is modified, run `npx -y -p @google/design.md designmd lint DESIGN.md` and verify `0 errors, 0 warnings`.
