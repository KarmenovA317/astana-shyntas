# Астана Шынтас — сайт

Одностраничный сайт производителя алюминиевых окон, дверей, витражей и фасадного остекления (Астана + 300 км).

**Сайт:** https://karmenova317.github.io/astana-shyntas/

Стек: React 19, Vite 8, TypeScript, Tailwind CSS 4, GSAP + ScrollTrigger (`@gsap/react`), Lenis.

## Запуск

```bash
npm install && npm run dev
```

Откроется `http://localhost:5173`.

| Команда | Что делает |
|---|---|
| `npm run dev` | dev-сервер с HMR |
| `npm run build` | проверка типов (`tsc -b`) и продакшн-сборка в `dist/` |
| `npm run preview` | локальный просмотр продакшн-сборки (`http://localhost:4173`) |
| `npm run typecheck` | только проверка типов |
| `npm run lint` | oxlint |
| `npm run qa` | Playwright QA (нужен запущенный `preview` или `dev`, см. ниже) |

## Публикация (GitHub Pages)

Каждый push в `main` запускает `.github/workflows/deploy.yml`: сборка с `BASE_PATH=/astana-shyntas/` и выкладка на GitHub Pages. Через 1–2 минуты изменения видны на сайте. Ход сборки — вкладка **Actions** репозитория.

Собственный домен (например, `astana-shyntas.kz`):

1. В репозитории: **Settings → Pages → Custom domain**, указать домен.
2. У регистратора домена: записи `A` на IP GitHub Pages или `CNAME` на `karmenova317.github.io`.
3. В `deploy.yml` заменить `BASE_PATH: /astana-shyntas/` на `BASE_PATH: /`.
4. Заменить адрес сайта в `src/config/site.ts` (`url`) и в `index.html` (canonical, `og:url`, `og:image`).

## Что менять владельцу: `src/config/site.ts`

Контакты, гарантии, цены и цвета собраны в одном файле. После правки достаточно сделать commit и push в `main`: сайт пересоберётся сам.
Правка прямо на GitHub: открыть файл → значок карандаша → изменить → **Commit changes**.

### Телефон и WhatsApp

```ts
phoneDisplay: '+7 775 558 08 88', // как показывать на сайте
phoneHref: '+77755580888',        // для ссылки tel: — только + и цифры
whatsapp: '77755580888',          // для wa.me — только цифры, без +
instagram: 'https://instagram.com/astana_shyntas1',
```

Все кнопки звонка и WhatsApp (шапка, мобильная панель, калькулятор, формы, футер, реквизиты) берут номер отсюда.

### Реквизиты, гарантии, зона выезда

```ts
legalName: 'ИП «Астана Шынтас»',
bin: '880624301766',
radiusKm: 300,             // зона выезда, км
experienceYears: 15,       // «15+ лет опыта»
warrantyProfileYears: 7,   // «гарантия до 7 лет»
serviceYears: 2,
installmentMonths: 12,     // рассрочка, мес
lateFeeUsd: 4,             // компенсация за день просрочки, $
usdToKzt: 520,             // курс для пересчёта $4 в тенге в тексте
```

### Цены калькулятора: объект `pricing`

| Поле | Что это |
|---|---|
| `profile.warm.perM2`, `profile.cold.perM2` | цена за м² тёплого и холодного профиля, ₸ |
| `glass.<тип>.coef` | множитель стеклопакета (1-камерный = 1) |
| `sashOpening` | надбавка за каждую открывающуюся или раздвижную створку, ₸ |
| `typeCoef` | множитель по типу: окна, дверь, витраж, раздвижной портал (`sliding`) |
| `colors` | цвета профиля: подпись, цвет на чертеже (`hex`) и множитель цены (`coef`). Порядок = порядок кружков в калькуляторе |
| `installPerM2` | монтаж за м², ₸ |
| `minOrder` | минимальная сумма заказа, ₸ |

Формула: `площадь × цена профиля × стеклопакет × тип × цвет + створки × надбавка + площадь × монтаж`, не ниже минимального заказа, округление до 1 000 ₸. Платёж в рассрочку = итог / `installmentMonths`.
**Текущие цены стартовые: их нужно сверить с реальным прайсом.**

### Заявки с формы

```ts
leadWebhookUrl: '',
```

