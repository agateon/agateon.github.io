import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'
const origin='http://127.0.0.1:4173'
const dir='.tmp/blog-evidence'
const slug='/blog/20261213/post-01-a-pinned-commit-is-not-a-pinned-installation'
await mkdir(dir,{recursive:true})
for(let i=0;i<60;i++){try{if((await fetch(origin)).ok)break}catch{};await new Promise(r=>setTimeout(r,500))}
const browser=await chromium.launch()
const results=[]
try {
 for(const [locale,prefix] of [['en-US',''],['zh-CN','/zh']]){
  for(const [size,width,height] of [['desktop',1440,1000],['mobile',390,844]]){
   const ctx=await browser.newContext({locale,viewport:{width,height}})
   await ctx.addInitScript(()=>localStorage.setItem('agateon_locale_seen','1'))
   const page=await ctx.newPage()
   const errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   const res=await page.goto(origin+prefix+slug,{waitUntil:'networkidle'})
   assert.equal(res.status(),200)
   await page.locator('.vp-doc h1').waitFor()
   const cover=page.locator('.vp-doc img').first()
   await cover.waitFor()
   await page.evaluate(()=>document.fonts.ready)
   assert.ok(await cover.evaluate(i=>i.complete&&i.naturalWidth===1200&&i.naturalHeight===630))
   assert.equal(await page.locator('.vp-doc table tbody tr').count(),2)
   await page.screenshot({path:dir+'/'+locale+'-'+size+'.png',fullPage:true})
   assert.equal(errors.length,0,errors.join('\n'))
   const links=await page.locator('.vp-doc a[href^="https://github.com/agateon/forge"]').evaluateAll(a=>a.map(x=>x.href))
   assert.equal(links.length,3)
   const home=await page.goto(origin+prefix+'/',{waitUntil:'networkidle'})
   assert.equal(home.status(),200)
   assert.ok((await page.locator('.ag-article').getAttribute('href')).includes(slug))
   await page.locator('.ag-article').click()
   await page.waitForURL(u=>u.pathname===prefix+slug)
   results.push({locale,size,article:'PASS',cover:'PASS',homeNavigation:'PASS',links})
   await ctx.close()
  }
 }
 await writeFile(dir+'/results.json',JSON.stringify(results,null,2))
 console.log(JSON.stringify(results,null,2))
} finally {await browser.close()}
