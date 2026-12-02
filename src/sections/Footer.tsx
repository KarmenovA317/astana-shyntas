import { nav, site, waLink } from '../config/site'
import { scrollToId } from '../lib/motion'
import { Logo } from '../components/ui/Icons'

const year = new Date().getFullYear()

/** Источники стоковых архитектурных фото (public/images/arch). Лицензия CC0 — атрибуция не обязательна, указываем из уважения к авторам. */
const photoCredits = [
  { author: 'Michael Gaida', url: 'https://commons.wikimedia.org/wiki/File:Modern_Skyscrapers_(or_Buildings)made_with_glass.jpg' },
  { author: 'Jonathan Simcoe', url: 'https://commons.wikimedia.org/wiki/File:Glass_building_corner_(Unsplash).jpg' },
  { author: 'Wilfredor', url: 'https://commons.wikimedia.org/wiki/File:Sunrise_reflected_in_a_glass_facade,_Quebec_City.jpg' },
]

export default function Footer({ onPolicy }: { onPolicy: (p: 'privacy' | 'refund') => void }) {
  return (
    <footer className="relative border-t border-line bg-[#080A0C] pb-28 pt-16 sm:pb-12">
      <div className="container-x">
        <div className="grid gap-12 md:grid-cols-[1.3fr_1fr_1fr_1.2fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-[14px] leading-relaxed text-steel-dim">
              Производство и монтаж алюминиевых окон, дверей, витражей и фасадного остекления. {site.city} и до {site.radiusKm} км.
            </p>
          </div>
          <div>
            <div className="label text-steel-mute">Навигация</div>
            <ul className="mt-4 grid gap-2.5">
              {nav.map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} onClick={(e) => { e.preventDefault(); scrollToId(n.id) }} className="text-[14px] text-steel-dim transition hover:text-steel">{n.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="label text-steel-mute">Связь</div>
            <ul className="mt-4 grid gap-2.5 text-[14px]">
              <li><a href={`tel:${site.phoneHref}`} className="font-mono tabular-nums text-steel transition hover:text-brand">{site.phoneDisplay}</a></li>
              <li><a href={waLink('Здравствуйте! Пишу с сайта Астана Шынтас.')} target="_blank" rel="noopener" className="text-steel-dim transition hover:text-steel">WhatsApp</a></li>
              <li><a href={site.instagram} target="_blank" rel="noopener" className="text-steel-dim transition hover:text-steel">Instagram</a></li>
            </ul>
          </div>
          <div>
            <div className="label text-steel-mute">Реквизиты</div>
            <dl className="mt-4 grid gap-2.5 text-[14px]">
              <div>
                <dt className="sr-only">Наименование</dt>
                <dd className="text-steel">{site.legalName}</dd>
              </div>
              <div className="flex gap-2">
                <dt className="text-steel-mute">БИН/ИИН</dt>
                <dd className="font-mono text-steel-dim">{site.bin}</dd>
              </div>
            </dl>
            <div className="mt-4 grid gap-2 text-[14px]">
              <button onClick={() => onPolicy('privacy')} className="text-left text-steel-dim underline-offset-4 transition hover:text-steel hover:underline">Политика конфиденциальности</button>
              <button onClick={() => onPolicy('refund')} className="text-left text-steel-dim underline-offset-4 transition hover:text-steel hover:underline">Политика возврата и обмена</button>
            </div>
          </div>
        </div>
        <div className="mt-14 flex flex-col justify-between gap-3 border-t border-line pt-6 text-[12px] text-steel-mute sm:flex-row">
          <span>© {year} {site.legalName}. Все права защищены.</span>
          <span>
            Архитектурные фото: Wikimedia Commons, CC0 (
            {photoCredits.map((c, i) => (
              <span key={c.url}>
                {i > 0 && ', '}
                <a href={c.url} target="_blank" rel="noopener" className="underline-offset-2 hover:text-steel hover:underline">{c.author}</a>
              </span>
            ))}
            ). Фото объектов — работы компании.
          </span>
        </div>
      </div>
    </footer>
  )
}
