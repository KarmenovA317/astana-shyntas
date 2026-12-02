import { useEffect, useRef, type ReactNode, type AnchorHTMLAttributes, type ButtonHTMLAttributes } from 'react'
import { gsap, isFinePointer, prefersReducedMotion } from '../../lib/motion'

/**
 * MagneticButton — по мотивам React Bits. Кнопка «притягивается» к курсору.
 * На тач-устройствах и при prefers-reduced-motion эффект отключается.
 */
type Common = { children: ReactNode; className?: string; wrapClassName?: string; strength?: number }
type AsButton = Common & ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined }
type AsLink = Common & AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }

export default function MagneticButton(props: AsButton | AsLink) {
  const { children, className = '', wrapClassName = 'inline-block', strength = 0.35, ...rest } = props
  const wrap = useRef<HTMLSpanElement>(null)
  const inner = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = wrap.current
    const label = inner.current
    if (!el || !label || !isFinePointer() || prefersReducedMotion()) return
    const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' })
    const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' })
    const lx = gsap.quickTo(label, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' })
    const ly = gsap.quickTo(label, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const dx = e.clientX - (r.left + r.width / 2)
      const dy = e.clientY - (r.top + r.height / 2)
      xTo(dx * strength)
      yTo(dy * strength)
      lx(dx * strength * 0.35)
      ly(dy * strength * 0.35)
    }
    const leave = () => {
      xTo(0); yTo(0); lx(0); ly(0)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [strength])

  const content = <span ref={inner} className="inline-flex items-center gap-2">{children}</span>

  return (
    <span ref={wrap} className={`${wrapClassName} will-change-transform`}>
      {'href' in rest && rest.href !== undefined ? (
        <a className={className} {...(rest as AnchorHTMLAttributes<HTMLAnchorElement>)}>{content}</a>
      ) : (
        <button type="button" className={className} {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}>{content}</button>
      )}
    </span>
  )
}
