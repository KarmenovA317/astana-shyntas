import { useRef, useState, type KeyboardEvent } from 'react'
import { asset } from '../lib/asset'
import { useReveal } from '../hooks/useReveal'
import { openConsult } from '../lib/uiBus'
import SectionHead from '../components/ui/SectionHead'
import ProfileSchema from '../components/ui/ProfileSchema'
import { partLegend, partsByMode, type AdvMode } from '../lib/profileParts'

const modes: { id: AdvMode; tab: string; value: string; title: string; text: string; facts: string[] }[] = [
  {
    id: 'noise',
    tab: 'Шумо\u00ADизоляция',
    value: '−42 дБ',
    title: 'Улица остаётся за стеклом',
    text: 'Двухкамерный стеклопакет со стёклами разной толщины и три контура уплотнителей гасят шум трассы до уровня тихой комнаты.',
    facts: ['Стеклопакет до 4-10-4-10-4 или триплекс', 'Три контура EPDM по периметру створки', 'Прижим створки регулируется под сезон'],
  },
  {
    id: 'frost',
    tab: 'Морозо\u00ADстойкость',
    value: '−40 °C',
    title: 'Рама не промерзает зимой',
    text: 'Полиамидный терморазрыв разделяет наружную и внутреннюю части профиля. Холод не проходит по металлу, на раме и стекле нет конденсата и наледи.',
    facts: ['Тёплый профиль с терморазрывом', 'Энергосберегающее i-стекло и аргон по запросу', 'Монтаж по ГОСТ с пароизоляцией шва'],
  },
  {
    id: 'life',
    tab: 'Срок службы',
    value: '50+ лет',
    title: 'Металл, который не стареет',
    text: 'Алюминий не гниёт, не рассыхается и не ржавеет. Порошковая окраска по RAL держит цвет десятилетиями, фурнитура обслуживается без демонтажа окна.',
    facts: ['Порошковая окраска по каталогу RAL', 'Не деформируется от перепадов температур', 'Гарантия на профиль до 7 лет'],
  },
]

export default function Advantages() {
  const root = useRef<HTMLElement>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const [mode, setMode] = useState<AdvMode>('noise')
  useReveal(root)
  const cur = modes.find((m) => m.id === mode)!

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
    e.preventDefault()
    const i = modes.findIndex((m) => m.id === mode)
    const next = (i + (e.key === 'ArrowRight' ? 1 : modes.length - 1)) % modes.length
    setMode(modes[next].id)
    tabs.current[next]?.focus()
  }

  return (
    <section id="advantages" ref={root} className="relative overflow-hidden py-24 sm:py-32">
      <img
        src={asset('images/arch/glass-corner-sm.webp')}
        alt=""
        aria-hidden
        loading="lazy"
        width={960}
        height={640}
        className="pointer-events-none absolute right-0 top-0 -z-10 h-[520px] w-[min(70vw,900px)] object-cover opacity-25 [mask-image:linear-gradient(200deg,#000_10%,transparent_70%)]"
      />
      <div className="container-x">
        <SectionHead
          eyebrow="Технологии профиля"
          title={['Что внутри', { text: 'алюминиевой системы', className: 'text-steel-mute' }]}
          lead="Переключайте режимы: схема разреза покажет, какие детали окна отвечают за тишину, тепло и долговечность."
        />

        <div data-reveal className="grid gap-4 lg:grid-cols-[1fr_1.15fr]">
          <div className="glass flex flex-col rounded-[26px] bg-ink/50 p-5 sm:p-8">
            <div role="tablist" aria-label="Характеристики профиля" onKeyDown={onKey} className="grid grid-cols-3 gap-1 rounded-2xl border border-line bg-ink/60 p-1">
              {modes.map((m, i) => (
                <button
                  key={m.id}
                  ref={(el) => {
                    tabs.current[i] = el
                  }}
                  role="tab"
                  id={`adv-tab-${m.id}`}
                  aria-selected={mode === m.id}
                  aria-controls="adv-panel"
                  tabIndex={mode === m.id ? 0 : -1}
                  onClick={() => setMode(m.id)}
                  className={`rounded-xl px-1 py-2.5 text-[12px] font-semibold leading-tight transition min-[400px]:text-[12.5px] sm:px-2 sm:text-[14px] ${
                    mode === m.id ? 'bg-brand text-[#06132e] shadow-[0_8px_24px_-10px_rgba(62,118,239,.8)]' : 'text-steel-dim hover:text-steel'
                  }`}
                >
                  {m.tab}
                </button>
              ))}
            </div>

            <div id="adv-panel" role="tabpanel" aria-labelledby={`adv-tab-${mode}`} aria-live="polite" className="mt-8 flex flex-1 flex-col">
              <div className="text-[clamp(3.2rem,7vw,5.2rem)] font-semibold leading-none tracking-[-0.05em] text-steel tabular-nums">
                {cur.value}
              </div>
              <h3 className="mt-5 text-[clamp(1.3rem,2.2vw,1.7rem)] font-semibold tracking-[-0.02em] text-steel">{cur.title}</h3>
              <p className="mt-3 max-w-md leading-relaxed text-steel-dim">{cur.text}</p>
              <ul className="mt-6 grid gap-2.5">
                {cur.facts.map((f) => (
                  <li key={f} className="flex items-start gap-3 text-[15px] text-steel">
                    <span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />
                    {f}
                  </li>
                ))}
              </ul>
              <div className="mt-auto pt-8">
                <button type="button" className="btn-ghost" onClick={() => openConsult(`Технологии: ${cur.tab.replace(/\u00AD/g, '').toLowerCase()}`)}>
                  Подобрать систему с инженером
                </button>
              </div>
            </div>
          </div>

          <figure className="glass blueprint-bg relative overflow-hidden rounded-[26px] bg-ink/60 p-4 sm:p-6">
            <ProfileSchema mode={mode} />
            <figcaption className="mt-2 grid gap-2 border-t border-line pt-4 sm:grid-cols-2">
              {partLegend.map((p) => {
                const on = partsByMode[mode].includes(p.id)
                return (
                  <div key={p.id} className={`flex items-start gap-2.5 text-[13px] leading-snug transition-colors duration-500 ${on ? 'text-steel' : 'text-steel-mute'}`}>
                    <span className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[11px] font-bold transition-colors duration-500 ${on ? 'bg-brand text-[#06132e]' : 'bg-ink-3 text-steel-dim'}`}>{p.n}</span>
                    {p.label}
                  </div>
                )
              })}
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  )
}
