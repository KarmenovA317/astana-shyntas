/** Путь к файлу из public/ с учётом base (GitHub Pages: /astana-shyntas/). */
export const asset = (p: string) => `${import.meta.env.BASE_URL}${p.replace(/^\//, '')}`
