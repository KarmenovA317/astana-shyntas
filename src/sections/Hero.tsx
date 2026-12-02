import { useRef } from 'react'
import { site } from '../config/site'
import { asset } from '../lib/asset'
import { gsap, isFinePointer, prefersReducedMotion, scrollToId, useGSAP } from '../lib/motion'
import { openConsult } from '../lib/uiBus'
import BlurText from '../components/reactbits/BlurText'
import CountUp from '../components/reactbits/CountUp'
import MagneticButton from '../components/reactbits/MagneticButton'
import Squares from '../components/reactbits/Squares'

/**
 * Hero: логотип, оффер, счётчики и панорамное остекление.
 * Блик стекла следует за курсором (fine pointer) и «проезжает» по фасаду при скролле (ScrollTrigger scrub).
 */
export default function Hero() {
  const root = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)

  useGSAP(
    (_, contextSafe) => {
      const st = stage.current
      if (!st || prefersReducedMotion()) return

      const intro = gsap.timeline({ defaults: { ease: 'expo.out' } })
      intro
        .from('[data-hero-fade]', { autoAlpha: 0, y: 24, duration: 1.2, stagger: 0.09 }, 0.45)
        .from(st, { autoAlpha: 0, y: 48, duration: 1.6 }, 0.3)
        .from('[data-mullion]', { scaleY: 0, transformOrigin: '50% 0%', duration: 1.3, ease: 'expo.inOut', stagger: 0.07 }, 0.6)
        .from('[data-transom]', { scaleX: 0, transformOrigin: '0% 50%', duration: 1.3, ease: 'expo.inOut' }, 0.85)
        .from('[data-dim]', { autoAlpha: 0, duration: 0.8 }, 1.1)

      // Блик «едет» по стеклу и картинка даёт параллакс, пока панорама в кадре
      gsap.fromTo(
        '[data-sweep]',
        { xPercent: -60 },
        { xPercent: 40, ease: 'none', scrollTrigger: { trigger: st, start: 'top bottom', end: 'bottom top', scrub: 0.6 } },
      )
      gsap.fromTo(
        '[data-par="img"]',
        { yPercent: -6 },
        { yPercent: 6, ease: 'none', scrollTrigger: { trigger: st, start: 'top bottom', end: 'bottom top', scrub: true } },
      )

      if (!isFinePointer() || !contextSafe) return
      const gx = gsap.quickTo(st, '--gx', { duration: 0.9, ease: 'power3.out' })
      const gy = gsap.quickTo(st, '--gy', { duration: 0.9, ease: 'power3.out' })
      const ix = gsap.quickTo('[data-par="img"]', 'x', { duration: 1.4, ease: 'power3.out' })
      const move = contextSafe((e: PointerEvent) => {
        const r = st.getBoundingClientRect()
        const px = (e.clientX - r.left) / r.width
        const py = (e.clientY - r.top) / r.height
        gx(px * 100)
        gy(py * 100)
        ix((0.5 - px) * 22)
      })
      st.addEventListener('pointermove', move)
      return () => st.removeEventListener('pointermove', move)
    },
    { scope: root },
  )

  return (
    <section id="top" ref={root} className="grain relative isolate overflow-hidden pb-16 pt-28 sm:pt-32 lg:pb-24 lg:pt-36">
      <Squares />
      <div aria-hidden className="pointer-events-none absolute -top-40 right-[-10%] -z-10 h-[680px] w-[680px] rounded-full bg-[radial-gradient(circle,rgba(62,118,239,.22),transparent_60%)] blur-2xl" />
      <div aria-hidden className="pointer-events-none absolute left-[-12%] top-[30%] -z-10 h-[520px] w-[520px] rounded-full bg-[radial-gradient(circle,rgba(159,225,233,.10),transparent_60%)] blur-2xl" />

      <div className="container-x relative">
        <div className="relative z-10">
          <div data-hero-fade className="mb-8 flex items-center gap-3.5">
            <img src={asset('brand/logo-mark.svg')} width={61} height={48} alt="" aria-hidden className="shrink-0" />
            <div className="leading-tight">
              <div className="text-[14px] font-semibold text-steel">{site.legalName}</div>
              <div className="text-[13px] text-steel-dim">Собственное производство в Казахстане</div>
            </div>
          </div>

          <BlurText
            as="h1"
            trigger="mount"
            delay={0.1}
            className="max-w-[22ch] text-[clamp(2.4rem,6.2vw,5.6rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-steel"
            segments={['Панорамные окна, двери', { text: 'и фасады из алюминия', className: 'metal-text' }]}
          />
        </div>

        <div className="mt-9 grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-end lg:gap-14">
          <div className="relative z-10">
            <p data-hero-fade className="max-w-[36rem] text-[clamp(1rem,1.35vw,1.15rem)] leading-relaxed text-steel-dim">
              Проектируем, производим и монтируем остекление под ключ для коттеджей, офисов и коммерческих зданий.
              Цены без посредников, бесплатный выезд и замер по Астане и до {site.radiusKm} км.
            </p>
            <div data-hero-fade className="mt-8 flex flex-wrap items-center gap-3">
              <MagneticButton wrapClassName="block w-full sm:inline-block sm:w-auto" className="btn-primary w-full" onClick={() => scrollToId('calculator')}>
                Рассчитать стоимость
              </MagneticButton>
              <button type="button" className="btn-ghost w-full sm:w-auto" onClick={() => openConsult('Консультация инженера')}>
                Консультация инженера
              </button>
            </div>
          </div>

          <dl data-hero-fade className="grid grid-cols-3 divide-x divide-line border-y border-line">
            <div className="flex flex-col-reverse justify-end py-5 pr-3 sm:pr-5">
              <dt className="label mt-2">лет опыта в алюминиевом остеклении</dt>
              <dd className="text-[clamp(1.9rem,3.6vw,3rem)] font-semibold leading-none tracking-[-0.04em] text-steel">
                <CountUp to={site.experienceYears} suffix="+" />
              </dd>
            </div>
            <div className="flex flex-col-reverse justify-end px-3 py-5 sm:px-5">
              <dt className="label mt-2">лет гарантии на профиль</dt>
              <dd className="text-[clamp(1.9rem,3.6vw,3rem)] font-semibold leading-none tracking-[-0.04em] text-steel">
                <span className="mr-1 align-top text-[0.42em] font-medium text-steel-dim">до</span>
                <CountUp to={site.warrantyProfileYears} />
              </dd>
            </div>
            <div className="flex flex-col-reverse justify-end py-5 pl-3 sm:pl-5">
              <dt className="label mt-2">компенсация за каждый день просрочки по договору</dt>
              <dd className="text-[clamp(1.9rem,3.6vw,3rem)] font-semibold leading-none tracking-[-0.04em] text-brand">
                <CountUp to={site.lateFeeUsd} prefix="$" />
              </dd>
            </div>
          </dl>
        </div>

        {/* Панорама: размерная линия, алюминиевые импосты, блик */}
        <div className="relative mt-12 lg:mt-14">
          <div data-dim aria-hidden className="mb-3 flex items-center gap-3 text-brand">
            <span className="h-3 w-px bg-current" />
            <span className="h-px flex-1 bg-current opacity-50" />
            <span className="font-mono text-[12px] tabular-nums text-steel-dim">6 000 мм</span>
            <span className="h-px flex-1 bg-current opacity-50" />
            <span className="h-3 w-px bg-current" />
          </div>

          <div
            ref={stage}
            className="relative aspect-[4/3] overflow-hidden rounded-[26px] border border-line-2 bg-ink-2 shadow-[0_60px_120px_-40px_rgba(0,0,0,.9)] sm:aspect-[16/8] lg:aspect-[21/8]"
            style={{ ['--gx' as string]: 70, ['--gy' as string]: 25 }}
          >
            <picture>
              <source media="(max-width: 700px)" srcSet={asset('images/arch/glass-tower-sm.webp')} width={960} height={640} />
              <img
                data-par="img"
                src={asset('images/arch/glass-tower.webp')}
                alt="Стеклянный фасад высотного здания в алюминиевой стоечно-ригельной системе"
                width={1920}
                height={1280}
                fetchPriority="high"
                decoding="async"
                className="absolute inset-x-[-3%] top-[-8%] h-[116%] w-[106%] max-w-none object-cover"
              />
            </picture>
            <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(37,55,130,.28)_0%,transparent_45%,rgba(10,13,18,.82)_100%)]" />

            {/* Алюминиевые импосты и ригель */}
            <div aria-hidden className="absolute inset-0">
              {[25, 50, 75].map((x) => (
                <span
                  key={x}
                  data-mullion
                  className={`absolute inset-y-0 w-[6px] -translate-x-1/2 bg-[linear-gradient(90deg,#2b3340,#cfd8e3_45%,#6c7888)] shadow-[0_0_0_1px_rgba(0,0,0,.35)] ${x === 50 ? '' : 'hidden sm:block'}`}
                  style={{ left: `${x}%` }}
                />
              ))}
              <span data-transom className="absolute inset-x-0 top-[68%] h-[5px] bg-[linear-gradient(180deg,#2b3340,#cfd8e3_45%,#6c7888)] shadow-[0_0_0_1px_rgba(0,0,0,.35)]" />
            </div>

            {/* Блик: за курсором + полоса, привязанная к скроллу */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 mix-blend-screen"
              style={{ background: 'radial-gradient(520px circle at calc(var(--gx) * 1%) calc(var(--gy) * 1%), rgba(255,255,255,.22), transparent 45%)' }}
            />
            <div
              data-sweep
              aria-hidden
              className="pointer-events-none absolute inset-y-0 left-0 w-[200%] mix-blend-screen"
              style={{ background: 'linear-gradient(105deg, transparent 38%, rgba(255,255,255,.14) 46%, rgba(159,225,233,.16) 50%, transparent 58%)' }}
            />

            <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end justify-between gap-3 sm:inset-x-6 sm:bottom-6">
              <div className="glass rounded-2xl bg-ink/45 px-4 py-3">
                <div className="label">Тёплый профиль с терморазрывом</div>
                <div className="mt-1 text-[15px] font-semibold text-steel">
                  U<sub>w</sub> ≈ <span className="font-mono tabular-nums text-brand-ice">0,9</span> Вт/м²·K
                </div>
              </div>
              <div className="glass hidden rounded-2xl bg-ink/45 px-4 py-3 text-right sm:block">
                <div className="label">Рассрочка без переплаты</div>
                <div className="mt-1 text-[15px] font-semibold text-steel">0% до {site.installmentMonths} месяцев</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
