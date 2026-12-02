import { useEffect, useRef } from 'react'
import { isFinePointer, prefersReducedMotion } from '../../lib/motion'

/**
 * Squares / ArchitecturalGrid — по мотивам React Bits.
 * Медленно дрейфующая инженерная сетка на canvas; клетка под курсором подсвечивается.
 * Рендер останавливается, когда компонент вне экрана (IntersectionObserver).
 */
interface Props {
  className?: string
  squareSize?: number
  speed?: number
  borderColor?: string
  hoverFill?: string
}

export default function Squares({
  className = '',
  squareSize = 56,
  speed = 0.18,
  borderColor = 'rgba(226,232,240,0.055)',
  hoverFill = 'rgba(101, 193, 247,0.10)',
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const reduced = prefersReducedMotion()
    const fine = isFinePointer()
    let raf = 0
    let visible = true
    let offset = 0
    let hover: { x: number; y: number } | null = null
    let w = 0
    let h = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.offsetWidth
      h = canvas.offsetHeight
      canvas.width = w * dpr
      canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      draw()
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      const s = squareSize
      const o = offset % s
      ctx.lineWidth = 1
      ctx.strokeStyle = borderColor
      for (let x = -o; x < w + s; x += s) {
        for (let y = -o; y < h + s; y += s) {
          if (hover) {
            const cx = Math.floor((hover.x + o) / s)
            const cy = Math.floor((hover.y + o) / s)
            if (Math.floor((x + o) / s) === cx && Math.floor((y + o) / s) === cy) {
              ctx.fillStyle = hoverFill
              ctx.fillRect(x, y, s, s)
            }
          }
          ctx.strokeRect(x + 0.5, y + 0.5, s, s)
        }
      }
      const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, Math.hypot(w, h) / 1.8)
      g.addColorStop(0, 'rgba(11,14,17,0)')
      g.addColorStop(1, 'rgba(11,14,17,1)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, w, h)
    }

    const loop = () => {
      if (visible) {
        offset += speed
        draw()
      }
      raf = requestAnimationFrame(loop)
    }

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      hover = { x: e.clientX - r.left, y: e.clientY - r.top }
      if (reduced) draw()
    }
    const onLeave = () => {
      hover = null
    }

    const io = new IntersectionObserver(([en]) => (visible = en.isIntersecting))
    io.observe(canvas)
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    resize()
    if (!reduced) raf = requestAnimationFrame(loop)
    const host = canvas.parentElement
    if (fine && host) {
      host.addEventListener('pointermove', onMove)
      host.addEventListener('pointerleave', onLeave)
    }
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      if (host) {
        host.removeEventListener('pointermove', onMove)
        host.removeEventListener('pointerleave', onLeave)
      }
    }
  }, [squareSize, speed, borderColor, hoverFill])

  return <canvas ref={canvasRef} aria-hidden className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} />
}
