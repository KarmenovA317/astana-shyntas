import { useRef } from 'react'
import { processSteps } from '../data/content'
import { site } from '../config/site'
import { gsap, ScrollTrigger, prefersReducedMotion, useGSAP } from '../lib/motion'
import { useReveal } from '../hooks/useReveal'
import SectionHead from '../components/ui/SectionHead'
import SpotlightCard from '../components/reactbits/SpotlightCard'
import CountUp from '../components/reactbits/CountUp'
import { IconClock, IconShield, IconWallet } from '../components/ui/Icons'

export default function Process() {
  const root = useRef<HTMLElement>(null)
  const track = useRef<HTMLOListElement>(null)
  useReveal(root)

  useGSAP(
    () => {
      const el = track.current
      if (!el) return
      const steps = gsap.utils.toArray<HTMLElement>('[data-step]', el)
      if (prefersReducedMotion()) {
        steps.forEach((s) => s.classList.add('is-active'))
        return
      }
      gsap.fromTo('[data-progress]', { scaleY: 0 }, {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top 60%', end: 'bottom 60%', scrub: 0.6 },
      })
      steps.forEach((s) => {
        gsap.from(s.querySelector('[data-step-body]'), {
          opacity: 0, y: 28, duration: 1, ease: 'expo.out',
          scrollTrigger: { trigger: s, start: 'top 80%', once: true },
        })
        ScrollTrigger.create({
          trigger: s,
          start: 'top 62%',
          onEnter: () => s.classList.add('is-active'),
          onLeaveBack: () => s.classList.remove('is-active'),
        })
      })
    },
    { scope: track },
  )

  return (
    <section id="process" ref={root} className="relative py-24 sm:py-32">
      <div className="container-x">
        <SectionHead
          eyebrow="Процесс и гарантии"
          title={['Прозрачно на каждом шаге —', { text: 'от заявки до сервиса', className: 'text-steel-mute' }]}
          lead="Один подрядчик на весь цикл: замер, производство и монтаж делают наши инженеры и бригады. Сроки и цену фиксируем в договоре."
        />

        <div className="grid gap-14 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          {/* guarantees */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <SpotlightCard data-reveal className="glass rounded-[28px] bg-gradient-to-br from-brand/[0.14] via-ink-2/60 to-ink-2/40 p-7 sm:p-9">
              <div className="flex items-center gap-3 text-brand">
                <IconClock />
                <span className="eyebrow">Финансовая гарантия сроков</span>
              </div>
              <div className="mt-6 flex items-end gap-4">
                <div className="text-[clamp(4rem,9vw,6.5rem)] font-semibold leading-[0.85] tracking-[-0.06em] brand-text">
                  <CountUp to={site.lateFeeUsd} prefix="$" />
                </div>
                <div className="pb-2 text-[14px] leading-snug text-steel-dim">за каждый день
                  <br />просрочки монтажа</div>
              </div>
              <p className="mt-6 max-w-md leading-relaxed text-steel-dim">
                Срок установки прописан в договоре. Если мы его срываем — выплачиваем компенсацию ${site.lateFeeUsd} (≈ {site.lateFeeUsd * site.usdToKzt} ₸) за каждый
                день задержки. Без звёздочек и мелкого шрифта.
              </p>
            </SpotlightCard>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <SpotlightCard className="glass rounded-[24px] bg-ink-2/40 p-6">
                <IconWallet className="text-brand" />
                <div className="mt-5 text-[2.2rem] font-semibold leading-none tracking-[-0.04em]">0%</div>
                <div className="mt-2 text-[15px] font-medium text-steel">Рассрочка до {site.installmentMonths} месяцев</div>
                <p className="mt-2 text-[13.5px] leading-relaxed text-steel-dim">Без переплат — платёж считается прямо в калькуляторе.</p>
              </SpotlightCard>
              <SpotlightCard className="glass rounded-[24px] bg-ink-2/40 p-6">
                <IconShield className="text-brand" />
                <div className="mt-5 text-[2.2rem] font-semibold leading-none tracking-[-0.04em]">
                  {site.warrantyProfileYears} <span className="text-[0.55em] text-steel-dim">+</span> {site.serviceYears}
                </div>
                <div className="mt-2 text-[15px] font-medium text-steel">Лет гарантии и сервиса</div>
                <p className="mt-2 text-[13.5px] leading-relaxed text-steel-dim">До 7 лет на профиль, до 2 лет бесплатного обслуживания.</p>
              </SpotlightCard>
            </div>
          </div>

          {/* timeline */}
          <ol ref={track} className="relative">
            <span aria-hidden className="absolute bottom-6 left-[19px] top-6 w-px bg-line sm:left-[23px]" />
            <span aria-hidden data-progress className="absolute bottom-6 left-[19px] top-6 w-px origin-top bg-gradient-to-b from-brand via-brand to-ice sm:left-[23px]" />
            {processSteps.map((s) => (
              <li key={s.n} data-step className="group relative grid grid-cols-[40px_1fr] gap-5 pb-12 last:pb-0 sm:grid-cols-[48px_1fr] sm:gap-7">
                <span className="relative z-[1] grid h-10 w-10 place-items-center rounded-full border border-line-2 bg-ink font-mono text-[12px] text-steel-mute transition-all duration-500 group-[.is-active]:border-brand group-[.is-active]:bg-brand group-[.is-active]:text-ink sm:h-12 sm:w-12">
                  {s.n}
                </span>
                <div data-step-body className="pt-1.5 sm:pt-2.5">
                  <h3 className="text-[clamp(1.25rem,2vw,1.6rem)] font-semibold tracking-[-0.02em] text-steel-dim transition-colors duration-500 group-[.is-active]:text-steel">{s.title}</h3>
                  <p className="mt-2.5 max-w-lg leading-relaxed text-steel-dim">{s.text}</p>
                  <span className="mt-4 inline-flex rounded-full border border-line bg-white/[0.02] px-3 py-1 text-[12px] text-steel-mute transition-colors duration-500 group-[.is-active]:border-brand/40 group-[.is-active]:text-brand">
                    {s.meta}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
