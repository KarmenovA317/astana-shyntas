import { useEffect, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { gsap, lockScroll, prefersReducedMotion } from '../../lib/motion'
import { IconClose } from './Icons'

interface Props {
  open: boolean
  onClose: () => void
  children: ReactNode
  label: string
  size?: 'md' | 'lg' | 'xl'
  /** Внутренний скролл панели — для длинных текстов */
  scroll?: boolean
}

const widths = { md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-6xl' }

export default function Modal({ open, onClose, children, label, size = 'lg', scroll = true }: Props) {
  const panel = useRef<HTMLDivElement>(null)
  const backdrop = useRef<HTMLDivElement>(null)
  const lastFocus = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    lastFocus.current = document.activeElement as HTMLElement
    lockScroll(true)
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'Tab' && panel.current) {
        const f = panel.current.querySelectorAll<HTMLElement>('button, a[href], input, select, textarea, [tabindex]:not([tabindex="-1"])')
        if (!f.length) return
        const first = f[0]
        const last = f[f.length - 1]
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault(); last.focus()
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault(); first.focus()
        }
      }
    }
    window.addEventListener('keydown', onKey)
    requestAnimationFrame(() => panel.current?.querySelector<HTMLElement>('[data-autofocus], button')?.focus())
    if (!prefersReducedMotion()) {
      gsap.fromTo(backdrop.current, { opacity: 0 }, { opacity: 1, duration: 0.35, ease: 'power2.out' })
      gsap.fromTo(panel.current, { opacity: 0, y: 28, scale: 0.98 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, ease: 'expo.out' })
    }
    return () => {
      window.removeEventListener('keydown', onKey)
      lockScroll(false)
      lastFocus.current?.focus?.()
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label={label}>
      <div ref={backdrop} className="absolute inset-0 bg-[rgba(5,7,9,0.72)] backdrop-blur-md" onClick={onClose} />
      <div
        ref={panel}
        data-lenis-prevent
        className={`glass relative w-full ${widths[size]} max-h-[92dvh] rounded-t-3xl bg-ink-2/90 shadow-[0_40px_120px_-20px_rgba(0,0,0,.8)] sm:rounded-3xl ${scroll ? 'overflow-y-auto overscroll-contain' : 'overflow-hidden'}`}
      >
        <button
          onClick={onClose}
          aria-label="Закрыть"
          className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full border border-line-2 bg-ink/70 text-steel transition hover:bg-white/10"
        >
          <IconClose />
        </button>
        {children}
      </div>
    </div>,
    document.body,
  )
}
