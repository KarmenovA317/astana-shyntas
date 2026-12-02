/**
 * Единый конфиг сайта. Всё, что меняет владелец бизнеса, — здесь.
 * Телефон, WhatsApp, вебхук заявок, базовые цены калькулятора.
 */
export const site = {
  brand: 'Астана Шынтас',
  legalName: 'ИП «Астана Шынтас»',
  bin: '880624301766',

  /** Телефон для отображения */
  phoneDisplay: '+7 775 558 08 88',
  /** Телефон для tel: — только цифры и + */
  phoneHref: '+77755580888',
  /** Номер WhatsApp в международном формате без + и пробелов */
  whatsapp: '77755580888',
  instagram: 'https://instagram.com/astana_shyntas1',

  /** Публичный адрес сайта (для canonical / Open Graph) */
  url: 'https://karmenova317.github.io/astana-shyntas/',

  city: 'Астана',
  radiusKm: 300,
  experienceYears: 15,
  warrantyProfileYears: 7,
  serviceYears: 2,
  installmentMonths: 12,
  lateFeeUsd: 4,

  /**
   * URL обработчика заявок (POST JSON). Например вебхук Make / n8n / Bitrix24 / Google Apps Script.
   * Если пусто — форма открывает WhatsApp с готовым текстом заявки.
   */
  leadWebhookUrl: '' as string,

  /** Ориентировочный курс для пересчёта компенсации $4/день в тенге (только для текста) */
  usdToKzt: 520,
} as const

/**
 * Ориентировочные цены калькулятора, ₸ за м².
 * ВАЖНО: это стартовые значения для демонстрации — владелец должен заменить их актуальным прайсом.
 */
export const pricing = {
  profile: {
    cold: { label: 'Холодный профиль', perM2: 42000, note: 'Балконы, лоджии, неотапливаемые помещения, перегородки' },
    warm: { label: 'Тёплый профиль', perM2: 78000, note: 'Терморазрыв — для жилых и отапливаемых помещений' },
  },
  glass: {
    single: { label: 'Однокамерный', coef: 1, spec: '4-16-4', u: '2.7' },
    double: { label: 'Двухкамерный', coef: 1.18, spec: '4-10-4-10-4', u: '1.9' },
    energy: { label: 'Энергосберегающий i-стекло', coef: 1.32, spec: '4i-14Ar-4-14Ar-4i', u: '0.9' },
  },
  /** Надбавка за каждую открывающуюся створку, ₸ */
  sashOpening: 18000,
  /** Коэффициент сложности по типу конструкции */
  typeCoef: {
    w1: 1,
    w2: 1,
    w3: 1,
    door: 1.35,
    vitrage: 0.92,
    sliding: 1.28,
  },
  /**
   * Цвета профиля в калькуляторе: подпись, цвет на чертеже и наценка (коэффициент к стоимости конструкции).
   * Порядок здесь = порядок кружков в калькуляторе.
   */
  colors: [
    { id: 'graphite', label: 'Графит RAL 7016', hex: '#3B4148', coef: 1 },
    { id: 'black', label: 'Чёрный RAL 9005', hex: '#16181B', coef: 1.03 },
    { id: 'white', label: 'Белый RAL 9016', hex: '#EEF1F4', coef: 1 },
    { id: 'silver', label: 'Серебро RAL 9006', hex: '#B8C0CA', coef: 1.02 },
    { id: 'brand', label: 'Фирменный синий Астана Шынтас', hex: '#3E76EF', coef: 1.08 },
  ],
  /** Монтаж, ₸ за м² */
  installPerM2: 6500,
  /** Минимальная стоимость заказа, ₸ */
  minOrder: 85000,
} as const

export const waLink = (text: string) =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`

export const nav = [
  { id: 'systems', label: 'Системы' },
  { id: 'advantages', label: 'Технологии' },
  { id: 'calculator', label: 'Калькулятор' },
  { id: 'process', label: 'Процесс' },
  { id: 'projects', label: 'Объекты' },
  { id: 'reviews', label: 'Отзывы' },
  { id: 'contacts', label: 'Контакты' },
] as const
