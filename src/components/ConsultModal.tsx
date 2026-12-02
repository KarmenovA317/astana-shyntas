import { asset } from '../lib/asset'
import Modal from './ui/Modal'
import LeadForm from './LeadForm'
import Requisites from './Requisites'

interface Props {
  topic: string | null
  onClose: () => void
  onOpenPrivacy: () => void
}

/** Модалка «Консультация инженера»: открывается из любого блока через openConsult(topic). */
export default function ConsultModal({ topic, onClose, onOpenPrivacy }: Props) {
  return (
    <Modal open={topic !== null} onClose={onClose} label="Консультация инженера" size="xl">
      <div className="grid md:grid-cols-[0.9fr_1.1fr]">
        <div className="relative hidden md:block">
          <img
            src={asset('images/arch/facade-sunrise-sm.webp')}
            alt=""
            aria-hidden
            width={960}
            height={640}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-ink/20 to-ink-2" />
          <div className="absolute bottom-6 left-6 right-10">
            <div className="text-[1.35rem] font-semibold leading-tight tracking-[-0.02em] text-steel">Инженер перезвонит за 15 минут</div>
            <p className="mt-2 text-[14px] text-steel-dim">Подскажет систему, стеклопакет и бюджет. Замер бесплатный.</p>
          </div>
        </div>
        <div className="p-6 sm:p-10">
          <div className="eyebrow mb-3">{topic && topic !== 'Консультация инженера' ? topic : 'Консультация'}</div>
          <h2 className="pr-12 text-[clamp(1.6rem,3vw,2.3rem)] font-semibold leading-[1.05] tracking-[-0.03em]">Бесплатная консультация и замер</h2>
          <LeadForm
            topic={topic ?? undefined}
            onOpenPrivacy={() => {
              onClose()
              onOpenPrivacy()
            }}
            submitLabel="Жду звонка инженера"
          />
          <Requisites className="mt-6" />
        </div>
      </div>
    </Modal>
  )
}