- **Пусто** (по умолчанию): форма открывает WhatsApp компании с готовым текстом заявки.
- **URL**: форма отправляет `POST` с JSON `{ name, phone, objectType, topic, source, createdAt }` и показывает экран успеха. Подойдёт вебхук Make, n8n, Bitrix24, amoCRM или Google Apps Script. Сервер должен отвечать `2xx` и разрешать CORS для домена сайта.

### Тексты

`src/data/content.ts` — системы (характеристики в модалках), объекты портфолио (фото, подписи, задачи), отзывы, шаги процесса, политики.
`src/sections/Advantages.tsx` → `modes` — тексты и цифры блока «Технологии».

## Фирменный стиль

Цвета взяты из логотипа скриптом `scripts/brand/extract_logo.py` (KMeans по пикселям знака):

| Роль | HEX |
|---|---|
| navy | `#253782` |
| steel | `#5371A7` |
| royal (глубина градиентов, «фирменный синий» профиля) | `#3E76EF` |
| mist | `#7EACC8` |
| sky (основной акцент `brand`) | `#65C1F7` |
| ice (блик стекла `brand-ice`) | `#9FE1E9` |
| словесная часть логотипа | `#020202` |

Токены Tailwind — в `src/index.css` (`@theme`). Логотип: `public/brand/logo-mark.svg`, PNG-версии и палитра — там же.

## Структура

```
src/
  config/site.ts          ← контакты, реквизиты, цены, цвета
  data/content.ts         ← тексты, объекты, отзывы, политики
  lib/
    asset.ts              ← пути к public/ с учётом base (GitHub Pages)
    motion.ts             ← GSAP + ScrollTrigger + useGSAP + Lenis
    calc.ts               ← геометрия створок и расчёт стоимости
    calcBus.ts, uiBus.ts  ← каталог → калькулятор, открытие модалки консультации
    phone.ts              ← маска +7 (___) ___-__-__
    profileParts.ts       ← режимы блока «Технологии»
  components/
    reactbits/            ← SpotlightCard, MagneticButton, BlurText, CountUp, Squares
    ui/                   ← Modal, Blueprint (чертёж калькулятора), ProfileSchema (разрез профиля), иконки, логотип
    LeadForm.tsx, ConsultModal.tsx, Requisites.tsx
  sections/               ← Header, Hero, Systems, Advantages, Calculator, Process, Projects, Reviews, Contact, Footer
public/
  brand/                  ← логотип (SVG/PNG) и палитра
  images/arch/            ← архитектурные фото (CC0, Wikimedia Commons)
  img/                    ← фото объектов и отзывов с оригинального сайта (WebP 1600 + 900 px)
scripts/
  brand/                  ← извлечение палитры, рендер PNG, фавиконки и OG-картинка
  images/build_images.py  ← конвертация и улучшение фото в WebP
  qa.mjs, qa-interactions.mjs
```

## QA

```bash
BASE_PATH=/astana-shyntas/ npm run build && BASE_PATH=/astana-shyntas/ npm run preview
```

```bash
npx playwright install chromium
```

```bash
QA_URL=http://localhost:4173/astana-shyntas/ npm run qa
```

`qa.mjs` проверяет 1440×900, 390×844 и 1024×768: все картинки загружены, нет горизонтального скролла и переполнения шапки, CLS, нет ошибок консоли и ответов 4xx/5xx. `qa-interactions.mjs` проходит сценарии: модалка консультации, вкладки «Технологий», модалка системы → калькулятор, створки, раздвижной портал, фирменный цвет, ТЗ в WhatsApp, маска телефона, валидация, политики с реквизитами, лайтбокс, отзывы, мобильная панель связи. Скриншоты — в `../qa_screenshots/`.

## Доступность и производительность

- `prefers-reduced-motion`: Lenis, параллакс, блики, BlurText и счётчики отключаются, контент показывается сразу.
- Тач-устройства: магнитные кнопки, блик за курсором и подсветка сетки отключены (`hover: hover and pointer: fine`).
- Модалки: фокус-ловушка, Esc и клик по фону, возврат фокуса, блокировка скролла Lenis. Вкладки «Технологий» переключаются стрелками.
- Анимации только по `transform`/`opacity`; у картинок заданы размеры; шрифты и панорама hero предзагружаются. CLS = 0.

Решения и их причины — в [DECISIONS.md](DECISIONS.md), аудит старого сайта — в [AUDIT.md](AUDIT.md).
