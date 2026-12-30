// .vitepress/posts.ts
// Single source of truth for bilingual blog posts (blog/ and zh/blog/).
// Parses date, title, description, tags, pillar (4-pillar matrix), legacy flag, cover, and readingMinutes.
import { readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

export type Locale = 'en' | 'zh'
export type BlogPillar = 'product' | 'architecture' | 'protocol' | 'engineering'

export interface Post {
  title: string
  url: string
  date: string // YYYY-MM-DD
  description?: string
  cover?: string
  coverDark?: string
  readingMinutes?: number
  tags: string[]
  pillar: BlogPillar
  isLegacy: boolean
}

let siteRoot: string
try {
  siteRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
} catch {
  siteRoot = process.cwd()
}

function blogRootFor(locale: Locale): string {
  return locale === 'zh' ? path.join(siteRoot, 'zh/blog') : path.join(siteRoot, 'blog')
}

interface ParsedFM {
  scalars: Record<string, string>
  tags: string[]
}

function parseFrontmatter(src: string): ParsedFM {
  const m = src.match(/^---\r?\n([\s\S]*?)\r?\n---/)
  if (!m) return { scalars: {}, tags: [] }
  const scalars: Record<string, string> = {}
  const tags: string[] = []
  let inTags = false

  for (const rawLine of m[1].split(/\r?\n/)) {
    if (inTags) {
      const item = rawLine.match(/^\s*-\s*(.+)$/)
      if (item) {
        tags.push(item[1].trim().replace(/^["']|["']$/g, ''))
        continue
      }
      if (rawLine.trim() !== '') inTags = false
    }
    const kv = rawLine.match(/^([A-Za-z_][\w-]*):\s*(.*)$/)
    if (!kv) continue
    const key = kv[1]
    const val = kv[2].trim()
    if (key === 'tags') {
      if (val.startsWith('[') && val.endsWith(']')) {
        for (const piece of val.slice(1, -1).split(',')) {
          const clean = piece.trim().replace(/^["']|["']$/g, '')
          if (clean) tags.push(clean)
        }
      } else if (val === '') {
        inTags = true
      }
    } else {
      scalars[key] = val.replace(/^["']|["']$/g, '')
    }
  }
  return { scalars, tags }
}

function inferPillar(fmPillar: string | undefined, tags: string[], rel: string, title: string): BlogPillar {
  const valid: BlogPillar[] = ['product', 'architecture', 'protocol', 'engineering']
  if (fmPillar && valid.includes(fmPillar as BlogPillar)) {
    return fmPillar as BlogPillar
  }
  const haystack = `${tags.join(' ')} ${rel} ${title}`.toLowerCase()
  if (/(forge|protocol|cas|lease|git|receipt|mit|协议|开源|租约|回执)/.test(haystack)) {
    return 'protocol'
  }
  if (/(split|control-plane|architecture|gate|verify|verification|架构|门禁|验证|拆成两半|自主性)/.test(haystack)) {
    return 'architecture'
  }
  if (/(product|trust|delegation|human|collaboration|workspace|产品|协作|委托|可以不看权|不看权)/.test(haystack)) {
    return 'product'
  }
  return 'engineering'
}

function walkPosts(dir: string, baseRoot: string, prefix: string, acc: Post[]): void {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      walkPosts(full, baseRoot, prefix, acc)
    } else if (entry.isFile() && entry.name.endsWith('.md') && !entry.name.startsWith('index')) {
      const src = readFileSync(full, 'utf8')
      const { scalars: fm, tags } = parseFrontmatter(src)
      if (!fm.date) continue
      const rel = path.relative(baseRoot, full).replace(/\\/g, '/').replace(/\.md$/, '')
      let cover: string | undefined
      let coverDark: string | undefined
      const dashed = rel.replace(/\//g, '-')
      const coverPrefix = prefix.startsWith('/zh') ? `/covers/zh-${dashed}` : `/covers/${dashed}`
      try {
        readFileSync(path.join(dir, 'images/cover.svg'))
        cover = `${coverPrefix}.svg`
        try {
          readFileSync(path.join(dir, 'images/cover-dark.svg'))
          coverDark = `${coverPrefix}-dark.svg`
        } catch {
          /* no dark svg cover */
        }
      } catch {
        try {
          readFileSync(path.join(dir, 'images/cover.png'))
          cover = `${coverPrefix}.png`
          try {
            readFileSync(path.join(dir, 'images/cover-dark.png'))
            coverDark = `${coverPrefix}-dark.png`
          } catch {
            /* no dark png cover */
          }
        } catch {
          /* no cover */
        }
      }
      const body = src.replace(/^[\s\S]*?\n---\r?\n/, '')
      const zhChars = (body.match(/[\u4e00-\u9fff]/g) || []).length
      const words = body
        .replace(/```[\s\S]*?```/g, ' ')
        .split(/\s+/)
        .filter(Boolean).length
      const minutes = Math.max(
        1,
        Math.round(zhChars > words ? zhChars / 400 : words / 220),
      )
      const pillar = inferPillar(fm.pillar, tags, rel, fm.title || rel)
      const isLegacy = tags.includes('agateon-legacy') || /legacy/i.test(fm.status || '')
      acc.push({
        title: fm.title || rel,
        url: `${prefix}/${rel}`,
        date: fm.date,
        description: fm.description || undefined,
        cover,
        coverDark,
        readingMinutes: minutes,
        tags,
        pillar,
        isLegacy,
      })
    }
  }
}

export function getAllPosts(locale: Locale = 'en'): Post[] {
  const root = blogRootFor(locale)
  const prefix = locale === 'zh' ? '/zh/blog' : '/blog'
  const posts: Post[] = []
  if (!exists(root)) return posts
  walkPosts(root, root, prefix, posts)
  return posts.sort((a, b) =>
    a.date === b.date ? (a.url < b.url ? 1 : -1) : a.date < b.date ? 1 : -1,
  )
}

function exists(p: string): boolean {
  try {
    return readdirSync(p).length >= 0
  } catch {
    return false
  }
}
