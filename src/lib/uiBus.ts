/** Шина UI-событий: открыть модалку консультации из любой секции. */
const CONSULT = 'ui:consult'

export const openConsult = (topic?: string) => window.dispatchEvent(new CustomEvent(CONSULT, { detail: topic }))

export function onConsult(fn: (topic?: string) => void) {
  const h = (e: Event) => fn((e as CustomEvent<string | undefined>).detail)
  window.addEventListener(CONSULT, h)
  return () => window.removeEventListener(CONSULT, h)
}
