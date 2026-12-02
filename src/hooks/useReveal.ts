import type { RefObject } from 'react'
import { gsap, prefersReducedMotion, useGSAP } from '../lib/motion'

/** Появление дочерних элементов с [data-reveal] при скролле. Только transform/opacity — без CLS. */
export function useReveal(root: RefObject<HTMLElement | null>, opts: { y?: number; stagger?: number } = {}) {
  const { y = 32, stagger = 0.08 } = opts
  useGSAP(
    () => {
      if (prefersReducedMotion()) return
      const items = gsap.utils.toArray<HTMLElement>('[data-reveal]', root.current)
      gsap.set(items, { opacity: 0, y })
      items.forEach((item) => {
        gsap.to(item, {
          opacity: 1,
          y: 0,
          duration: 1.1,
          ease: 'expo.out',
          delay: Number(item.dataset.revealDelay ?? 0) * stagger,
          scrollTrigger: { trigger: item, start: 'top 90%', once: true },
        })
      })
    },
    { scope: root, dependencies: [y, stagger] },
  )
}
