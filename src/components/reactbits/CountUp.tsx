import { useEffect, useRef } from 'react'
import { gsap, ScrollTrigger, prefersReducedMotion } from '../../lib/motion'

/**
 * CountUp — по мотивам React Bits. Анимированный счётчик при попадании в вьюпорт.
 * Ширина зарезервирована через tabular-nums + min-width по конечному значению (CLS = 0).
 */
interface Props {
  to: number
  from?: number
  duration?: number
  prefix?: string
  suffix?: string
  className?: string
}

export default function CountUp({ to, from = 0, duration = 2, prefix = '', suffix = '', className = '' }: Props) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (prefersReducedMotion()) {
      el.textContent = `${prefix}${to}${suffix}`
      return
    }
    const obj = { v: from }
    el.textContent = `${prefix}${from}${suffix}`
    const st = ScrollTrigger.create({
      trigger: el,
      start: 'top 92%',
      once: true,
      onEnter: () =>
        gsap.to(obj, {
          v: to,
          duration,
          ease: 'power3.out',
          onUpdate: () => {
            el.textContent = `${prefix}${Math.round(obj.v)}${suffix}`
          },
        }),
    })
    return () => st.kill()
  }, [to, from, duration, prefix, suffix])

  return (
    <span
      ref={ref}
      className={`tabular-nums ${className}`}
      style={{ display: 'inline-block', minWidth: `${(prefix + to + suffix).length * 0.62}em` }}
    >
      {prefix}
      {to}
      {suffix}
    </span>
  )
}
