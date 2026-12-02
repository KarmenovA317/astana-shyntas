import { useEffect, useMemo, useRef, useState } from 'react'
import { pricing, site, waLink } from '../config/site'
import { onCalcPreset, type ConstructionType } from '../lib/calcBus'
import { buildCells, colors, fmt, fmtMm, modeLabel, quote, typeMeta, type ColorId, type Glass, type Profile, type SashMode } from '../lib/calc'
import { gsap, prefersReducedMotion } from '../lib/motion'
import { useReveal } from '../hooks/useReveal'
import SectionHead from '../components/ui/SectionHead'
import Blueprint from '../components/ui/Blueprint'
import MagneticButton from '../components/reactbits/MagneticButton'
import { IconWhatsApp } from '../components/ui/Icons'

const types = Object.keys(typeMeta) as ConstructionType[]
const glassShort: Record<Glass, string> = { single: '1-камерный', double: '2-камерный', energy: 'Энерго i-стекло' }

function TypeGlyph({ t }: { t: ConstructionType }) {
  const common = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.5 }
  return (
    <svg width="34" height="34" viewBox="0 0 34 34" aria-hidden>
      {t === 'w1' && <rect x="9" y="5" width="16" height="24" rx="1.5" {...common} />}
      {t === 'w2' && (<><rect x="5" y="6" width="24" height="22" rx="1.5" {...common} /><path d="M17 6v22" {...common} /></>)}
      {t === 'w3' && (<><rect x="3" y="7" width="28" height="20" rx="1.5" {...common} /><path d="M12.3 7v20M21.7 7v20" {...common} /></>)}
      {t === 'door' && (<><rect x="9" y="3" width="16" height="28" rx="1.5" {...common} /><path d="M9 9h16" {...common} /><path d="M21.5 19v3" {...common} strokeWidth={2} /></>)}
      {t === 'vitrage' && (<><rect x="3" y="3" width="28" height="28" rx="1.5" {...common} /><path d="M12.3 3v28M21.7 3v28M3 17h28" {...common} /></>)}
      {t === 'sliding' && (<><rect x="3" y="7" width="28" height="21" rx="1.5" {...common} /><path d="M17 7v21M10 17.5h14M13 14.5l-3 3 3 3" {...common} /></>)}
    </svg>
  )
}

function Slider({ label, value, min, max, step, onChange }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void }) {
  const p = ((value - min) / (max - min)) * 100
  const id = `sl-${label}`
  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between">
        <label htmlFor={id} className="text-[14px] text-steel-dim">{label}</label>
        <div className="flex items-baseline gap-1.5 rounded-lg border border-line bg-ink/60 px-2.5 py-1">
          <input
            type="number"
            aria-label={`${label}, мм`}
            value={value}
            min={min}
            max={max}
            step={step}
            onChange={(e) => onChange(Number(e.target.value))}
            onBlur={(e) => onChange(Math.min(max, Math.max(min, Number(e.target.value) || min)))}
            className="w-[4.6ch] bg-transparent text-right font-mono text-[15px] text-steel outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
          />
          <span className="font-mono text-[11px] text-steel-mute">мм</span>
        </div>
      </div>
      <input id={id} type="range" className="range" min={min} max={max} step={step} value={value} style={{ ['--p' as string]: `${p}%` }} onChange={(e) => onChange(Number(e.target.value))} />
      <div className="mt-2 flex justify-between font-mono text-[10.5px] text-steel-mute">
        <span>{fmtMm(min)}</span>
        <span>{fmtMm(max)}</span>
      </div>
    </div>
  )
}

