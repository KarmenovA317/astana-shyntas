import { site, waLink } from '../config/site'

/** Реквизиты и контакты — в модалках политик, консультации и в футере. */
export default function Requisites({ className = '' }: { className?: string }) {
  const rows = [
    { k: 'Продавец', v: site.legalName },
    { k: 'БИН/ИИН', v: site.bin, mono: true },
    { k: 'Город', v: `${site.city}, выезд до ${site.radiusKm} км` },
  ]
  return (
    <dl className={`grid gap-x-6 gap-y-2 rounded-2xl border border-line bg-ink/40 p-5 text-[14px] sm:grid-cols-2 ${className}`}>
      {rows.map((r) => (
        <div key={r.k} className="flex flex-col">
          <dt className="label">{r.k}</dt>
          <dd className={`text-steel ${r.mono ? 'font-mono tabular-nums' : ''}`}>{r.v}</dd>
        </div>
      ))}
      <div className="flex flex-col">
        <dt className="label">Телефон и WhatsApp</dt>
        <dd className="flex flex-wrap gap-x-3">
          <a className="font-mono tabular-nums text-steel hover:text-brand" href={`tel:${site.phoneHref}`}>{site.phoneDisplay}</a>
          <a className="text-brand underline-offset-4 hover:underline" href={waLink('Здравствуйте!')} target="_blank" rel="noopener">WhatsApp</a>
        </dd>
      </div>
    </dl>
  )
}
