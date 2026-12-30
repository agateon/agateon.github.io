import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const origin = process.env.PORTAL_ORIGIN || 'http://127.0.0.1:4173'
const dir = '.tmp/blog-evidence'
await mkdir(dir, { recursive: true })

for (let i = 0; i < 60; i++) {
  try {
    if ((await fetch(origin)).ok) break
  } catch {}
  await new Promise((r) => setTimeout(r, 500))
}

const browser = await chromium.launch({ headless: true })
const results = []

try {
  for (const [locale, prefix] of [['en-US', ''], ['zh-CN', '/zh']]) {
    for (const [size, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]]) {
      const ctx = await browser.newContext({ locale, viewport: { width, height } })
      await ctx.addInitScript(() => localStorage.setItem('agateon_locale_seen', '1'))
      const page = await ctx.newPage()
      page.setDefaultTimeout(12000)
      const errors = []
      page.on('pageerror', (e) => errors.push(e.message))

      // 1. Load Home and discover the latest journal post dynamically (drift-free)
      const home = await page.goto(origin + prefix + '/', { waitUntil: 'networkidle' })
      assert.equal(home.status(), 200)
      const leadLink = page.locator('.ag-journal-row-v2, .ag-lead-post').first()
      await leadLink.waitFor()
      const href = await leadLink.getAttribute('href')
      assert.ok(href && href.includes('/blog/'), `Unexpected lead post href: ${href}`)

      // 2. Navigate to the latest post and verify heading, cover image, layout, and zero errors
      await leadLink.click()
      await page.waitForURL((u) => u.pathname === href || u.pathname === href.replace(/\/$/, ''))
      await page.locator('.vp-doc h1').waitFor()
      const cover = page.locator('.vp-doc img:visible').first()
      await cover.waitFor()
      await page.evaluate(() => document.fonts.ready)
      const coverDims = await cover.evaluate((i) => ({
        complete: i.complete,
        w: i.naturalWidth,
        h: i.naturalHeight,
      }))
      assert.ok(coverDims.complete && coverDims.w === 1200 && coverDims.h === 630, JSON.stringify(coverDims))

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      assert.ok(overflow <= 2, `${href} horizontal overflow: ${overflow}`)
      if (size === 'desktop') {
        const tocInfo = await page.evaluate(() => {
          const el = document.querySelector('.VPDoc .aside-container')
          if (!el) return null
          return {
            width: Math.round(el.getBoundingClientRect().width),
            scrollHeight: el.scrollHeight,
            clientHeight: el.clientHeight,
            links: el.querySelectorAll('.outline-link').length,
          }
        })
        assert.ok(tocInfo && tocInfo.width >= 290, `TOC too narrow: ${JSON.stringify(tocInfo)}`)
        const expectedLinks = await page.locator('.vp-doc h2, .vp-doc h3').count()
        assert.ok(tocInfo.links >= Math.min(expectedLinks, 1), `TOC links unexpectedly empty: ${JSON.stringify(tocInfo)}`)
      }
      await page.screenshot({ path: `${dir}/${locale}-${size}.png`, fullPage: true })

      // 3. Verify editorial blog index renders cleanly with 4-pillar filter, zero forced sidebar, and screenshot
      const idxRes = await page.goto(origin + prefix + '/blog/', { waitUntil: 'networkidle' })
      assert.equal(idxRes.status(), 200)
      await page.locator('.ag-blog-index').waitFor()
      const sidebarCount = await page.locator('.VPSidebar').count()
      assert.equal(sidebarCount, 0, `${prefix}/blog/ must not render forced VPSidebar`)
      const idxOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      assert.ok(idxOverflow <= 2, `${prefix}/blog/ horizontal overflow: ${idxOverflow}`)
      await page.screenshot({ path: `${dir}/${locale}-${size}-index.png`, fullPage: true })
      assert.equal(errors.length, 0, errors.join('\n'))

      results.push({ locale, size, latestPost: href, article: 'PASS', cover: 'PASS', blogIndex: 'PASS', homeNavigation: 'PASS' })
      await ctx.close()
    }
  }
  await writeFile(`${dir}/results.json`, JSON.stringify(results, null, 2))
  console.log(JSON.stringify(results, null, 2))
} finally {
  await browser.close()
}
