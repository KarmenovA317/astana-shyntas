import { useRef, type ReactNode, type MouseEvent, type HTMLAttributes } from 'react'

/**
 * SpotlightCard — по мотивам React Bits (reactbits.dev).
 * Радиальная подсветка следует за курсором; на тач-устройствах подсветка статична.
 */
interface Props extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode
  spotlightColor?: string
  className?: string
}

export default function SpotlightCard({
  children,
  className = '',
  spotlightColor = 'rgba(101, 193, 247, 0.18)',
  ...rest
}: Props) {
  const ref = useRef<HTMLDivElement>(null)

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = ref.current
    if (!el) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${e.clientX - r.left}px`)
    el.style.setProperty('--my', `${e.clientY - r.top}px`)
  }

  return (
    <div
      ref={ref}
      onMouseMove={onMove}
      className={`group/spot relative overflow-hidden ${className}`}
      style={{ ['--spot' as string]: spotlightColor }}
      {...rest}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{
          background: 'radial-gradient(520px circle at var(--mx, 50%) var(--my, 0%), var(--spot), transparent 42%)',
        }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 z-[1] rounded-[inherit] opacity-0 transition-opacity duration-500 group-hover/spot:opacity-100"
        style={{
          padding: 1,
          background: 'radial-gradient(300px circle at var(--mx, 50%) var(--my, 0%), rgba(159, 225, 233,.55), transparent 60%)',
          WebkitMask: 'linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />
      {children}
    </div>
  )
}
