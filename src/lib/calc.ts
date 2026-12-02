import { pricing, site } from '../config/site'
import type { ConstructionType } from './calcBus'

export type SashMode = 'fixed' | 'turn' | 'tilt' | 'tiltturn' | 'slide'
export type Profile = keyof typeof pricing.profile
export type Glass = keyof typeof pricing.glass

export interface Cell {
  x: number
  y: number
  w: number
  h: number
  mode: SashMode
  hinge: 'left' | 'right'
  editable: boolean
  modes: SashMode[]
}

export const typeMeta: Record<ConstructionType, { label: string; short: string; w: [number, number, number]; h: [number, number, number] }> = {
  w1: { label: 'Окно 1-створчатое', short: '1 створка', w: [500, 1300, 800], h: [600, 1900, 1300] },
  w2: { label: 'Окно 2-створчатое', short: '2 створки', w: [900, 2400, 1400], h: [800, 2100, 1500] },
  w3: { label: 'Окно 3-створчатое', short: '3 створки', w: [1500, 3300, 2100], h: [800, 2300, 1500] },
  door: { label: 'Дверь / входная группа', short: 'Дверь', w: [800, 2600, 1000], h: [2000, 3000, 2200] },
  vitrage: { label: 'Витраж / фасад', short: 'Витраж', w: [1500, 7000, 3600], h: [2000, 6000, 2800] },
  sliding: { label: 'Раздвижной портал', short: 'Портал', w: [2000, 6000, 3600], h: [1800, 2800, 2300] },
}

export const modeLabel: Record<SashMode, string> = {
  fixed: 'глухая',
  turn: 'поворотная',
  tilt: 'откидная',
  tiltturn: 'поворотно-откидная',
  slide: 'раздвижная',
}

export const colors = pricing.colors
export type ColorId = (typeof colors)[number]['id']

/** Геометрия ячеек конструкции в мм. */
export function buildCells(type: ConstructionType, W: number, H: number, prev?: SashMode[]): Cell[] {
  const pick = (i: number, def: SashMode, allowed: SashMode[]) => {
    const m = prev?.[i]
    return m && allowed.includes(m) ? m : def
  }
  const winModes: SashMode[] = ['fixed', 'tiltturn', 'turn', 'tilt']
  if (type === 'w1' || type === 'w2' || type === 'w3') {
    const n = type === 'w1' ? 1 : type === 'w2' ? 2 : 3
    const cw = W / n
    const defaults: SashMode[][] = [['tiltturn'], ['fixed', 'tiltturn'], ['tiltturn', 'fixed', 'tiltturn']]
    return Array.from({ length: n }, (_, i) => ({
      x: i * cw, y: 0, w: cw, h: H,
      mode: pick(i, defaults[n - 1][i], winModes),
      hinge: n === 1 ? 'left' : i < n / 2 ? 'left' : 'right',
      editable: true,
      modes: winModes,
    }))
  }
  if (type === 'sliding') {
    // 2–4 полотна; стрелка показывает направление сдвига к соседнему полотну
    const n = W >= 4200 ? 4 : W >= 3000 ? 3 : 2
    const cw = W / n
    const defaults: SashMode[][] = [['fixed', 'slide'], ['slide', 'fixed', 'slide'], ['fixed', 'slide', 'slide', 'fixed']]
    return Array.from({ length: n }, (_, i) => ({
      x: i * cw, y: 0, w: cw, h: H,
      mode: pick(i, defaults[n - 2][i], ['fixed', 'slide']),
      hinge: i === n - 1 ? 'left' : i === 0 ? 'right' : i % 2 ? 'left' : 'right',
      editable: true,
      modes: ['fixed', 'slide'] as SashMode[],
    }))
  }
  if (type === 'door') {
    const transom = H > 2350 ? Math.min(H - 2100, H * 0.3) : 0
    const leafH = H - transom
    const leaves = W > 1350 ? 2 : 1
    const lw = W / leaves
    const cells: Cell[] = Array.from({ length: leaves }, (_, i) => ({
      x: i * lw, y: transom, w: lw, h: leafH,
      mode: pick(i, 'turn', ['turn', 'fixed']),
      hinge: leaves === 1 ? 'left' : i === 0 ? 'left' : 'right',
      editable: leaves > 1,
      modes: ['turn', 'fixed'] as SashMode[],
    }))
    if (transom) cells.push({ x: 0, y: 0, w: W, h: transom, mode: 'fixed', hinge: 'left', editable: false, modes: ['fixed'] })
    return cells
  }
  // vitrage grid
  const cols = Math.max(2, Math.ceil(W / 1250))
  const rows = Math.max(2, Math.ceil(H / 1600))
  const cw = W / cols
  const rh = H / rows
  const cells: Cell[] = []
  let k = 0
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const isOpenDefault = r === rows - 1 && c === Math.floor(cols / 2)
      cells.push({
        x: c * cw, y: r * rh, w: cw, h: rh,
        mode: pick(k, isOpenDefault ? 'tiltturn' : 'fixed', ['fixed', 'tiltturn']),
        hinge: c < cols / 2 ? 'left' : 'right',
        editable: true,
        modes: ['fixed', 'tiltturn'],
      })
      k++
    }
  }
  return cells
}

export interface Quote {
  area: number
  openings: number
  base: number
  install: number
  total: number
  monthly: number
}

export function quote(type: ConstructionType, W: number, H: number, cells: Cell[], profile: Profile, glass: Glass, color: ColorId): Quote {
  const area = (W * H) / 1_000_000
  const openings = cells.filter((c) => c.mode !== 'fixed').length
  const colorCoef = colors.find((c) => c.id === color)?.coef ?? 1
  const base =
    area * pricing.profile[profile].perM2 * pricing.glass[glass].coef * pricing.typeCoef[type] * colorCoef + openings * pricing.sashOpening
  const install = area * pricing.installPerM2
  const total = Math.max(pricing.minOrder, Math.round((base + install) / 1000) * 1000)
  return { area, openings, base, install, total, monthly: Math.ceil(total / site.installmentMonths / 100) * 100 }
}

export const fmt = (n: number) => new Intl.NumberFormat('ru-RU').format(Math.round(n))
export const fmtMm = (n: number) => new Intl.NumberFormat('ru-RU').format(Math.round(n))
