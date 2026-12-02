// QA интерактива: hero → модалка консультации, режимы «Технологий», модалка системы → пресет калькулятора,
// смена створки, раздвижной портал, фирменный цвет, ТЗ в WhatsApp, маска телефона, валидация, политики,
// лайтбокс объектов → «Обсудить похожий проект», оригинал отзыва, мобильная панель связи.
import { chromium } from 'playwright'
const URL = process.env.QA_URL || 'http://localhost:4173/'
const OUT = process.env.QA_OUT || '../qa_screenshots'
const b = await chromium.launch()
const results = {}
const wait = (p, ms) => p.waitForTimeout(ms)

for (const vp of [{ n: 'desktop', w: 1440, h: 900, m: false }, { n: 'mobile', w: 390, h: 844, m: true }]) {
  const ctx = await b.newContext({ viewport: { width: vp.w, height: vp.h }, isMobile: vp.m, hasTouch: vp.m })
  const p = await ctx.newPage()
  const errs = []
  p.on('pageerror', (e) => errs.push(String(e)))
  p.on('console', (m) => m.type() === 'error' && errs.push(m.text()))
  await p.goto(URL, { waitUntil: 'networkidle' })
  await wait(p, 1500)
  const r = {}

  // 1. hero → модалка консультации
  await p.locator('#top').getByRole('button', { name: 'Консультация инженера' }).click()
  await wait(p, 900)
  r.consultModal = await p.getByRole('heading', { name: 'Бесплатная консультация и замер' }).isVisible()
  r.consultRequisites = await p.locator('[role="dialog"]').getByText('880624301766', { exact: true }).isVisible()
  await p.screenshot({ path: `${OUT}/${vp.n}-modal-consult.png` })
  await p.keyboard.press('Escape')
  await wait(p, 500)

  // 2. технологии: переключение режимов
  await p.locator('#advantages').scrollIntoViewIfNeeded()
  await wait(p, 900)
  await p.getByRole('tab', { name: /Морозо\u00AD?стойкость/ }).click()
  await wait(p, 1400)
  r.advFrost = /−40 °C/.test(await p.locator('#adv-panel').textContent())
  r.advFrostFx = (await p.locator('#advantages [data-fx="frost"]').count()) === 1
  await p.locator('#advantages').screenshot({ path: `${OUT}/${vp.n}-advantages-frost.png` })
  await p.getByRole('tab', { name: 'Срок службы' }).click()
  await wait(p, 900)
  r.advLife = /50\+ лет/.test(await p.locator('#adv-panel').textContent())

  // 3. карточка системы → модалка → пресет калькулятора
  const card = p.locator('[aria-label="Фасадное остекление и витражи — подробнее"]')
  await card.scrollIntoViewIfNeeded()
  await wait(p, 900)
  await card.click()
  await wait(p, 900)
  r.systemModal = await p.locator('[role="dialog"]').isVisible()
  await p.screenshot({ path: `${OUT}/${vp.n}-modal-system.png` })
  await p.getByRole('button', { name: /Рассчитать этот вариант/ }).click()
  await wait(p, 2200)
  r.presetVitrage = await p.locator('[role="radio"][aria-label="Витраж / фасад"]').getAttribute('aria-checked')

  // 4. клик по створке на чертеже меняет цену
  const total = p.locator('#calculator [data-total]')
  const before = await total.textContent()
  await p.locator('#calculator g[role="button"]').first().click()
  await wait(p, 900)
  r.sashToggleChangesPrice = before !== (await total.textContent())

  // 5. раздвижной портал + фирменный цвет
  await p.locator('[role="radio"][aria-label="Раздвижной портал"]').click()
  await wait(p, 900)
  r.slidingPanels = await p.locator('#calculator g[role="button"]').count()
  const beforeColor = await total.textContent()
  await p.locator('[role="radio"][aria-label="Фирменный синий Астана Шынтас"]').click()
  await wait(p, 900)
  r.brandColorChangesPrice = beforeColor !== (await total.textContent())
  await p.locator('#calculator').screenshot({ path: `${OUT}/${vp.n}-calculator-sliding.png` })

  // 6. ТЗ в WhatsApp
  const href = await p.getByRole('link', { name: /Отправить ТЗ инженеру/ }).getAttribute('href')
  const msg = decodeURIComponent(href.split('text=')[1])
  r.waNumberOk = href.startsWith('https://wa.me/77755580888')
  r.waHasParams = /Раздвижной портал/.test(msg) && /Фирменный синий/.test(msg) && /мм/.test(msg) && /₸/.test(msg)
  r.waSample = msg.split('\n').slice(0, 3).join(' / ')

  // 7. форма: валидация + маска
  await p.locator('#contacts').scrollIntoViewIfNeeded()
  await wait(p, 900)
  await p.locator('#contacts').getByRole('button', { name: 'Получить консультацию' }).click()
  r.validationShown = ((await p.locator('#contacts [role="alert"]').textContent()) || '').length > 0
  r.focusOnFirstError = await p.evaluate(() => document.activeElement?.getAttribute('name') === 'name')
  const phone = p.locator('#contacts input[type="tel"]')
  await phone.click()
  await phone.pressSequentially('87011234567')
  r.phoneMasked = await phone.inputValue()
  await p.locator('#contacts input[autocomplete="name"]').fill('Тест')
  await p.locator('#contacts').screenshot({ path: `${OUT}/${vp.n}-contact-form-filled.png` })

  // 8. политика конфиденциальности + реквизиты
  await p.getByRole('button', { name: 'политикой конфиденциальности' }).click()
  await wait(p, 800)
  r.privacyModal = await p.getByRole('heading', { name: 'Политика конфиденциальности' }).isVisible()
  r.privacyRequisites = await p.locator('[role="dialog"]').getByText('880624301766', { exact: true }).isVisible()
  await p.screenshot({ path: `${OUT}/${vp.n}-modal-privacy.png` })
  await p.keyboard.press('Escape')
  await wait(p, 500)
  r.escCloses = !(await p.locator('[role="dialog"]').count())

  // 9. фильтр объектов + лайтбокс + «Обсудить похожий проект»
  await p.locator('#projects').scrollIntoViewIfNeeded()
  await wait(p, 800)
  await p.getByRole('tab', { name: /Перегородки/ }).click()
  await wait(p, 1000)
  r.filterCount = await p.locator('#projects [data-card]').count()
  await p.locator('#projects [data-card]').first().click()
  await wait(p, 1000)
  r.lightboxImgLoaded = await p.locator('[role="dialog"] img').evaluate((i) => i.complete && i.naturalWidth > 0)
  await p.screenshot({ path: `${OUT}/${vp.n}-lightbox.png` })
  await p.getByRole('button', { name: 'Обсудить похожий проект' }).click()
  await wait(p, 900)
  r.lightboxToConsult = await p.getByRole('heading', { name: 'Бесплатная консультация и замер' }).isVisible()
  await p.keyboard.press('Escape')
  await wait(p, 500)

  // 10. отзыв — оригинал
  await p.locator('#reviews').scrollIntoViewIfNeeded()
  await wait(p, 800)
  await p.getByRole('button', { name: 'Оригинал отзыва' }).first().click()
  await wait(p, 900)
  r.reviewProofLoaded = await p.locator('[role="dialog"] img').evaluate((i) => i.complete && i.naturalWidth > 0)
  await p.keyboard.press('Escape')
  await wait(p, 400)

  // 11. мобильная панель связи
  if (vp.m) r.mobileContactBar = await p.locator('[data-mobile-bar]').isVisible()

  r.noHorizontalScroll = await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
  r.pageErrors = errs
  results[vp.n] = r
  await ctx.close()
}
await b.close()
console.log(JSON.stringify(results, null, 2))

