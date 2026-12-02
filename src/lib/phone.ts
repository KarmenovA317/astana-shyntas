/** Маска телефона +7 (___) ___-__-__ */
export function maskPhone(raw: string): string {
  let d = raw.replace(/\D/g, '')
  // убираем код страны (+7 или 8 в начале), а затем «8», набранную по привычке после +7
  const pastedNational = !raw.trim().startsWith('+') && d.length === 10
  if (!pastedNational && (d.startsWith('7') || d.startsWith('8'))) d = d.slice(1)
  if (d.startsWith('8')) d = d.slice(1)
  const p = d.slice(0, 10)
  let out = '+7'
  if (p.length > 0) out += ' (' + p.slice(0, 3)
  if (p.length > 3) out += ') ' + p.slice(3, 6)
  if (p.length > 6) out += '-' + p.slice(6, 8)
  if (p.length > 8) out += '-' + p.slice(8, 10)
  return out
}

export const phoneDigits = (masked: string) => masked.replace(/\D/g, '')
export const isPhoneComplete = (masked: string) => phoneDigits(masked).length === 11
