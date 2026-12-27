import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const origin = 'http://127.0.0.1:4173'
const dir = '.tmp/portal-evidence'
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
  for (const [locale, root] of [['en-US', '/'], ['zh-CN', '/zh/']]) {
    for (const [size, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]]) {
      for (const theme of ['light', 'dark']) {
        const ctx = await browser.newContext({ viewport: { width, height }, locale, colorScheme: theme })
        await ctx.addInitScript((t) => {
          localStorage.setItem('agateon_locale_seen', '1')
          localStorage.setItem('vitepress-theme-appearance', t)
        }, theme)
        const page = await ctx.newPage()
        page.setDefaultTimeout(12000)
        const errors = []
        page.on('pageerror', (e) => errors.push(e.message))

        const res = await page.goto(origin + root, { waitUntil: 'networkidle' })
        assert.equal(res.status(), 200)
        await page.locator('.ag-hero h1').waitFor()
        assert.equal(await page.locator('.ag-product').count(), 2)

        // Interactive Gate Console check
        const tabs = page.locator('.ag-console-tab')
        assert.equal(await tabs.count(), 3)
        await tabs.nth(1).click()
        const verdictText = await page.locator('.ag-verdict-code').innerText()
        assert.ok(verdictText.includes('403'), verdictText)

        const info = await page.evaluate(() => ({
          width: innerWidth,
          scroll: document.documentElement.scrollWidth,
          heading: document.querySelector('h1')?.innerText,
          dark: document.documentElement.classList.contains('dark'),
        }))
        assert.ok(info.scroll <= width + 1, JSON.stringify(info))
        assert.equal(info.dark, theme === 'dark')
        assert.equal(errors.length, 0, errors.join('\n'))
        await page.screenshot({ path: `${dir}/${locale}-${size}-${theme}.png`, fullPage: true })

        // Navigate to Forge landing page
        await page.locator('.ag-actions a').first().click()
        await page.waitForURL((u) => u.pathname === (root === '/' ? '/forge' : '/zh/forge'))
        await page.locator('.ag-hero h1').waitFor({ timeout: 10000 })
        assert.equal((await page.locator('.ag-hero h1').innerText()).trim(), 'Forge')
        const forgeBody = await page.locator('main.ag-page').innerText()
        assert.ok(forgeBody.includes('v0.5.15'), 'Forge page must reference v0.5.15')
        await page.screenshot({ path: `${dir}/${locale}-${size}-${theme}-forge.png`, fullPage: true })
        assert.equal(errors.length, 0, errors.join('\n'))

        results.push({ locale, size, theme, ...info, forgeNavigation: 'PASS' })
        await ctx.close()
      }
    }
  }
  for (const path of ['/product', '/forge', '/research', '/about', '/blog/', '/zh/product', '/zh/forge', '/zh/research', '/zh/about', '/zh/blog/']) {
    const res = await fetch(origin + path)
    assert.equal(res.status, 200, path)
  }
  await writeFile(`${dir}/results.json`, JSON.stringify(results, null, 2))
  console.log(JSON.stringify(results, null, 2))
} finally {
  await browser.close()
}
