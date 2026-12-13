import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const origin = 'http://127.0.0.1:4173'
const dir = '.tmp/portal-evidence'
await mkdir(dir, { recursive: true })
for (let i = 0; i < 60; i++) {
  try { if ((await fetch(origin)).ok) break } catch {}
  await new Promise(r => setTimeout(r, 500))
}
const browser = await chromium.launch({headless:true})
const results = []
try {
  for (const [locale,root] of [['en-US','/'],['zh-CN','/zh/']]) {
    for (const [size,width,height] of [['desktop',1440,1000],['mobile',390,844]]) {
      for (const theme of ['light','dark']) {
        const ctx = await browser.newContext({viewport:{width,height}, locale, colorScheme:theme})
        await ctx.addInitScript(theme => { localStorage.setItem('agateon_locale_seen','1');localStorage.setItem('vitepress-theme-appearance',theme) },theme)
        const page = await ctx.newPage()
        page.setDefaultTimeout(12000)
        const errors = []
        page.on('pageerror', e => errors.push(e.message))
        const res = await page.goto(origin+root,{waitUntil:'networkidle'})
        assert.equal(res.status(),200)
        await page.locator('.ag-hero h1').waitFor()
        assert.equal(await page.locator('.ag-product').count(),2)
        const info = await page.evaluate(() => ({width:innerWidth,scroll:document.documentElement.scrollWidth,heading:document.querySelector('h1')?.innerText, dark:document.documentElement.classList.contains('dark')}))
        assert.ok(info.scroll<=width+1,JSON.stringify(info))
        assert.equal(info.dark,theme==='dark')
        assert.equal(errors.length,0,errors.join('\n'))
        await page.screenshot({path:dir+'/'+locale+'-'+size+'-'+theme+'.png',fullPage:true})
        await page.locator('.ag-actions a').nth(1).click()
        await page.screenshot({path:dir+'/'+locale+'-'+size+'-'+theme+'-navigation.png',fullPage:true})
        await page.waitForURL(u => u.pathname === (root === '/' ? '/forge' : '/zh/forge'))
        console.log('Navigated:',page.url(), 'heading:',await page.locator('h1').allTextContents())
        await page.locator('.vp-doc h1').waitFor({timeout:10000})
        assert.equal((await page.locator('.vp-doc h1').innerText()).replace(/\u200b/g, '').trim(), 'Forge')
        assert.ok(await page.locator('.vp-doc').innerText().then(s=>s.includes('v0.4.8')))
        await page.screenshot({path:dir+'/'+locale+'-'+size+'-'+theme+'-forge.png',fullPage:true})
        assert.equal(errors.length,0,errors.join('\n'))
        results.push({locale,size,theme,...info,forgeNavigation:'PASS'})
        await ctx.close()
      }
    }
  }
  for(const path of ['/product','/forge','/research','/about','/blog/','/zh/product','/zh/forge','/zh/research','/zh/about','/zh/blog/']) {
    const res=await fetch(origin+path)
    assert.equal(res.status,200,path)
  }
  await writeFile(dir+'/results.json',JSON.stringify(results,null,2))
  console.log(JSON.stringify(results,null,2))
} finally { await browser.close() }
