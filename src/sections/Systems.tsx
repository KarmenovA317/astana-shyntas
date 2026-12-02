import { useCallback, useRef, useState } from 'react'
import { systems, type SystemItem } from '../data/content'
import { useReveal } from '../hooks/useReveal'
import { presetCalculator } from '../lib/calcBus'
import { waLink } from '../config/site'
import SpotlightCard from '../components/reactbits/SpotlightCard'
import SectionHead from '../components/ui/SectionHead'
import Modal from '../components/ui/Modal'
import { IconArrowUpRight, IconCheck, IconWhatsApp } from '../components/ui/Icons'

// Bento: окна — крупная плитка слева, двери и перегородки — стопкой справа, фасады — широкая панорама снизу.
const layout: Record<string, string> = {
  windows: 'min-h-[440px] lg:min-h-0 lg:col-span-7 lg:row-span-2',
  doors: 'min-h-[360px] lg:min-h-0 lg:col-span-5',
  partitions: 'min-h-[360px] lg:min-h-0 lg:col-span-5',
  facades: 'min-h-[400px] lg:min-h-0 lg:col-span-12 lg:row-span-1',
}

export default function Systems() {
  const root = useRef<HTMLElement>(null)
  useReveal(root)
  const [active, setActive] = useState<SystemItem | null>(null)
  const close = useCallback(() => setActive(null), [])

  return (
    <section id="systems" ref={root} className="relative py-24 sm:py-32">
      <div className="container-x">
        <SectionHead
          eyebrow="Каталог систем"
          title={['Профильные системы', { text: 'под любую задачу', className: 'text-steel-mute' }]}
          lead="Четыре направления, одно производство. Нажмите на карточку — покажем характеристики и сразу посчитаем ваш вариант."
        />

        <div className="grid gap-4 lg:grid-flow-dense lg:grid-cols-12 lg:auto-rows-[310px]">
          {systems.map((s) => (
            <SpotlightCard
              key={s.id}
              className={`glass group cursor-pointer rounded-[26px] bg-ink-2/40 ${layout[s.id]}`}
              role="button"
              tabIndex={0}
              aria-label={`${s.title} — подробнее`}
              onClick={() => setActive(s)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setActive(s))}
            >
              <img
                src={`${s.image}-sm.webp`}
                alt=""
                loading="lazy"
                width={900}
                height={600}
                className="absolute inset-0 h-full w-full object-cover opacity-55 transition-[transform,opacity] duration-[1.4s] ease-[var(--ease-arch)] group-hover:scale-[1.05] group-hover:opacity-70"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/10" />
              <div className="relative z-[2] flex h-full flex-col justify-between p-6 sm:p-8">
                <div className="flex items-start justify-end">
                  <span className="grid h-11 w-11 place-items-center rounded-full border border-line-2 bg-ink/40 text-steel transition duration-500 group-hover:rotate-45 group-hover:border-brand group-hover:text-brand">
                    <IconArrowUpRight />
                  </span>
                </div>
                <div>
                  <h3 className="max-w-[16ch] text-[clamp(1.5rem,2.4vw,2.2rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-steel">{s.title}</h3>
                  <p className="mt-3 max-w-md text-[15px] leading-relaxed text-steel-dim">{s.lead}</p>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {s.tags.map((t) => (
                      <li key={t} className="rounded-full border border-line-2 bg-ink/40 px-3 py-1 text-[12px] text-steel-dim backdrop-blur">{t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </SpotlightCard>
          ))}
        </div>
      </div>

      <Modal open={!!active} onClose={close} label={active?.title ?? ''} size="xl">
        {active && (
          <div className="grid md:grid-cols-[1fr_1.05fr]">
            <div className="relative min-h-[240px] md:min-h-[560px]">
              <img src={`${active.image}.webp`} alt={active.title} className="absolute inset-0 h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-ink-2/90" />
            </div>
            <div className="p-6 sm:p-10">
              <div className="eyebrow mb-3">Система</div>
              <h3 className="pr-10 text-[clamp(1.7rem,3vw,2.5rem)] font-semibold leading-[1.05] tracking-[-0.03em]">{active.title}</h3>
              <p className="mt-4 leading-relaxed text-steel-dim">{active.lead}</p>

              <dl className="mt-8 divide-y divide-line border-y border-line">
                {active.specs.map((sp) => (
                  <div key={sp.k} className="flex items-baseline justify-between gap-6 py-3.5">
                    <dt className="text-[14px] text-steel-dim">{sp.k}</dt>
                    <dd className="text-right font-mono text-[13px] text-steel">{sp.v}</dd>
                  </div>
                ))}
              </dl>

              <ul className="mt-7 grid gap-3">
                {active.benefits.map((b) => (
                  <li key={b} className="flex gap-3 text-[15px] text-steel">
                    <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand/15 text-brand"><IconCheck width={13} height={13} /></span>
                    {b}
                  </li>
                ))}
              </ul>

              <div className="mt-9 flex flex-wrap gap-3">
                <button
                  data-autofocus
                  className="btn-primary"
                  onClick={() => {
                    const t = active.calcType
                    setActive(null)
                    presetCalculator(t)
                  }}
                >
                  Рассчитать этот вариант
                </button>
                <a className="btn-ghost" target="_blank" rel="noopener" href={waLink(`Здравствуйте! Интересует: ${active.title}. Подскажите по стоимости.`)}>
                  <IconWhatsApp width={18} height={18} className="text-[#25D366]" /> Спросить инженера
                </a>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  )
}
