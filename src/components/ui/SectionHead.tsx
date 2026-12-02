import type { ReactNode } from 'react'
import BlurText, { type Segment } from '../reactbits/BlurText'

interface Props {
  eyebrow: string
  title: Segment[]
  lead?: ReactNode
  align?: 'left' | 'split'
  aside?: ReactNode
}

export default function SectionHead({ eyebrow, title, lead, align = 'split', aside }: Props) {
  return (
    <div className={`mb-12 grid gap-6 sm:mb-16 ${align === 'split' ? 'lg:grid-cols-[1.2fr_1fr] lg:items-end' : ''}`}>
      <div>
        <div data-reveal className="eyebrow mb-5 flex items-center gap-3">
          <span className="h-px w-8 bg-brand/60" />
          {eyebrow}
        </div>
        <BlurText segments={title} className="h-section max-w-[18ch]" />
      </div>
      {(lead || aside) && (
        <div data-reveal className="max-w-xl text-[1.02rem] leading-relaxed text-steel-dim lg:justify-self-end">
          {lead}
          {aside}
        </div>
      )}
    </div>
  )
}
