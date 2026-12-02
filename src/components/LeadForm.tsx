import { useId, useRef, useState, type FormEvent } from 'react'
import { site, waLink } from '../config/site'
import { isPhoneComplete, maskPhone } from '../lib/phone'
import { IconCheck } from './ui/Icons'

const objectTypes = ['Квартира', 'Частный дом / коттедж', 'Офис / коммерция', 'Застройщик / B2B']

interface Props {
  onOpenPrivacy: () => void
  /** Тема обращения — попадает в текст заявки (например, из какого блока открыта форма) */
  topic?: string
  submitLabel?: string
}

/**
 * Форма заявки: имя, телефон с маской +7 (___) ___-__-__, тип объекта.
 * Если в конфиге задан leadWebhookUrl — POST JSON, иначе открывается WhatsApp с готовым текстом.
 */
export default function LeadForm({ onOpenPrivacy, topic, submitLabel = 'Получить консультацию' }: Props) {
  const uid = useId()
  const nameRef = useRef<HTMLInputElement>(null)
  const phoneRef = useRef<HTMLInputElement>(null)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [obj, setObj] = useState(objectTypes[1])
  const [touched, setTouched] = useState(false)
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')

  const nameOk = name.trim().length >= 2
  const phoneOk = isPhoneComplete(phone)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (!nameOk) return nameRef.current?.focus()
    if (!phoneOk) return phoneRef.current?.focus()
    setStatus('sending')
    const lines = [
      'Здравствуйте! Заявка с сайта Астана Шынтас.',
      topic ? `Тема: ${topic}` : '',
      `Имя: ${name.trim()}`,
      `Телефон: ${phone}`,
      `Объект: ${obj}`,
      'Прошу перезвонить для консультации и бесплатного замера.',
    ].filter(Boolean)
    try {
      if (site.leadWebhookUrl) {
        const res = await fetch(site.leadWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: name.trim(), phone, objectType: obj, topic: topic ?? '', source: site.url, createdAt: new Date().toISOString() }),
        })
        if (!res.ok) throw new Error(String(res.status))
      } else {
        window.open(waLink(lines.join('\n')), '_blank', 'noopener')
      }
      setStatus('done')
    } catch {
      setStatus('error')
    }
  }

  const field =
    'w-full rounded-xl border bg-ink/60 px-4 py-3.5 text-[15px] text-steel placeholder:text-steel-mute outline-none transition focus:border-brand/70 focus:bg-ink'

  if (status === 'done') {
    return (
      <div className="mt-8 rounded-2xl border border-emerald-400/30 bg-emerald-400/[0.06] p-6" role="status">
        <div className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-full bg-emerald-400/15 text-emerald-300"><IconCheck /></span>
          <div>
            <div className="text-[17px] font-semibold text-steel">Заявка отправлена</div>
            <div className="text-[14px] text-steel-dim">Перезвоним в течение 15 минут в рабочее время.</div>
          </div>
        </div>
        <button
          className="mt-5 text-[13px] text-steel-mute underline-offset-4 hover:text-steel hover:underline"
          onClick={() => {
            setStatus('idle')
            setName('')
            setPhone('')
            setTouched(false)
          }}
        >
          Отправить ещё одну
        </button>
      </div>
    )
  }

  const errText = [!nameOk ? 'Укажите имя.' : '', !phoneOk ? 'Введите номер телефона полностью.' : ''].filter(Boolean).join(' ')

  return (
    <form onSubmit={submit} noValidate className="mt-8 grid gap-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="grid gap-1.5" htmlFor={`${uid}-name`}>
          <span className="text-[13px] text-steel-dim">Имя</span>
          <input
            ref={nameRef}
            id={`${uid}-name`}
            name="name"
            className={`${field} ${touched && !nameOk ? 'border-red-400/60' : 'border-line'}`}
            placeholder="Как к вам обращаться…"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-invalid={touched && !nameOk}
            aria-describedby={`${uid}-err`}
          />
        </label>
        <label className="grid gap-1.5" htmlFor={`${uid}-phone`}>
          <span className="text-[13px] text-steel-dim">Телефон</span>
          <input
            ref={phoneRef}
            id={`${uid}-phone`}
            name="phone"
            type="tel"
            className={`${field} font-mono tabular-nums ${touched && !phoneOk ? 'border-red-400/60' : 'border-line'}`}
            placeholder="+7 (___) ___-__-__"
            inputMode="tel"
            autoComplete="tel"
            spellCheck={false}
            value={phone}
            onFocus={() => !phone && setPhone('+7')}
            onChange={(e) => setPhone(e.target.value.length < 3 ? '+7' : maskPhone(e.target.value))}
            aria-invalid={touched && !phoneOk}
            aria-describedby={`${uid}-err`}
          />
        </label>
      </div>
      <fieldset className="grid gap-1.5">
        <legend className="mb-1.5 text-[13px] text-steel-dim">Тип объекта</legend>
        <div className="grid grid-cols-2 gap-2">
          {objectTypes.map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => setObj(t)}
              aria-pressed={obj === t}
              className={`rounded-xl border px-3 py-3 text-left text-[13.5px] transition ${obj === t ? 'border-brand/70 bg-brand/10 text-steel' : 'border-line text-steel-dim hover:text-steel'}`}
            >
              {t}
            </button>
          ))}
        </div>
      </fieldset>
      <p id={`${uid}-err`} className="min-h-[1.25rem] text-[13px] text-red-300" role="alert" aria-live="polite">
        {touched && errText}
        {status === 'error' && 'Не удалось отправить. Напишите нам в WhatsApp или позвоните.'}
      </p>
      <button type="submit" disabled={status === 'sending'} className="btn-primary w-full !py-4 disabled:opacity-60">
        {status === 'sending' ? 'Отправляем…' : submitLabel}
      </button>
      <p className="text-[12px] leading-relaxed text-steel-mute">
        Нажимая кнопку, вы соглашаетесь с{' '}
        <button type="button" onClick={onOpenPrivacy} className="text-steel-dim underline underline-offset-2 hover:text-steel">
          политикой конфиденциальности
        </button>
        .
      </p>
    </form>
  )
}
