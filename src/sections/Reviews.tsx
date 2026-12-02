import { useCallback, useRef, useState } from 'react'
import { reviews } from '../data/content'
import { useReveal } from '../hooks/useReveal'
import SectionHead from '../components/ui/SectionHead'
import SpotlightCard from '../components/reactbits/SpotlightCard'
import Modal from '../components/ui/Modal'

const Stars = () => (
  <div className="flex gap-0.5 text-brand" aria-label="Оценка 5 из 5">
    {Array.from({ length: 5 }).map((_, i) => (
      <svg key={i} width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden><path d="m12 2.8 2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4L2.8 9.5l6.4-.8L12 2.8Z" /></svg>
    ))}
  </div>
)

export default function Reviews() {
  const root = useRef<HTMLElement>(null)
  useReveal(root)
  const [proof, setProof] = useState<string | null>(null)
  const close = useCallback(() => setProof(null), [])

  return (
    <section id="reviews" ref={root} className="relative border-t border-line bg-ink-2/40 py-24 sm:py-32">
      <div className="container-x">
        <SectionHead
          eyebrow="О нас говорят"
          title={['Отзывы', { text: 'клиентов', className: 'text-steel-mute' }]}
          lead="Частные дома, офисы и B2B-заказчики, которые возвращаются к нам с новыми объектами. У каждого отзыва — оригинальный скриншот."
        />

        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {reviews.map((r, i) => (
            <SpotlightCard
              key={i}
              className="glass mb-4 break-inside-avoid rounded-[22px] bg-ink/40 p-6 sm:p-7"
              spotlightColor="rgba(159, 225, 233,0.10)"
            >
              <figure className="relative z-[2]">
                <div className="flex items-center justify-between">
                  <Stars />
                  <span className="font-mono text-[40px] leading-none text-line-2" aria-hidden>“</span>
                </div>
                <blockquote className="mt-3 text-[15.5px] leading-relaxed text-steel">{r.text}</blockquote>
                <figcaption className="mt-5 flex items-center justify-between gap-3 border-t border-line pt-4">
                  <span className="text-[12px] text-steel-mute">{r.tag}</span>
                  <button onClick={() => setProof(r.img)} className="shrink-0 text-[12.5px] font-medium text-brand underline-offset-4 hover:underline">
                    Оригинал отзыва
                  </button>
                </figcaption>
              </figure>
            </SpotlightCard>
          ))}
        </div>
      </div>

      <Modal open={!!proof} onClose={close} label="Оригинальный скриншот отзыва" size="md">
        {proof && <img src={proof} alt="Скриншот отзыва клиента" width={640} height={1138} className="mx-auto max-h-[86dvh] w-auto" />}
      </Modal>
    </section>
  )
}
