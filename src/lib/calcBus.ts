import { scrollToId } from './motion'

export type ConstructionType = 'w1' | 'w2' | 'w3' | 'door' | 'vitrage' | 'sliding'

const EVT = 'calc:preset'

/** Открыть калькулятор с предвыбранным типом конструкции (из каталога систем). */
export function presetCalculator(type: ConstructionType) {
  window.dispatchEvent(new CustomEvent<ConstructionType>(EVT, { detail: type }))
  setTimeout(() => scrollToId('calculator'), 60)
}

export function onCalcPreset(cb: (t: ConstructionType) => void) {
  const h = (e: Event) => cb((e as CustomEvent<ConstructionType>).detail)
  window.addEventListener(EVT, h)
  return () => window.removeEventListener(EVT, h)
}
