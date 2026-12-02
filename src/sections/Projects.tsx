import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { projectCats, projects, type ProjectCat } from '../data/content'
import { gsap, prefersReducedMotion, ScrollTrigger, useGSAP } from '../lib/motion'
import { openConsult } from '../lib/uiBus'
import { useReveal } from '../hooks/useReveal'
import SectionHead from '../components/ui/SectionHead'
import Modal from '../components/ui/Modal'
import { IconArrow, IconPin } from '../components/ui/Icons'

export default function Projects() {
  const root = useRef<HTMLElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  useReveal(root)
  const [cat, setCat] = useState<ProjectCat>('all')
  const [idx, setIdx] = useState<number | null>(null)

  const list = useMemo(() => (cat === 'all' ? projects : projects.filter((p) => p.cat === cat)), [cat])
  const close = useCallback(() => setIdx(null), [])

  // Перестроение сетки при смене фильтра
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      gsap.fromTo('[data-card]', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, ease: 'expo.out', stagger: 0.05, onComplete: () => ScrollTrigger.refresh() })
    },
    { scope: grid, dependencies: [cat] },
  )

  useEffect(() => {
    if (idx === null) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') setIdx((i) => (i === null ? i : (i + 1) % list.length))
      if (e.key === 'ArrowLeft') setIdx((i) => (i === null ? i : (i - 1 + list.length) % list.length))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [idx, list.length])

  const current = idx !== null ? list[idx] : null

  return (
    <section id="projects" ref={root} className="relative py-24 sm:py-32">
      <div className="container-x">
        <SectionHead
          eyebrow="Наши объекты"
          title={['Реализованные проекты', { text: 'в Астане и области', className: 'text-steel-mute' }]}
          lead="Коттеджи, офисы, входные группы и коммерческие фасады в Астане и области. Выберите категорию и откройте объект — покажем задачу и решение."
        />

        <div data-reveal className="-mx-5 mb-8 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Категории объектов">
          {projectCats.map((c) => {
            const count = c.id === 'all' ? projects.length : projects.filter((p) => p.cat === c.id).length
            return (
              <button
                key={c.id}
                role="tab"
                aria-selected={cat === c.id}
                onClick={() => setCat(c.id)}
                className={`shrink-0 rounded-full border px-4 py-2.5 text-[13.5px] font-medium transition ${cat === c.id ? 'border-brand bg-brand text-ink' : 'border-line-2 text-steel-dim hover:text-steel'}`}
              >
                {c.label} <span className={`ml-1 font-mono text-[11px] tabular-nums ${cat === c.id ? 'text-ink/60' : 'text-steel-mute'}`}>{count}</span>
              </button>
            )
          })}
        </div>

        <div ref={grid} className="grid auto-rows-[280px] gap-4 sm:grid-flow-dense sm:grid-cols-2 sm:auto-rows-[250px] lg:grid-cols-3 lg:auto-rows-[270px]">
          {list.map((p, i) => (
            <button
              key={p.img}
              data-card
              onClick={() => setIdx(i)}
              className={`group relative overflow-hidden rounded-[22px] border border-line bg-ink-2 text-left ${i % 6 === 0 && list.length > 3 ? 'sm:col-span-2 sm:row-span-2' : ''}`}
              aria-label={`Открыть объект: ${p.title}`}
            >
              <div className="absolute inset-0 overflow-hidden">
                <img
                  src={`${p.img}-sm.webp`}
                  alt={p.title}
                  loading="lazy"
                  width={900}
                  height={Math.round((900 * p.h) / p.w)}
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1.4s] ease-[var(--ease-arch)] group-hover:scale-[1.06]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/95 via-ink/20 to-transparent" />
              </div>
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                <div>
                  <div className="flex items-center gap-1.5 text-[12.5px] text-steel-dim"><IconPin width={13} height={13} /> {p.location}</div>
                  <div className="mt-1.5 text-[17px] font-semibold leading-snug text-steel sm:text-[19px]">{p.title}</div>
                </div>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line-2 bg-ink/50 text-steel backdrop-blur transition group-hover:border-brand group-hover:text-brand">
                  <IconArrow width={17} height={17} />
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <Modal open={!!current} onClose={close} label={current?.title ?? 'Объект'} size="xl">
        {current && idx !== null && (
          <div>
            <div className="relative bg-black">
              <img src={`${current.img}.webp`} alt={current.title} width={current.w} height={current.h} className="mx-auto max-h-[68dvh] w-full object-contain" />
              <div className="absolute inset-x-0 bottom-0 flex justify-between p-3 sm:p-4">
                <button aria-label="Предыдущий объект" onClick={() => setIdx((idx - 1 + list.length) % list.length)} className="grid h-11 w-11 place-items-center rounded-full border border-line-2 bg-ink/70 text-steel backdrop-blur hover:bg-ink">
                  <IconArrow className="rotate-180" />
                </button>
                <button aria-label="Следующий объект" onClick={() => setIdx((idx + 1) % list.length)} className="grid h-11 w-11 place-items-center rounded-full border border-line-2 bg-ink/70 text-steel backdrop-blur hover:bg-ink">
                  <IconArrow />
                </button>
              </div>
            </div>
            <div className="grid gap-4 p-6 sm:grid-cols-[1fr_1.4fr] sm:p-8">
              <div>
                <div className="flex items-center gap-1.5 text-[13px] font-medium text-brand"><IconPin width={14} height={14} /> {current.location}</div>
                <h3 className="mt-2 text-[1.6rem] font-semibold leading-tight tracking-[-0.02em]">{current.title}</h3>
              </div>
              <div>
                <div className="label text-steel-mute">Задача и решение</div>
                <p className="mt-2 leading-relaxed text-steel-dim">{current.task}</p>
                <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
                  <button type="button" className="btn-primary !py-3" onClick={() => { const t = current.title; close(); openConsult(`Похожий объект: ${t}`) }}>
                    Обсудить похожий проект
                  </button>
                  <span className="font-mono text-[12px] tabular-nums text-steel-mute">{idx + 1} / {list.length}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  )
}
