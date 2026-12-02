import { useEffect, useState } from 'react'
import { nav, site, waLink } from '../config/site'
import { scrollToId } from '../lib/motion'
import MagneticButton from '../components/reactbits/MagneticButton'
import { IconClose, IconMenu, IconWhatsApp, Logo, IconPhone } from '../components/ui/Icons'

export default function Header() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    nav.forEach((n) => {
      const el = document.getElementById(n.id)
      if (el) io.observe(el)
    })
    return () => {
      window.removeEventListener('scroll', onScroll)
      io.disconnect()
    }
  }, [])

  const go = (id: string) => {
    setOpen(false)
    scrollToId(id)
  }

  return (
    <header className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-5 sm:pt-4">
      <div
        className={`mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-4 rounded-2xl px-4 transition-[background,border-color,box-shadow] duration-500 sm:px-5 ${
          scrolled || open ? 'glass bg-ink/60 shadow-[0_20px_60px_-30px_rgba(0,0,0,.9)]' : 'border border-transparent'
        }`}
      >
        <a href="#top" onClick={(e) => { e.preventDefault(); go('top') }} aria-label="Астана Шынтас — наверх">
          <Logo />
        </a>

        <nav className="hidden items-center gap-1 xl:flex" aria-label="Основная навигация">
          {nav.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              onClick={(e) => { e.preventDefault(); go(n.id) }}
              className={`relative rounded-full px-3.5 py-2 text-[13.5px] font-medium transition-colors ${
                active === n.id ? 'text-steel' : 'text-steel-dim hover:text-steel'
              }`}
            >
              {n.label}
              <span className={`absolute inset-x-3.5 -bottom-0.5 h-px bg-brand transition-transform duration-500 ${active === n.id ? 'scale-x-100' : 'scale-x-0'}`} />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden w-[150px] items-center justify-center gap-2 whitespace-nowrap rounded-full border border-line py-1.5 text-[12.5px] font-medium tabular-nums text-steel-dim 2xl:inline-flex">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </span>
            {site.city} + {site.radiusKm} км
          </span>
          <a
            href={waLink('Здравствуйте! Пишу с сайта Астана Шынтас.')}
            target="_blank"
            rel="noopener"
            aria-label="Написать в WhatsApp"
            className="grid h-10 w-10 place-items-center rounded-full border border-line-2 text-[#25D366] transition hover:bg-white/5"
          >
            <IconWhatsApp />
          </a>
          <a href={`tel:${site.phoneHref}`} aria-label="Позвонить" className="hidden h-10 w-10 place-items-center rounded-full border border-line-2 text-steel transition hover:bg-white/5 sm:grid xl:hidden">
            <IconPhone width={18} height={18} />
          </a>
          <div className="hidden sm:block">
            <MagneticButton className="btn-primary !px-5 !py-2.5 !text-[13.5px]" onClick={() => go('calculator')}>
              Рассчитать проект
            </MagneticButton>
          </div>
          <button
            className="grid h-10 w-10 place-items-center rounded-full border border-line-2 text-steel xl:hidden"
            aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <IconClose /> : <IconMenu />}
          </button>
        </div>
      </div>

      {open && (
        <div className="glass mx-auto mt-2 max-w-[1360px] rounded-2xl bg-ink/85 p-3 xl:hidden">
          <nav className="grid" aria-label="Мобильная навигация">
            {nav.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                onClick={(e) => { e.preventDefault(); go(n.id) }}
                className="flex items-center justify-between rounded-xl px-4 py-3.5 text-[17px] font-medium text-steel hover:bg-white/5"
              >
                {n.label}
              </a>
            ))}
          </nav>
          <div className="mt-2 grid grid-cols-2 gap-2 p-1">
            <a href={`tel:${site.phoneHref}`} className="btn-ghost !py-3">Позвонить</a>
            <button className="btn-primary !py-3" onClick={() => go('calculator')}>Рассчитать</button>
          </div>
        </div>
      )}
    </header>
  )
}
