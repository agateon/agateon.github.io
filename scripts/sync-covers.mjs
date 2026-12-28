// 把每篇博文的封面（首张 ./images/*.svg 或 images/cover.svg）同步到 public/covers/。
// 为什么需要：正文内引用的 SVG 会被 Vite 按大小内联成 data URI 或改名进 assets/，
// 列表页/首页精选卡的 <img> 拿不到稳定 URL——列表页统一走 public/covers/。
// 命名约定（与 .vitepress/posts.ts 的 cover 字段一致）：
//   EN: covers/<日期>-<文章文件名>.svg   zh: covers/zh-<日期>-<文章文件名>.svg
// 幂等：每次先清空 covers/ 再拷贝（删掉的文章不留尸体）。
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const siteDir = resolve(here, '..')
const coversDir = resolve(siteDir, 'public/covers')

rmSync(coversDir, { recursive: true, force: true })
mkdirSync(coversDir, { recursive: true })

// [博客根, 目标前缀]
const roots = [
  [resolve(siteDir, 'blog'), ''],
  [resolve(siteDir, 'zh/blog'), 'zh-'],
]

let n = 0
for (const [root, prefix] of roots) {
  if (!existsSync(root)) continue
  for (const dateDir of readdirSync(root)) {
    const datePath = join(root, dateDir)
    if (!/^\d{8}$/.test(dateDir)) continue
    const posts = readdirSync(datePath).filter((f) => /^post-.*\.md$/.test(f))
    for (const postFile of posts) {
      const postBase = postFile.replace(/\.md$/, '')
      const md = readFileSync(join(datePath, postFile), 'utf8')
      const m = md.match(/!\[[^\]]*\]\(\.\/images\/([\w.-]+\.svg)\)/)
      let cover = m ? join(datePath, 'images', m[1]) : null
      if ((!cover || !existsSync(cover)) && posts.length === 1) {
        cover = join(datePath, 'images/cover.svg')
      }
      if (!cover || !existsSync(cover)) continue
      cpSync(cover, join(coversDir, `${prefix}${dateDir}-${postBase}.svg`))
      n++
    }
  }
}

console.log(`synced ${n} post covers → site/public/covers`)
