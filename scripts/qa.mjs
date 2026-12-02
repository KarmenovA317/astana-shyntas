// QA: скриншоты секций на Desktop 1440x900 и Mobile 390x844, проверка картинок, горизонтального скролла, CLS и ошибок консоли.
import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'

const URL = process.env.QA_URL || 'http://localhost:5173/'
const OUT = process.env.QA_OUT || '../qa_screenshots'
mkdirSync(OUT, { recursive: true })
const sections = ['top', 'systems', 'advantages', 'calculator', 'process', 'projects', 'reviews', 'contacts']
const viewports = [
  { name: 'desktop', width: 1440, height: 900, isMobile: false },
  { name: 'mobile', width: 390, height: 844, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
  // ноутбук: только проверки (шапка с 7 пунктами меню, сетки), без скриншотов секций
  { name: 'laptop', width: 1024, height: 768, isMobile: false, checksOnly: true },
]
const report = []
const browser = await chromium.launch()
for (const vp of viewports) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: vp.isMobile, hasTouch: !!vp.hasTouch, deviceScaleFactor: vp.deviceScaleFactor || 1, locale: 'ru-RU' })
  const page = await ctx.newPage()
  const errors = []
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  page.on('pageerror', (e) => errors.push(String(e)))
  page.on('response', (r) => r.status() >= 400 && errors.push(`HTTP ${r.status()} ${r.url()}`))
  page.on('requestfailed', (r) => errors.push(`FAILED ${r.url()} ${r.failure()?.errorText}`))
  await page.addInitScript(() => {
    window.__cls = 0
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value }).observe({ type: 'layout-shift', buffered: true })
  })
  await page.goto(URL, { waitUntil: 'networkidle' })
  await page.waitForTimeout(2500)
  // прокрутка всей страницы, чтобы сработали lazy-load и ScrollTrigger
  const h = await page.evaluate(() => document.documentElement.scrollHeight)
  for (let y = 0; y < h; y += 500) { await page.evaluate((v) => window.scrollTo(0, v), y); await page.waitForTimeout(140) }
  await page.waitForTimeout(1200)
  for (const id of vp.checksOnly ? [] : sections) {
    await page.evaluate((i) => { const el = document.getElementById(i); window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - (i === 'top' ? 0 : 70)) }, id)
    await page.waitForTimeout(1300)
    await page.screenshot({ path: `${OUT}/${vp.name}-${id}.png` })
  }
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await page.waitForTimeout(1000)
  if (!vp.checksOnly) {
    await page.screenshot({ path: `${OUT}/${vp.name}-footer.png` })
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.waitForTimeout(800)
    await page.screenshot({ path: `${OUT}/${vp.name}-fullpage.png`, fullPage: true })
  }
  const headerOverflow = await page.evaluate(() => {
    const h = document.querySelector('header > div')
    return h ? h.scrollWidth > h.clientWidth + 1 : false
  })
  const res = await page.evaluate(() => {
    const imgs = [...document.images].map((i) => ({ src: i.currentSrc || i.src, ok: i.complete && i.naturalWidth > 0 }))
    return {
      images: imgs.length,
      brokenImages: imgs.filter((i) => !i.ok).map((i) => i.src),
      horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      cls: Number(window.__cls.toFixed(4)),
    }
  })
  report.push({ viewport: vp.name, ...res, headerOverflow, consoleErrors: errors })
  await ctx.close()
}
await browser.close()
console.log(JSON.stringify(report, null, 2))
const bad = report.some((r) => r.brokenImages.length || r.horizontalOverflow || r.headerOverflow || r.consoleErrors.length || r.cls > 0.01)
process.exit(bad ? 1 : 0)
