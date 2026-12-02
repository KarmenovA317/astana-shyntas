import { useCallback, useEffect, useState } from 'react'
import { initLenis, ScrollTrigger, scrollToId } from './lib/motion'
import { privacyPolicy, refundPolicy } from './data/content'
import { site, waLink } from './config/site'
import Header from './sections/Header'
import Hero from './sections/Hero'
import Systems from './sections/Systems'
import Advantages from './sections/Advantages'
import Calculator from './sections/Calculator'
import Process from './sections/Process'
import Projects from './sections/Projects'
import Reviews from './sections/Reviews'
import Contact from './sections/Contact'
import Footer from './sections/Footer'
import Modal from './components/ui/Modal'
import ConsultModal from './components/ConsultModal'
import Requisites from './components/Requisites'
import { onConsult } from './lib/uiBus'
import { IconPhone, IconWhatsApp } from './components/ui/Icons'

type Policy = 'privacy' | 'refund' | null

export default function App() {
  const [policy, setPolicy] = useState<Policy>(null)
  const closePolicy = useCallback(() => setPolicy(null), [])
  const [consult, setConsult] = useState<string | null>(null)
  const closeConsult = useCallback(() => setConsult(null), [])

  useEffect(() => onConsult((t) => setConsult(t ?? 'Консультация инженера')), [])

  useEffect(() => {
    initLenis()
    const onLoad = () => ScrollTrigger.refresh()
    window.addEventListener('load', onLoad)
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
    return () => window.removeEventListener('load', onLoad)
  }, [])

  const doc = policy === 'privacy' ? privacyPolicy : policy === 'refund' ? refundPolicy : null

  return (
    <>
      <a href="#systems" onClick={(e) => { e.preventDefault(); scrollToId('systems') }} className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-ink">
        Перейти к содержанию
      </a>
      <Header />
      <main>
        <Hero />
        <Systems />
        <Advantages />
        <Calculator />
        <Process />
        <Projects />
        <Reviews />
        <Contact onOpenPrivacy={() => setPolicy('privacy')} />
      </main>
      <Footer onPolicy={setPolicy} />

      {/* Мобильная панель быстрой связи — не перекрывает контент: футер имеет нижний отступ */}
      <div data-mobile-bar className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-2 gap-2 sm:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <a href={`tel:${site.phoneHref}`} className="glass flex items-center justify-center gap-2 rounded-2xl bg-ink/80 py-3.5 text-[14px] font-semibold text-steel">
          <IconPhone width={18} height={18} /> Позвонить
        </a>
        <a href={waLink('Здравствуйте! Пишу с сайта Астана Шынтас.')} target="_blank" rel="noopener" className="flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-3.5 text-[14px] font-semibold text-[#062b14]">
          <IconWhatsApp width={18} height={18} /> WhatsApp
        </a>
      </div>

      <ConsultModal topic={consult} onClose={closeConsult} onOpenPrivacy={() => setPolicy('privacy')} />

      <Modal open={!!doc} onClose={closePolicy} label={doc?.title ?? ''} size="lg">
        {doc && (
          <article className="p-6 sm:p-10">
            <div className="eyebrow mb-3">Документ</div>
            <h2 className="pr-12 text-[clamp(1.6rem,3vw,2.2rem)] font-semibold tracking-[-0.03em]">{doc.title}</h2>
            <p className="mt-5 leading-relaxed text-steel-dim">{doc.intro}</p>
            <div className="mt-8 grid gap-7">
              {doc.sections.map((s) => (
                <section key={s.h}>
                  <h3 className="text-[16px] font-semibold text-steel">{s.h}</h3>
                  {s.p.map((p, i) => (
                    <p key={i} className="mt-2 text-[14.5px] leading-relaxed text-steel-dim">{p}</p>
                  ))}
                </section>
              ))}
            </div>
            <h3 className="mt-10 text-[16px] font-semibold text-steel">Реквизиты</h3>
            <Requisites className="mt-3" />
          </article>
        )}
      </Modal>
    </>
  )
}
