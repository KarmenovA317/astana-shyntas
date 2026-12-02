import { useRef } from 'react'
import { site, waLink } from '../config/site'
import { asset } from '../lib/asset'
import { useReveal } from '../hooks/useReveal'
import BlurText from '../components/reactbits/BlurText'
import MagneticButton from '../components/reactbits/MagneticButton'
import LeadForm from '../components/LeadForm'
import { IconPhone, IconWhatsApp } from '../components/ui/Icons'

/** Ориентировочные направления и расстояния от Астаны (по прямой), для схемы зоны выезда. */
const cities = [
  { name: 'Кокшетау', km: 255, deg: -28 },
  { name: 'Бурабай', km: 205, deg: -38 },
  { name: 'Степногорск', km: 170, deg: 28 },
  { name: 'Ерейментау', km: 135, deg: 72 },
  { name: 'Темиртау', km: 180, deg: 148 },
  { name: 'Караганда', km: 205, deg: 158 },
  { name: 'Атбасар', km: 215, deg: -100 },
]

function ZoneMap() {
  const R = 150
  const k = R / site.radiusKm
  return (
    <svg viewBox="-190 -180 380 360" className="h-full w-full" role="img" aria-label={`Зона выезда: ${site.city} и до ${site.radiusKm} км`}>
      <defs>
        <radialGradient id="zone" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform={`scale(${R})`}>
          <stop offset="0" stopColor="#65C1F7" stopOpacity=".22" />
          <stop offset=".7" stopColor="#65C1F7" stopOpacity=".06" />
          <stop offset="1" stopColor="#65C1F7" stopOpacity=".0" />
        </radialGradient>
      </defs>
      {[100, 200, 300].map((km) => (
        <g key={km}>
          <circle r={km * k} fill="none" stroke="rgba(226,232,240,.10)" strokeDasharray={km === 300 ? '0' : '2 5'} />
          <text x={-km * k * 0.707 - 2} y={km * k * 0.707 + 10} textAnchor="end" fontSize="8.5" fill="#687689" fontFamily="JetBrains Mono Variable, monospace">{km} км</text>
        </g>
      ))}
      <circle r={R} fill="url(#zone)" stroke="#65C1F7" strokeOpacity=".6" />
      <path d="M-180 0H180M0 -170V170" stroke="rgba(226,232,240,.06)" />
      {cities.map((c) => {
        const a = ((c.deg - 90) * Math.PI) / 180
        const x = Math.cos(a) * c.km * k
        const y = Math.sin(a) * c.km * k
        return (
          <g key={c.name}>
            <line x1={0} y1={0} x2={x} y2={y} stroke="rgba(226,232,240,.08)" />
            <circle cx={x} cy={y} r="2.6" fill="#E2E8F0" />
            <text x={x + (x < 0 ? -6 : 6)} y={y + 3} textAnchor={x < 0 ? 'end' : 'start'} fontSize="10" fill="#94A3B8" fontFamily="Manrope Variable, sans-serif">{c.name}</text>
          </g>
        )
      })}
      <circle r="14" fill="#65C1F7" opacity=".18"><animate attributeName="r" values="8;20;8" dur="3s" repeatCount="indefinite" /></circle>
      <circle r="5" fill="#65C1F7" />
      <text y="-12" textAnchor="middle" fontSize="12.5" fontWeight="700" fill="#E2E8F0" fontFamily="Manrope Variable, sans-serif">{site.city}</text>
    </svg>
  )
}

export default function Contact({ onOpenPrivacy }: { onOpenPrivacy: () => void }) {
  const root = useRef<HTMLElement>(null)
  useReveal(root)

  return (
    <section id="contacts" ref={root} className="relative overflow-hidden py-24 sm:py-32">
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
        <img src={asset('img/glass-house-forest.webp')} alt="" loading="lazy" width={1000} height={667} className="h-full w-full object-cover opacity-[0.13]" />
        <div className="absolute inset-0 bg-gradient-to-b from-ink via-ink/80 to-ink" />
      </div>
      <div className="container-x">
        <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
          <div data-reveal className="glass rounded-[28px] bg-ink-2/70 p-6 sm:p-10">
            <div className="eyebrow mb-5 flex items-center gap-3"><span className="h-px w-8 bg-brand/60" />Консультация</div>
            <BlurText
              segments={['Бесплатный выезд', { text: 'и замер', className: 'text-steel-mute' }]}
              className="text-[clamp(2rem,4.4vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.04em]"
            />
            <p className="mt-4 max-w-md leading-relaxed text-steel-dim">
              Оставьте контакты — инженер с опытом {site.experienceYears}+ лет перезвонит, ответит на вопросы и согласует время замера. Это ни к чему не обязывает.
            </p>

            <LeadForm onOpenPrivacy={onOpenPrivacy} />
          </div>

          <div className="grid gap-4">
            <div data-reveal data-reveal-delay={1} className="glass relative overflow-hidden rounded-[28px] bg-ink-2/60 p-6 sm:p-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="label text-steel-mute">Зона выезда</div>
                  <div className="mt-1.5 text-[1.35rem] font-semibold tracking-[-0.02em]">{site.city} + {site.radiusKm} км</div>
                </div>
                <span className="rounded-full border border-brand/40 px-3 py-1 text-[12px] font-medium text-brand">выезд бесплатно</span>
              </div>
              <div className="mx-auto mt-2 aspect-square w-full max-w-[380px]">
                <ZoneMap />
              </div>
            </div>
            <div data-reveal data-reveal-delay={2} className="grid gap-3 sm:grid-cols-2">
              <MagneticButton href={`tel:${site.phoneHref}`} wrapClassName="block" className="glass flex w-full items-center gap-4 rounded-[22px] bg-ink-2/60 p-5 transition hover:border-line-2" strength={0.15}>
                <span className="grid h-11 w-11 place-items-center rounded-full bg-white/[0.06] text-steel"><IconPhone /></span>
                <span className="text-left">
                  <span className="block label text-steel-mute">Позвонить</span>
                  <span className="block font-mono text-[15px] tabular-nums text-steel">{site.phoneDisplay}</span>
                </span>
              </MagneticButton>
              <MagneticButton href={waLink('Здравствуйте! Хочу записаться на бесплатный замер.')} target="_blank" rel="noopener" wrapClassName="block" className="glass flex w-full items-center gap-4 rounded-[22px] bg-[#25D366]/[0.07] p-5 transition hover:border-[#25D366]/40" strength={0.15}>
                <span className="grid h-11 w-11 place-items-center rounded-full bg-[#25D366]/15 text-[#25D366]"><IconWhatsApp /></span>
                <span className="text-left">
                  <span className="block label text-steel-mute">WhatsApp</span>
                  <span className="block text-[15px] font-semibold text-steel">Написать инженеру</span>
                </span>
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
