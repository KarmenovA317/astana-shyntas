/** Режимы блока «Технологии» и детали профиля, которые подсвечиваются в каждом режиме. */
export type AdvMode = 'noise' | 'frost' | 'life'
export type ProfilePart = 'glass' | 'seals' | 'thermal' | 'alu'

export const partsByMode: Record<AdvMode, ProfilePart[]> = {
  noise: ['glass', 'seals'],
  frost: ['thermal', 'seals'],
  life: ['alu'],
}

/** Номера выносок на схеме — совпадают с легендой под схемой. */
export const partLegend: { id: ProfilePart; n: number; label: string }[] = [
  { id: 'glass', n: 1, label: 'Стеклопакет 4-10-4-10-4 с дистанционными рамками' },
  { id: 'seals', n: 2, label: 'Три контура EPDM-уплотнителей' },
  { id: 'thermal', n: 3, label: 'Терморазрыв из полиамида с стекловолокном' },
  { id: 'alu', n: 4, label: 'Алюминиевый профиль с порошковой окраской' },
]