const expectTrue = ['consultModal', 'consultRequisites', 'advFrost', 'advFrostFx', 'advLife', 'systemModal', 'sashToggleChangesPrice', 'brandColorChangesPrice',
  'waNumberOk', 'waHasParams', 'validationShown', 'focusOnFirstError', 'privacyModal', 'privacyRequisites', 'escCloses', 'lightboxImgLoaded', 'lightboxToConsult',
  'reviewProofLoaded', 'noHorizontalScroll']
const failed = []
for (const [vp, r] of Object.entries(results)) {
  for (const k of expectTrue) if (r[k] !== true) failed.push(`${vp}.${k}=${r[k]}`)
  if (r.presetVitrage !== 'true') failed.push(`${vp}.presetVitrage`)
  if (r.slidingPanels < 2) failed.push(`${vp}.slidingPanels`)
  if (r.phoneMasked !== '+7 (701) 123-45-67') failed.push(`${vp}.phoneMasked=${r.phoneMasked}`)
  if (r.filterCount !== 5) failed.push(`${vp}.filterCount=${r.filterCount}`)
  if (vp === 'mobile' && r.mobileContactBar !== true) failed.push('mobile.mobileContactBar')
  if (r.pageErrors.length) failed.push(`${vp}.pageErrors`)
}
console.log(failed.length ? `FAILED: ${failed.join(', ')}` : 'ALL INTERACTION CHECKS PASSED')
process.exit(failed.length ? 1 : 0)
