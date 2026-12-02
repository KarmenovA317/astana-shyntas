import { useRef, type ElementType } from 'react'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/motion'

/**
 * BlurText — по мотивам React Bits. Слова проявляются из размытия снизу вверх.
 * Поддерживает сегменты с собственными классами (например, приглушённая вторая строка заголовка).
 */
export type Segment = string | { text: string; className?: string }

interface Props {
  segments: Segment[]
  as?: ElementType
  className?: string
  delay?: number
  stagger?: number
  /** Запуск сразу (hero) или по попаданию в вьюпорт */
  trigger?: 'mount' | 'view'
}

export default function BlurText({ segments, as: Tag = 'h2', className = '', delay = 0, stagger = 0.07, trigger = 'view' }: Props) {
  const ref = useRef<HTMLElement>(null)

  useGSAP(
    () => {
      const el = ref.current
      if (!el) return
      const words = el.querySelectorAll<HTMLElement>('[data-w]')
      if (prefersReducedMotion()) {
        gsap.set(words, { opacity: 1, filter: 'none', y: 0 })
        return
      }
      gsap.set(words, { opacity: 0, filter: 'blur(14px)', y: '0.35em' })
      gsap.to(words, {
        opacity: 1,
        filter: 'blur(0px)',
        y: 0,
        duration: 1.1,
        ease: 'expo.out',
        stagger,
        delay,
        scrollTrigger: trigger === 'view' ? { trigger: el, start: 'top 85%', once: true } : undefined,
        onComplete: () => gsap.set(words, { clearProps: 'filter' }),
      })
    },
    { scope: ref, dependencies: [delay, stagger, trigger] },
  )

  const label = segments.map((s) => (typeof s === 'string' ? s : s.text)).join(' ')

  return (
    <Tag ref={ref} className={className} aria-label={label}>
      {segments.map((seg, si) => {
        const text = typeof seg === 'string' ? seg : seg.text
        const cls = typeof seg === 'string' ? '' : seg.className ?? ''
        return text.split(' ').filter(Boolean).map((w, wi) => (
          <span key={`${si}-${wi}`} aria-hidden className="inline-block whitespace-pre">
            <span data-w className={`inline-block will-change-[filter,transform] ${cls}`}>{w}</span>
            {' '}
          </span>
        ))
      })}
    </Tag>
  )
}
