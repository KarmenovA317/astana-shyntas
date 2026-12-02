// Растеризация чистого SVG-знака в прозрачные PNG (знак и полный логотип со словесной частью).
// Запуск: node scripts/brand/render_png.mjs
import { chromium } from 'playwright'
import { readFileSync } from 'node:fs'

const svg = readFileSync('public/brand/logo-mark.svg', 'utf8').replace('<svg ', '<svg style="display:block;width:100%;height:auto" ')
const word = (color) => `
  <div style="font:italic 700 118px/1 'Times New Roman',Times,serif;color:${color};letter-spacing:-1px;white-space:nowrap">Астана Шынтас</div>
  <div style="height:7px;background:${color};margin-top:14px"></div>`

const b = await chromium.launch()
const p = await b.newPage({ deviceScaleFactor: 1 })

await p.setViewportSize({ width: 882, height: 694 })
await p.setContent(`<body style="margin:0;background:transparent"><div style="width:882px">${svg}</div></body>`)
await p.screenshot({ path: 'public/brand/logo-mark@2x.png', omitBackground: true })

for (const [file, color] of [['public/brand/logo-full@2x.png', '#020202'], ['public/brand/logo-full-light@2x.png', '#E4EAF2']]) {
  await p.setViewportSize({ width: 1000, height: 1000 })
  await p.setContent(`<body style="margin:0;background:transparent"><div id="l" style="display:inline-flex;flex-direction:column;align-items:center;padding:24px">
    <div style="width:620px">${svg}</div><div style="margin-top:28px">${word(color)}</div></div></body>`)
  await p.locator('#l').screenshot({ path: file, omitBackground: true })
}
await b.close()
console.log('ok')