function Seg<T extends string>({ value, options, onChange, name }: { value: T; options: { id: T; label: string; sub?: string }[]; onChange: (v: T) => void; name: string }) {
  return (
    <div role="radiogroup" aria-label={name} className={`grid gap-2 ${options.length > 2 ? 'grid-cols-1 min-[440px]:grid-cols-3' : 'grid-cols-2'}`}>
      {options.map((o) => (
        <button
          key={o.id}
          role="radio"
          aria-checked={value === o.id}
          onClick={() => onChange(o.id)}
          className={`rounded-xl border px-3 py-3 text-left transition ${value === o.id ? 'border-brand/70 bg-brand/10 text-steel' : 'border-line bg-white/[0.02] text-steel-dim hover:border-line-2 hover:text-steel'}`}
        >
          <div className="text-[13.5px] font-semibold leading-tight [overflow-wrap:anywhere]">{o.label}</div>
          {o.sub && <div className="mt-1 text-[12px] leading-snug text-steel-mute">{o.sub}</div>}
        </button>
      ))}
    </div>
  )
}

export default function Calculator() {
  const root = useRef<HTMLElement>(null)
  const drawRef = useRef<HTMLDivElement>(null)
  const totalRef = useRef<HTMLSpanElement>(null)
  useReveal(root)

  const [type, setType] = useState<ConstructionType>('w2')
  const [W, setW] = useState(typeMeta.w2.w[2])
  const [H, setH] = useState(typeMeta.w2.h[2])
  const [modes, setModes] = useState<SashMode[]>([])
  const [profile, setProfile] = useState<Profile>('warm')
  const [glass, setGlass] = useState<Glass>('double')
  const [color, setColor] = useState<ColorId>('graphite')

  const selectType = (t: ConstructionType) => {
    setType(t)
    setW(typeMeta[t].w[2])
    setH(typeMeta[t].h[2])
    setModes([])
    if (drawRef.current && !prefersReducedMotion()) {
      gsap.fromTo(drawRef.current, { opacity: 0.2, scale: 0.97 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'expo.out' })
    }
  }

  useEffect(() => onCalcPreset(selectType), [])

  const meta = typeMeta[type]
  const cW = Math.min(meta.w[1], Math.max(meta.w[0], W || meta.w[0]))
  const cH = Math.min(meta.h[1], Math.max(meta.h[0], H || meta.h[0]))
  const cells = useMemo(() => buildCells(type, cW, cH, modes), [type, cW, cH, modes])
  const q = useMemo(() => quote(type, cW, cH, cells, profile, glass, color), [type, cW, cH, cells, profile, glass, color])
  const colorObj = colors.find((c) => c.id === color)!

  // плавное «перекатывание» итоговой суммы
  const shown = useRef(q.total)
  useEffect(() => {
    const el = totalRef.current
    if (!el) return
    const obj = { v: shown.current }
    const tw = gsap.to(obj, {
      v: q.total,
      duration: prefersReducedMotion() ? 0 : 0.6,
      ease: 'power3.out',
      onUpdate: () => {
        el.textContent = fmt(Math.round(obj.v / 1000) * 1000)
      },
    })
    shown.current = q.total
    return () => {
      tw.kill()
    }
  }, [q.total])

  const cycle = (i: number) => {
    const c = cells[i]
    if (!c.editable) return
    const next = c.modes[(c.modes.indexOf(c.mode) + 1) % c.modes.length]
    const arr = cells.map((x) => x.mode)
    arr[i] = next
    setModes(arr)
  }

  const sashSummary = (() => {
    const counts = new Map<string, number>()
    cells.filter((c) => c.editable || cells.length === 1).forEach((c) => counts.set(modeLabel[c.mode], (counts.get(modeLabel[c.mode]) ?? 0) + 1))
    return Array.from(counts.entries()).map(([k, v]) => (v > 1 ? `${k} × ${v}` : k)).join(', ')
  })()

  const message = [
    'Здравствуйте! Техническое задание из калькулятора на сайте:',
    `1. Конструкция: ${meta.label}`,
    `2. Размер: ${fmtMm(cW)} × ${fmtMm(cH)} мм (${q.area.toFixed(2)} м²)`,
    `3. Створки: ${sashSummary}`,
    `4. Профиль: ${pricing.profile[profile].label}`,
    `5. Стеклопакет: ${pricing.glass[glass].label} ${pricing.glass[glass].spec}`,
    `6. Цвет: ${colorObj.label}`,
    `Ориентировочно: ${fmt(q.total)} ₸, рассрочка ${fmt(q.monthly)} ₸/мес на ${site.installmentMonths} мес.`,
    '',
    'Хочу уточнить цену и записаться на бесплатный замер.',
  ].join('\n')

  return (
    <section id="calculator" ref={root} className="relative scroll-mt-20 border-y border-line bg-ink-2/50 py-24 sm:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(226,232,240,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(226,232,240,.035)_1px,transparent_1px)] bg-[size:28px_28px] [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />
      <div className="container-x relative">
        <SectionHead
          eyebrow="Конструктор и калькулятор"
          title={['Соберите конструкцию —', { text: 'увидите цену сразу', className: 'text-steel-mute' }]}
          lead={<>Задайте размеры, тип створок, профиль и стеклопакет. Нажмите на створку на чертеже, чтобы сменить тип открывания. Точную цену инженер зафиксирует после бесплатного замера.</>}
        />

        <div data-reveal className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
          {/* drawing */}
          <div className="glass relative flex flex-col overflow-hidden rounded-[26px] bg-ink/60">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
              <div className="label text-steel-mute">
                Чертёж: <span className="text-steel">{meta.label}</span>
              </div>
              <div className="flex items-center gap-4 text-[12px] text-steel-mute">
                <span className="flex items-center gap-1.5"><span className="h-px w-4 border-t border-dashed border-brand" /> поворот</span>
                <span className="flex items-center gap-1.5"><span className="h-px w-4 border-t border-dashed border-ice" /> откид</span>
                <span className="flex items-center gap-1.5"><span className="h-px w-4 border-t border-brand" /> сдвиг</span>
              </div>
            </div>
            <div ref={drawRef} className="relative aspect-[4/3] w-full p-3 sm:p-6">
              <Blueprint W={cW} H={cH} cells={cells} frameHex={colorObj.hex} onCellClick={cycle} />
            </div>
            <div className="grid grid-cols-3 divide-x divide-line border-t border-line">
              <div className="px-4 py-3.5 sm:px-6">
                <div className="label text-steel-mute">площадь</div>
                <div className="mt-1 font-mono text-[15px] tabular-nums text-steel">{q.area.toFixed(2)} м²</div>
              </div>
              <div className="px-4 py-3.5 sm:px-6">
                <div className="label text-steel-mute">открывающихся</div>
                <div className="mt-1 font-mono text-[15px] tabular-nums text-steel">{q.openings} из {cells.filter((c) => c.editable || cells.length === 1).length}</div>
              </div>
              <div className="px-4 py-3.5 sm:px-6">
                <div className="label text-steel-mute">стеклопакет</div>
                <div className="mt-1 truncate font-mono text-[15px] tabular-nums text-steel">U {pricing.glass[glass].u}</div>
              </div>
            </div>
          </div>

          {/* controls */}
          <div className="glass flex flex-col gap-7 rounded-[26px] bg-ink/60 p-5 sm:p-7">
            <div>
              <div className="mb-3 text-[14px] text-steel-dim">Тип конструкции</div>
              <div role="radiogroup" aria-label="Тип конструкции" className="grid grid-cols-3 gap-2 sm:grid-cols-6 lg:grid-cols-3 xl:grid-cols-6">
                {types.map((t) => (
                  <button
                    key={t}
                    role="radio"
                    aria-checked={type === t}
                    aria-label={typeMeta[t].label}
                    onClick={() => selectType(t)}
                    className={`flex flex-col items-center gap-1.5 rounded-xl border px-1 py-2.5 transition ${type === t ? 'border-brand/70 bg-brand/10 text-brand' : 'border-line text-steel-dim hover:border-line-2 hover:text-steel'}`}
                  >
                    <TypeGlyph t={t} />
                    <span className="text-center text-[10.5px] font-medium leading-tight">{typeMeta[t].short}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-6">
              <Slider label="Ширина" value={W} min={meta.w[0]} max={meta.w[1]} step={10} onChange={setW} />
              <Slider label="Высота" value={H} min={meta.h[0]} max={meta.h[1]} step={10} onChange={setH} />
            </div>

            <div>
              <div className="mb-3 text-[14px] text-steel-dim">Профиль</div>
              <Seg
                name="Профиль"
                value={profile}
                onChange={setProfile}
                options={[
                  { id: 'warm', label: 'Тёплый', sub: 'с терморазрывом, для жилья' },
                  { id: 'cold', label: 'Холодный', sub: 'балконы и перегородки' },
                ]}
              />
            </div>

            <div>
              <div className="mb-3 text-[14px] text-steel-dim">Стеклопакет</div>
              <Seg
                name="Стеклопакет"
                value={glass}
                onChange={setGlass}
                options={(Object.keys(pricing.glass) as Glass[]).map((g) => ({ id: g, label: glassShort[g], sub: pricing.glass[g].spec }))}
              />
            </div>

            <div>
              <div className="mb-3 flex items-baseline justify-between text-[14px] text-steel-dim">
                Цвет профиля <span className="text-[12.5px] text-steel">{colorObj.label}</span>
              </div>
              <div role="radiogroup" aria-label="Цвет профиля" className="flex flex-wrap gap-2.5">
                {colors.map((c) => (
                  <button
                    key={c.id}
                    role="radio"
                    aria-checked={color === c.id}
                    aria-label={c.label}
                    onClick={() => setColor(c.id)}
                    className={`h-9 w-9 rounded-full border-2 transition ${color === c.id ? 'scale-110 border-brand' : 'border-line-2 hover:border-steel-mute'}`}
                    style={{ background: `linear-gradient(145deg, ${c.hex}, ${c.hex}cc)` }}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* result bar */}
        <div data-reveal className="glass mt-4 grid gap-6 rounded-[26px] bg-gradient-to-r from-brand/[0.09] to-transparent p-5 sm:p-7 lg:grid-cols-[1fr_auto] lg:items-center">
          <div className="grid gap-6 sm:grid-cols-[auto_1fr] sm:items-end sm:gap-10">
            <div>
              <div className="label text-steel-mute">Ориентировочная стоимость под ключ</div>
              <div className="mt-2 flex items-baseline gap-2 text-[clamp(2.2rem,4.6vw,3.4rem)] font-semibold leading-none tracking-[-0.04em] text-steel">
                <span ref={totalRef} data-total className="tabular-nums">{fmt(q.total)}</span>
                <span className="text-[0.5em] font-medium text-steel-dim">₸</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-x-8 gap-y-3 text-[14px]">
              <div>
                <div className="label text-steel-mute">рассрочка 0%</div>
                <div className="mt-1 text-steel"><span className="font-mono tabular-nums text-brand">{fmt(q.monthly)} ₸</span> в месяц, {site.installmentMonths} мес</div>
              </div>
              <div>
                <div className="label text-steel-mute">включено</div>
                <div className="mt-1 text-steel">замер, доставка и монтаж</div>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2 lg:items-end">
            <MagneticButton href={waLink(message)} target="_blank" rel="noopener" wrapClassName="block w-full sm:inline-block sm:w-auto" className="btn-primary w-full !py-4" strength={0.25}>
              <IconWhatsApp width={19} height={19} /> Отправить ТЗ инженеру в WhatsApp
            </MagneticButton>
            <p className="text-[12px] text-steel-mute">Цена ориентировочная. Точная — после бесплатного замера, без обязательств.</p>
          </div>
        </div>
      </div>
    </section>
  )
}
