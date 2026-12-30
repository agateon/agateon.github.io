// 把每篇博文的封面（首张 ./images/*.svg / *.png，及可选 *-dark.png）同步到 public/covers/。
// 为什么需要：正文内引用的图片会被 Vite 改名进 assets/，列表页/首页精选卡需要稳定 URL。
// 命名约定（与 .vitepress/posts.ts 的 cover / coverDark 字段一致）：
//   EN: covers/<日期>-<文章文件名>.<ext>   zh: covers/zh-<日期>-<文章文件名>.<ext>
//   Dark: covers/<prefix><日期>-<文章文件名>-dark.<ext>
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, extname, join, resolve } from 'node:path'

const here = dirname(fileURLToPath(import.meta.url))
const siteDir = resolve(here, '..')
const coversDir = resolve(siteDir, 'public/covers')

rmSync(coversDir, { recursive: true, force: true })
mkdirSync(coversDir, { recursive: true })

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
      const mMd = md.match(/!\[[^\]]*\]\(\.\/images\/([\w.-]+\.(?:svg|png|webp))\)/)
      const mHtml = md.match(/<img[^>]+src="\.\/images\/([\w.-]+\.(?:svg|png|webp))"/)
      const matched = mMd ? mMd[1] : (mHtml ? mHtml[1] : null)
      let cover = matched ? join(datePath, 'images', matched) : null
      if ((!cover || !existsSync(cover)) && posts.length === 1) {
        if (existsSync(join(datePath, 'images/cover.png'))) {
          cover = join(datePath, 'images/cover.png')
        } else {
          cover = join(datePath, 'images/cover.svg')
        }
      }
      if (!cover || !existsSync(cover)) continue
      const ext = extname(cover)
      cpSync(cover, join(coversDir, `${prefix}${dateDir}-${postBase}${ext}`))
      n++

      // Optional paired dark cover (e.g. cover-dark.png)
      const darkCandidate = cover.replace(new RegExp(`${ext.replace('.', '\\.')}$`), `-dark${ext}`)
      if (existsSync(darkCandidate)) {
        cpSync(darkCandidate, join(coversDir, `${prefix}${dateDir}-${postBase}-dark${ext}`))
      }
    }
  }
}

console.log(`synced ${n} post covers → site/public/covers`)
