import { useRef } from 'react'
import { gsap, prefersReducedMotion, useGSAP } from '../../lib/motion'
import { partsByMode, type AdvMode, type ProfilePart } from '../../lib/profileParts'

const ALU = 'url(#ps-alu)'
const CHAMBER = '#0d1218'

/**
 * Схема вертикального разреза алюминиевого окна: рама, створка, терморазрыв, стеклопакет, уплотнители.
 * Слева — улица, справа — помещение. Активные для режима детали подсвечиваются цветами логотипа,
 * эффекты режима (звуковые волны, изотермы, блик по металлу) анимируются GSAP-таймлайном.
 */
export default function ProfileSchema({ mode }: { mode: AdvMode }) {
  const root = useRef<SVGSVGElement>(null)
  const active = partsByMode[mode]
  const on = (p: ProfilePart) => active.includes(p)
  const dim = (p: ProfilePart) => ({ opacity: on(p) ? 1 : 0.38, transition: 'opacity .6s cubic-bezier(.22,1,.36,1)' })

  useGSAP(
    () => {
      const fx = `[data-fx="${mode}"]`
      if (prefersReducedMotion()) {
        gsap.set(fx, { autoAlpha: 1 })
        return
      }
      const tl = gsap.timeline()
      tl.fromTo(fx, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.5, ease: 'power2.out' })
      tl.fromTo(`[data-part="${active.join('"],[data-part="')}"]`, { scale: 0.985, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.6, ease: 'back.out(3)' }, 0)
      if (mode === 'noise') {
        gsap.fromTo(
          '[data-wave]',
          { x: -40, autoAlpha: 0.95 },
          { x: 120, autoAlpha: 0, duration: 2.2, ease: 'sine.out', stagger: { each: 0.55, repeat: -1 } },
        )
        gsap.fromTo('[data-wave-in]', { autoAlpha: 0.25 }, { autoAlpha: 0.05, duration: 1.1, yoyo: true, repeat: -1, ease: 'sine.inOut' })
      }
      if (mode === 'frost') {
        gsap.fromTo('[data-iso]', { strokeDashoffset: 420 }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.12 })
      }
      if (mode === 'life') {
        gsap.fromTo('[data-shine]', { attr: { x: -260 } }, { attr: { x: 700 }, duration: 2.6, ease: 'power1.inOut', repeat: -1, repeatDelay: 0.6 })
      }
    },
    { scope: root, dependencies: [mode], revertOnUpdate: true },
  )

  const callout = (n: number, x: number, y: number, tx: number, ty: number, p: ProfilePart) => (
    <g style={dim(p)}>
      <line x1={x} y1={y} x2={tx} y2={ty} stroke={on(p) ? '#65C1F7' : '#687689'} strokeWidth={1.2} />
      <circle cx={x} cy={y} r={3} fill={on(p) ? '#65C1F7' : '#687689'} />
      <circle cx={tx} cy={ty} r={14} fill={on(p) ? '#65C1F7' : '#161d27'} stroke={on(p) ? '#9FE1E9' : '#3a4656'} />
      <text x={tx} y={ty + 0.5} textAnchor="middle" dominantBaseline="central" fontSize={14} fontWeight={700} fill={on(p) ? '#06132e' : '#9aa7b8'} fontFamily="Manrope Variable, sans-serif">
        {n}
      </text>
    </g>
  )

  return (
    <svg ref={root} viewBox="0 0 640 540" className="h-auto w-full" role="img" aria-label="Схема разреза алюминиевого профиля с терморазрывом и стеклопакетом">
      <defs>
        <linearGradient id="ps-alu" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#dfe6ee" />
          <stop offset=".5" stopColor="#9aa6b4" />
          <stop offset="1" stopColor="#5f6b7a" />
        </linearGradient>
        <linearGradient id="ps-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#9FE1E9" stopOpacity=".55" />
          <stop offset="1" stopColor="#65C1F7" stopOpacity=".3" />
        </linearGradient>
        <linearGradient id="ps-temp" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3E76EF" stopOpacity=".55" />
          <stop offset=".45" stopColor="#5371A7" stopOpacity=".18" />
          <stop offset=".62" stopColor="#7EACC8" stopOpacity=".06" />
          <stop offset="1" stopColor="#f0b37e" stopOpacity=".22" />
        </linearGradient>
        <linearGradient id="ps-shine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset=".5" stopColor="#fff" stopOpacity=".55" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <clipPath id="ps-alu-clip">
          <path d="M200 400h100v100H200zM340 400h110v100H340zM220 300h80v100h-80zM340 300h90v100h-90zM220 246h30v54h-30zM392 246h30v54h-30z" />
        </clipPath>
      </defs>

      {/* Режим «мороз»: температурный градиент от улицы к помещению */}
      {mode === 'frost' && (
      <g data-fx="frost">
        <rect x="0" y="0" width="640" height="540" rx="18" fill="url(#ps-temp)" />
        <text x="32" y="64" fontSize="34" fontWeight={700} fill="#9FE1E9" fontFamily="Manrope Variable, sans-serif">−40 °C</text>
        <text x="32" y="90" fontSize="14" fill="#9aa7b8" fontFamily="Manrope Variable, sans-serif">улица</text>
        <text x="608" y="64" textAnchor="end" fontSize="34" fontWeight={700} fill="#e4eaf2" fontFamily="Manrope Variable, sans-serif">+20 °C</text>
        <text x="608" y="90" textAnchor="end" fontSize="14" fill="#9aa7b8" fontFamily="Manrope Variable, sans-serif">помещение</text>
        {[0, 1, 2, 3].map((i) => (
          <path
            key={i}
            data-iso
            d={`M${262 + i * 34} 30 C ${270 + i * 30} 200, ${300 + i * 12} 330, ${306 + i * 9} 520`}
            fill="none"
            stroke={i < 2 ? '#65C1F7' : '#9FE1E9'}
            strokeWidth={1.4}
            strokeDasharray="420"
            opacity={0.75 - i * 0.12}
          />
        ))}
      </g>
      )}

      {/* Режим «шум»: звуковые волны гаснут на стеклопакете */}
      {mode === 'noise' && (
      <g data-fx="noise">
        {[0, 1, 2, 3].map((i) => (
          <path key={i} data-wave d="M90 100 q 40 80 0 160" fill="none" stroke="#65C1F7" strokeWidth={3} strokeLinecap="round" />
        ))}
        <text x="32" y="64" fontSize="34" fontWeight={700} fill="#65C1F7" fontFamily="Manrope Variable, sans-serif">75 дБ</text>
        <text x="32" y="90" fontSize="14" fill="#9aa7b8" fontFamily="Manrope Variable, sans-serif">шум улицы</text>
        <path data-wave-in d="M470 130 q 22 40 0 80" fill="none" stroke="#9FE1E9" strokeWidth={2} strokeLinecap="round" />
        <text x="608" y="64" textAnchor="end" fontSize="34" fontWeight={700} fill="#e4eaf2" fontFamily="Manrope Variable, sans-serif">33 дБ</text>
        <text x="608" y="90" textAnchor="end" fontSize="14" fill="#9aa7b8" fontFamily="Manrope Variable, sans-serif">в комнате</text>
      </g>
      )}

      {/* Стеклопакет: три стекла и две дистанционные рамки */}
      <g data-part="glass" style={dim('glass')}>
        {[250, 312, 374].map((x) => (
          <rect key={x} x={x} y={40} width={18} height={262} rx={2} fill="url(#ps-glass)" stroke={on('glass') ? '#9FE1E9' : '#5f6b7a'} strokeWidth={1.2} />
        ))}
        {[268, 330].map((x) => (
          <g key={x}>
            <rect x={x} y={270} width={44} height={30} fill="#7c8796" />
            <rect x={x + 4} y={274} width={36} height={20} fill="#2a323d" />
            <rect x={x} y={300} width={44} height={8} fill="#11161c" />
          </g>
        ))}
      </g>

      {/* Алюминиевые полупрофили створки и рамы с камерами */}
      <g data-part="alu" style={dim('alu')}>
        <g stroke={on('alu') ? '#65C1F7' : 'rgba(255,255,255,.18)'} strokeWidth={1.4}>
          {/* створка */}
          <rect x="220" y="300" width="80" height="100" fill={ALU} />
          <rect x="340" y="300" width="90" height="100" fill={ALU} />
          <rect x="220" y="246" width="30" height="58" fill={ALU} />
          <rect x="392" y="246" width="30" height="58" fill={ALU} />
          {/* рама */}
          <rect x="200" y="400" width="100" height="100" fill={ALU} />
          <rect x="340" y="400" width="110" height="100" fill={ALU} />
        </g>
        {[
          [232, 314, 56, 30], [232, 352, 56, 34], [352, 314, 66, 30], [352, 352, 66, 34],
          [212, 414, 76, 32], [212, 456, 76, 32], [352, 414, 86, 32], [352, 456, 86, 32],
        ].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y} width={w} height={h} rx={2} fill={CHAMBER} />
        ))}
        {mode === 'life' && (
          <g clipPath="url(#ps-alu-clip)" data-fx="life">
            <rect data-shine x={-260} y={230} width={200} height={290} fill="url(#ps-shine)" />
          </g>
        )}
      </g>

      {/* Терморазрыв: полиамидные вставки между полупрофилями */}
      <g data-part="thermal" style={dim('thermal')}>
        {[312, 378, 412, 478].map((y) => (
          <g key={y} fill={on('thermal') ? '#9FE1E9' : '#3a4350'} stroke={on('thermal') ? '#65C1F7' : 'none'}>
            <rect x="296" y={y} width="48" height="10" rx="2" />
            <rect x="292" y={y - 3} width="8" height="16" rx="2" />
            <rect x="340" y={y - 3} width="8" height="16" rx="2" />
          </g>
        ))}
      </g>

      {/* Уплотнители EPDM: наружный, центральный, внутренний */}
      <g data-part="seals" style={dim('seals')} fill="#0b0f14" stroke={on('seals') ? '#9FE1E9' : '#3a4656'} strokeWidth={1.6}>
        <rect x="243" y="252" width="9" height="26" rx="4" />
        <rect x="390" y="252" width="9" height="26" rx="4" />
        <rect x="300" y="394" width="40" height="12" rx="6" />
      </g>

      {/* Стена и откос */}
      <rect x="140" y="500" width="360" height="30" fill="#1a222d" stroke="rgba(255,255,255,.08)" />
      <path d="M150 500v30M190 500v30M230 500v30M270 500v30M310 500v30M350 500v30M390 500v30M430 500v30M470 500v30" stroke="rgba(255,255,255,.05)" />

      {/* Выноски */}
      {callout(1, 321, 160, 520, 150, 'glass')}
      {callout(2, 248, 266, 140, 300, 'seals')}
      {callout(3, 320, 417, 540, 420, 'thermal')}
      {callout(4, 410, 470, 540, 480, 'alu')}
    </svg>
  )
}
