import { chromium } from 'playwright'
import { mkdir, writeFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const origin = process.env.PORTAL_ORIGIN || 'http://127.0.0.1:4173'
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

async function waitForText(page, selector, expected) {
  const loc = page.locator(selector, { hasText: expected }).first()
  await loc.waitFor({ state: 'visible', timeout: 5000 })
  return (await loc.innerText()).trim()
}

async function revealPageForScreenshot(page) {
  await page.evaluate(async () => {
    const step = Math.max(window.innerHeight * 0.75, 400)
    const maxScroll = document.documentElement.scrollHeight
    for (let y = 0; y <= maxScroll; y += step) {
      window.scrollTo(0, y)
      await new Promise((r) => setTimeout(r, 60))
    }
    window.scrollTo(0, 0)
  })
  await page.waitForTimeout(650)
}

async function checkInteractiveCopy(page, selector) {
  const btn = page.locator(selector).first()
  await btn.waitFor()
  await btn.click()
  const settled = page.locator(`${selector}[data-copy-state]:not([data-copy-state="idle"])`).first()
  await settled.waitFor({ timeout: 5000 })
  const state = await settled.getAttribute('data-copy-state')
  assert.ok(state === 'copied' || state === 'failed', `Unexpected copy state: ${state}`)
  return state
}

try {
  for (const [locale, root] of [['en-US', '/'], ['zh-CN', '/zh/']]) {
    const forgePath = root === '/' ? '/forge' : '/zh/forge'
    const productPath = root === '/' ? '/product' : '/zh/product'

    for (const [size, width, height] of [['desktop', 1440, 1000], ['mobile', 390, 844]]) {
      for (const theme of ['light', 'dark']) {
        const ctx = await browser.newContext({
          viewport: { width, height },
          locale,
          colorScheme: theme,
          permissions: ['clipboard-read', 'clipboard-write'],
        })
        await ctx.addInitScript((t) => {
          localStorage.setItem('agateon_locale_seen', '1')
          localStorage.setItem('vitepress-theme-appearance', t)
        }, theme)
        const page = await ctx.newPage()
        page.setDefaultTimeout(12000)
        const errors = []
        page.on('pageerror', (e) => errors.push(e.message))

        // 1. Load Home & verify structure + interactive Gate Console + receipt drawer + copy
        const res = await page.goto(origin + root, { waitUntil: 'networkidle' })
        assert.equal(res.status(), 200)
        await page.locator('main[data-page="home"] .ag-hero h1').waitFor()
        assert.equal(await page.locator('.ag-product').count(), 2)

        const homeTabs = page.locator('main[data-page="home"] .ag-console-tab')
        assert.equal(await homeTabs.count(), 3)
        await homeTabs.nth(1).click()
        assert.equal(await homeTabs.nth(1).getAttribute('aria-selected'), 'true')
        await waitForText(page, 'main[data-page="home"] .ag-verdict-code', '403')

        await homeTabs.nth(2).click()
        assert.equal(await homeTabs.nth(2).getAttribute('aria-selected'), 'true')
        await waitForText(page, 'main[data-page="home"] .ag-verdict-code', 'PASS')

        await homeTabs.nth(0).click()
        assert.equal(await homeTabs.nth(0).getAttribute('aria-selected'), 'true')
        await waitForText(page, 'main[data-page="home"] .ag-verdict-code', 'SELF_REVIEW_FORBIDDEN')

        const receiptBtn = page.locator('main[data-page="home"] .ag-receipt-toggle').first()
        await receiptBtn.click()
        await waitForText(page, 'main[data-page="home"] .ag-receipt-drawer', 'SELF_REVIEW_FORBIDDEN')
        await receiptBtn.click()

        const homeCopyState = await checkInteractiveCopy(page, 'main[data-page="home"] .ag-copy-btn')

        await revealPageForScreenshot(page)
        const info = await page.evaluate(() => ({
          width: innerWidth,
          scroll: document.documentElement.scrollWidth,
          heading: document.querySelector('main[data-page="home"] h1')?.textContent?.trim(),
          dark: document.documentElement.classList.contains('dark'),
          hiddenReveals: document.querySelectorAll('main[data-page="home"] [data-reveal]:not(.is-visible)').length,
        }))
        assert.ok(info.scroll <= width + 1, JSON.stringify(info))
        assert.equal(info.dark, theme === 'dark')
        assert.equal(info.hiddenReveals, 0, `Unrevealed sections on Home: ${info.hiddenReveals}`)
        assert.equal(errors.length, 0, errors.join('\n'))
        await page.screenshot({ path: `${dir}/${locale}-${size}-${theme}.png`, fullPage: true })

        // 2. Navigate Home -> Forge (wait deterministically for Forge component mount)
        await page.locator('main[data-page="home"] .ag-actions a').first().click()
        await page.waitForURL((u) => u.pathname === forgePath)
        const forgeHeading = page.locator('main[data-page="forge"] .ag-hero h1')
        await forgeHeading.waitFor({ timeout: 10000 })
        assert.equal((await forgeHeading.innerText()).trim(), 'Forge')

        // Verify all 3 Forge install modes switch cleanly + copy feedback
        const installTabs = page.locator('main[data-page="forge"] .ag-console-tab')
        assert.equal(await installTabs.count(), 3)
        const mode0Cmd = await waitForText(page, 'main[data-page="forge"] .ag-cmd-box code', 'install.sh')
        assert.ok(mode0Cmd.includes('FORGE_REF=') && mode0Cmd.includes('--require-sha'), mode0Cmd)

        await installTabs.nth(1).click()
        assert.equal(await installTabs.nth(1).getAttribute('aria-selected'), 'true')
        const mode1Cmd = await waitForText(page, 'main[data-page="forge"] .ag-cmd-box code', 'pipx install')
        assert.ok(mode1Cmd.includes('agateon_forge-') && mode1Cmd.includes('-py3-none-any.whl'), mode1Cmd)

        await installTabs.nth(2).click()
        assert.equal(await installTabs.nth(2).getAttribute('aria-selected'), 'true')
        const mode2Cmd = await waitForText(page, 'main[data-page="forge"] .ag-cmd-box code', '--offline')
        assert.ok(mode2Cmd.includes('--require-sha') && mode2Cmd.includes('--expected-sha'), mode2Cmd)

        const forgeCopyState = await checkInteractiveCopy(page, 'main[data-page="forge"] .ag-copy-btn')

        // Verify Forge capabilities explorer
        const forgeCapTabs = page.locator('main[data-page="forge"] .ag-explorer-btn')
        assert.equal(await forgeCapTabs.count(), 5)
        await forgeCapTabs.nth(2).click()
        assert.equal(await forgeCapTabs.nth(2).getAttribute('aria-selected'), 'true')
        await waitForText(page, 'main[data-page="forge"] .ag-explorer-panel', 'fail_on_warning_patterns')

        await revealPageForScreenshot(page)
        const forgeOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        assert.ok(forgeOverflow <= 1, `Forge overflow: ${forgeOverflow}`)
        await page.screenshot({ path: `${dir}/${locale}-${size}-${theme}-forge.png`, fullPage: true })

        // 3. Browser Back -> Home -> Navigate to Agateon (/product)
        await page.goBack()
        await page.locator('main[data-page="home"] .ag-hero h1').waitFor({ timeout: 10000 })
        await page.locator('main[data-page="home"] .ag-actions a').nth(1).click()
        await page.waitForURL((u) => u.pathname === productPath)
        const productHeading = page.locator('main[data-page="product"] .ag-hero h1')
        await productHeading.waitFor({ timeout: 10000 })
        assert.equal((await productHeading.innerText()).trim(), 'Agateon')

        // Verify Agateon public-safe scenario tabs + 5-stage explorer + guard simulation
        const scenarioTabs = page.locator('main[data-page="product"] .ag-console-tab')
        assert.equal(await scenarioTabs.count(), 3)
        await scenarioTabs.nth(1).click()
        assert.equal(await scenarioTabs.nth(1).getAttribute('aria-selected'), 'true')
        await waitForText(page, 'main[data-page="product"] .ag-verdict-code', 'PASS')

        await scenarioTabs.nth(2).click()
        assert.equal(await scenarioTabs.nth(2).getAttribute('aria-selected'), 'true')
        await waitForText(page, 'main[data-page="product"] .ag-verdict-code', 'REVERSIBLE')

        const stageTabs = page.locator('main[data-page="product"] .ag-explorer-btn')
        assert.equal(await stageTabs.count(), 5)
        await stageTabs.nth(2).click()
        assert.equal(await stageTabs.nth(2).getAttribute('aria-selected'), 'true')
        await waitForText(page, 'main[data-page="product"] .ag-explorer-panel', 'model_self_report')

        const guardBtn = page.locator('main[data-page="product"] .ag-guard-toggle').first()
        await guardBtn.click()
        assert.equal(await guardBtn.getAttribute('aria-pressed'), 'true')
        await waitForText(page, 'main[data-page="product"] .ag-guard-banner', 'model_self_report')
        await guardBtn.click()

        await revealPageForScreenshot(page)
        const productOverflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
        assert.ok(productOverflow <= 1, `Agateon overflow: ${productOverflow}`)
        await page.screenshot({ path: `${dir}/${locale}-${size}-${theme}-product.png`, fullPage: true })

        // 4. On desktop light, also test theme toggle & copy failure honesty
        let themeToggleOk = 'skipped'
        let copyFailureHonesty = 'skipped'
        if (size === 'desktop' && theme === 'light') {
          const toggleBtn = page.locator('.VPSwitchAppearance').first()
          await toggleBtn.click()
          const isDarkAfter = await page.evaluate(() => document.documentElement.classList.contains('dark'))
          assert.equal(isDarkAfter, true, 'Theme toggle must switch light -> dark')
          await toggleBtn.click()
          const isLightAfter = await page.evaluate(() => !document.documentElement.classList.contains('dark'))
          assert.equal(isLightAfter, true, 'Theme toggle must switch dark -> light')
          themeToggleOk = 'PASS'

          // Verify copy failure feedback when clipboard & execCommand are unavailable
          await page.goto(origin + forgePath, { waitUntil: 'networkidle' })
          await page.locator('main[data-page="forge"] .ag-hero h1').waitFor()
          await page.evaluate(() => {
            Object.defineProperty(navigator, 'clipboard', {
              value: { writeText: () => Promise.reject(new Error('denied')) },
              configurable: true,
            })
            document.execCommand = () => false
          })
          const failState = await checkInteractiveCopy(page, 'main[data-page="forge"] .ag-copy-btn')
          assert.equal(failState, 'failed', 'Copy button must report failed when clipboard & fallback fail')
          copyFailureHonesty = 'PASS'
        }

        assert.equal(errors.length, 0, errors.join('\n'))
        results.push({
          locale,
          size,
          theme,
          ...info,
          homeCopyState,
          forgeCopyState,
          forgeNavigation: 'PASS',
          productNavigation: 'PASS',
          themeToggleOk,
          copyFailureHonesty,
        })
        await ctx.close()
      }
    }
  }

  // 5. Verify all secondary routes render cleanly in real browser (not only HTTP 200)
  const routeCtx = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'en-US' })
  await routeCtx.addInitScript(() => localStorage.setItem('agateon_locale_seen', '1'))
  const routePage = await routeCtx.newPage()
  const routeErrors = []
  routePage.on('pageerror', (e) => routeErrors.push(e.message))
  for (const path of ['/research', '/about', '/blog/', '/zh/research', '/zh/about', '/zh/blog/']) {
    const res = await routePage.goto(origin + path, { waitUntil: 'networkidle' })
    assert.equal(res.status(), 200, path)
    const overflow = await routePage.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    assert.ok(overflow <= 1, `${path} horizontal overflow: ${overflow}`)
  }
  assert.equal(routeErrors.length, 0, routeErrors.join('\n'))
  await routeCtx.close()

  await writeFile(`${dir}/results.json`, JSON.stringify(results, null, 2))
  console.log(JSON.stringify(results, null, 2))
} finally {
  await browser.close()
}
