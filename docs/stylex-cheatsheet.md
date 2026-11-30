# StyleX: шпаргалка проекта

Краткий справочник по StyleX на примерах этого репозитория. Полный авторский гайд —
[.agents/skills/llm-resources/stylex/style-authoring-guide.md](../.agents/skills/llm-resources/stylex/style-authoring-guide.md).

В проекте StyleX 0.19.2 (`@stylexjs/stylex`, `@stylexjs/unplugin`, `@stylexjs/eslint-plugin`).

## Содержание

1. [Базовый каркас](#1-базовый-каркас)
2. [Условия: псевдоклассы и медиазапросы](#2-условия-псевдоклассы-и-медиазапросы)
3. [Токены](#3-токены)
4. [Тема](#4-тема)
5. [Адаптив](#5-адаптив)
6. [Анимация](#6-анимация)
7. [Аргументы в стилях](#7-аргументы-в-стилях)
8. [Переиспользование и ограничения](#8-переиспользование-и-ограничения)
9. [Подводные камни](#9-подводные-камни)

## 1. Базовый каркас

Стили компонента живут в его папке, в файле `stylex.ts`. Вид (`.tsx`) содержит только JSX.

```ts
// stylex.ts
import * as stylex from '@stylexjs/stylex';

export const styles = stylex.create({
  card: {
    display: 'flex',
    padding: 16,          // число — это px
    backgroundColor: 'white',
  },
});
```

```tsx
// ComponentName.tsx
<div {...stylex.props(styles.card)} />
<div {...stylex.props(styles.card, isActive && styles.cardActive)} />
```

- **Слияние.** В `stylex.props(a, b)` при конфликте побеждает последний аргумент. Конфликт разрешается в JS: класс более раннего стиля просто не попадает в `className`, поэтому порядок правил в CSS не важен. Каждый «свойство — значение» компилируется в отдельный атомарный класс.
- **`false`, `null`, `undefined`** в аргументах игнорируются, массивы раскрываются.
- **Длинные свойства.** Пишите `transitionProperty`, `transitionDuration`, а не `transition`. Сброс свойства — `null`.
- **Нельзя:** атрибуты `style` и `className` на элементе с `stylex.props()`, inline `style={{}}`, `.css`-файлы для компонентов.

### Порядок свойств

Линт (`@stylexjs/sort-keys`, порядок recess) требует определённую последовательность ключей. Полный список — в `node_modules/@stylexjs/eslint-plugin/lib/reference/recessOrderPriorities.js`. Группы по порядку:

```
position → display, flex*, grid*, gap → alignItems, justifyContent
→ width, minWidth, maxWidth, height, minHeight → padding, margin
→ overflow, textOverflow → font*, lineHeight → color, textAlign, whiteSpace
→ cursor → outline* → colorScheme → background*, borderColor, borderWidth, borderRadius
→ boxShadow → opacity → transform → transition* → animation*
```

Внутри условного значения ключи тоже упорядочены: `default` идёт первым, затем `:disabled`, потом `:hover`.

### Проверка

```sh
pnpm exec tsc -b   # настоящая проверка типов (pnpm tsc --noEmit здесь ничего не проверяет)
pnpm lint
pnpm build         # tsc -b + vite build
```

Линт не проверяет значения: `color: 'not-a-color'` пройдёт и скомпилируется, а браузер молча отбросит объявление. Если сомневаетесь — смотрите собранный CSS в `dist/assets/*.css`.

## 2. Условия: псевдоклассы и медиазапросы

Условие пишется внутри значения свойства. `default` обязателен, если есть условия.

```ts
// src/pages/ShowsPage/SearchBar/stylex.ts
borderColor: {
  default: colors.surfaceBorder,
  ':focus-within': colors.skyBlue,
},

// src/components/AppShell/stylex.ts
padding: {
  default: '10px 16px',
  [breakpoints.tablet]: '12px 32px',
},
```

| Условие | Пример в проекте |
|---|---|
| `:hover`, `:disabled` | кнопки и ссылки в `AppShell/stylex.ts` |
| `:focus`, `:focus-within`, `:user-invalid` | `LoginPage/stylex.ts`, `SearchBar/stylex.ts` |
| `::placeholder` | `SearchBar/stylex.ts` |
| `@media (min-width: …)` | `breakpoints.tablet` |
| `@media (pointer: coarse)` | размеры кнопок для сенсорных экранов |
| `@media (prefers-reduced-motion: …)` | `ShowList/stylex.ts`, `ShowCard/stylex.ts` |

Условия вкладываются друг в друга:

```ts
backgroundColor: {
  default: 'white',
  ':hover': { default: 'gray', '@media (hover: hover)': 'black' },
},
```

Медиазапрос ключом верхнего уровня (`'@media …': { padding: 16 }`) — устаревший синтаксис, проектный линт его запрещает.

## 3. Токены

Токены лежат в `src/tokens.stylex.ts`. По правилам гайда файл с суффиксом `.stylex.ts` содержит только именованные экспорты `defineConsts` и `defineVars`; `createTheme` в проекте вынесен в обычный `themes.ts`.

| | `defineConsts` | `defineVars` |
|---|---|---|
| Что это | значение вшивается в CSS при сборке | CSS-переменная на `:root` |
| Можно ли темизировать | нет | да, через `createTheme` |
| В проекте | `breakpoints`, `motion` | `colors`, `shadows` |

```ts
export const breakpoints = stylex.defineConsts({
  tablet: '@media (min-width: 768px)',
});

export const colors = stylex.defineVars({
  surface: '#ffffff',
  text: '#3b2e40',
});
```

Использование:

```ts
import { breakpoints, colors } from '../../tokens.stylex';

padding: { default: 8, [breakpoints.tablet]: 16 },   // вычисляемый ключ
backgroundColor: colors.surface,
```

Токен можно подставить и в шаблонную строку — компилятор вложит `var(--…)`:

```ts
backgroundImage: `linear-gradient(135deg, ${colors.thistle}, ${colors.skyBlue})`,
```

Это работает только когда токен — целое значение или аргумент функции CSS. «Разобрать» токен нельзя: `rgba(${colors.accent}, 0.5)` скомпилируется в невалидный CSS, если `accent` — hex.

## 4. Тема

### Как устроена в проекте

Светлая тема — значения токенов по умолчанию. Тёмная — класс `createTheme`. Обе палитры хранятся один раз.

```
localStorage('theme') ──► src/store/theme.ts (preference: system | light | dark)
                              │
index.html: скрипт ──► <meta name="color-scheme">      (до загрузки приложения, чтобы не мигало)
                              │
AppShell/logic/usePresenter.ts:  theme = preference === 'system' ? схема ОС : preference
                              │
AppShell/stylex.ts:  themeStyles(theme) ──► stylex.props(styles.root, themeStyles(presenter.theme))
```

| Файл | Роль |
|---|---|
| `src/tokens.stylex.ts` | светлые значения `colors` и `shadows` |
| `src/themes.ts` | `darkTheme` — переопределения `colors` и `shadows` |
| `src/store/theme.ts` | выбор пользователя, читает `localStorage` при старте |
| `src/hooks/useSystemColorScheme.ts` | схема ОС через `matchMedia` + `useSyncExternalStore` |
| `src/components/AppShell/ThemeToggle/` | кнопка и задача `setThemePreference` |
| `index.html` | `<meta name="color-scheme">` и скрипт против мигания |

Класс темы вешается на корень приложения, поэтому тема действует на всё поддерево. `stylex.props(darkTheme, styles.card)` сделал бы тёмной одну карточку.

```ts
// src/themes.ts
const darkColors = stylex.createTheme(colors, {
  surface: '#221a29',
  text: '#efe8f3',
  // остальные ключи берутся из tokens.stylex.ts
});
```

Переопределять можно часть токенов — остальные останутся от `defineVars`.

### Нюансы

- **Текст на пастельных заливках.** Пастель не меняется в тёмной теме, поэтому текст на ней — это `colors.onAccent`, а не `colors.text`. То же с `colors.posterText`.
- **Нативный интерфейс браузера** (поля, полоса прокрутки) следует за `color-scheme`: `'light dark'` на корне, плюс классы `schemeDark` и `schemeLight` для ручного выбора. Подсказка в `<meta>` нужна для холста страницы до загрузки приложения.
- **Сброс кнопки в `src/index.css`** не трогает `font-size` и `font-weight`. Стили StyleX лежат в каскадных слоях, а правило вне слоёв побеждает всегда — `button { font: inherit }` перебивал бы размеры кнопок из `stylex.ts`.
- **Переключатель.** Показывает текущую схему (солнце или луна). Клик переключает на противоположную; если она совпадает с системной, выбор сбрасывается в «система» (`ThemeToggle/utils.ts`).

### Добавить цвет, зависящий от темы

1. Светлое значение — в `colors` в `src/tokens.stylex.ts`.
2. Тёмное — с тем же ключом в `darkColors` в `src/themes.ts`.
3. Использовать `colors.<имя>` в `stylex.ts`.

Брендовый цвет, одинаковый в обеих темах, добавляется только в `colors`.

### Альтернатива: медиаусловие в токене

StyleX разрешает условие прямо в `defineVars`, и тогда тема следует за системой без JS:

```ts
export const colors = stylex.defineVars({
  surface: {
    default: '#ffffff',
    '@media (prefers-color-scheme: dark)': '#221a29',
  },
});
```

В проекте так не сделано, потому что при ручном переключателе обе палитры пришлось бы написать дважды.

## 5. Адаптив

Один брейкпоинт — `breakpoints.tablet` (`min-width: 768px`). Стиль mobile-first: `default` описывает телефон.

```ts
// src/components/ShowList/stylex.ts
gridTemplateColumns: {
  default: 'repeat(auto-fill, minmax(150px, 1fr))',
  [breakpoints.tablet]: 'repeat(3, 1fr)',
},
gap: { default: 12, [breakpoints.tablet]: 24 },
```

### Порядок условий

Правило одно: **каждое следующее условие должно описывать более узкий диапазон, чем предыдущее.** Условия применяются в порядке записи, и каждое следующее главнее на пересечении.

```ts
// Правильно, mobile-first
padding: {
  default: '16px',
  '@media (min-width: 768px)': '24px',
  '@media (min-width: 1024px)': '32px',
},

// Правильно, desktop-first
padding: {
  default: '32px',
  '@media (max-width: 1023px)': '24px',
  '@media (max-width: 767px)': '16px',
},

// Неправильно: узкое правило пропадёт при компиляции
padding: {
  default: '32px',
  '@media (max-width: 767px)': '16px',
  '@media (max-width: 1023px)': '24px',
},
```

Линт подсвечивает неверный порядок ключей, но компиляция проходит без ошибки.

### Что ещё применяется в проекте

| Задача | Приём | Где |
|---|---|---|
| Перенос шапки на узком экране | `flexWrap: 'wrap'` + `marginInlineStart: 'auto'` | `AppShell/stylex.ts` |
| Длинный текст не раздувает строку | `minWidth: 0`, `overflow: 'hidden'`, `textOverflow: 'ellipsis'`, `whiteSpace: 'nowrap'` | `AppShell/stylex.ts` |
| Размер для касания | `'@media (pointer: coarse)': 44` | `ShowCard`, `Pagination`, `ThemeToggle` |
| Высота экрана без адресной строки | `minHeight: '100dvh'` | `AppShell/stylex.ts` |

Размер для касания задаётся по типу указателя, а не по ширине: так кнопка 44px получается и на телефоне, и на планшете, а в узком окне на десктопе остаётся прежней. Для элементов с текстом используется `minHeight`, а не `height`.

`@container` работает так же, как `@media`: родителю `containerType: 'inline-size'`, потомку `'@container (min-width: 480px)'`. В проекте пока не используется.

## 6. Анимация

### Переходы

Значения времени и easing — в токене `motion`.

```ts
// src/pages/ShowsPage/GenreChips/stylex.ts
transitionTimingFunction: motion.easeOut,
transitionDuration: motion.duration,
transitionProperty: 'background-color, border-color, color',
```

Переходы цвета и прозрачности при `prefers-reduced-motion` не отключаются: это не движение.

### Keyframes

`stylex.keyframes()` возвращает имя, которое подставляется в `animationName`. Кадры описывают только изменение, конечное состояние — обычные стили элемента.

```ts
// src/components/ShowList/stylex.ts
const fadeIn = stylex.keyframes({
  from: { opacity: 0, transform: 'translateY(8px)' },
  to: { opacity: 1, transform: 'translateY(0)' },
});

animationName: { default: 'none', '@media (prefers-reduced-motion: no-preference)': fadeIn },
animationDuration: '240ms',
animationTimingFunction: 'ease-out',
```

Анимация включается только при `no-preference`, а по умолчанию стоит `none`. Так элемент без анимации остаётся в конечном состоянии, и ничто не остаётся невидимым.

Второй пример — бесконечный спиннер в `src/pages/ShowsPage/stylex.ts`: там при reduced motion анимация не отключается, а замедляется до 4 секунд.

### Reduced motion

| Что анимируется | Как уважать настройку |
|---|---|
| Движение (transform, появление) | включать только через `no-preference` или ставить `0ms` при `reduce` |
| Бесконечная анимация | замедлить, как у спиннера |
| Цвет, фон, прозрачность | оставить как есть |

Для переходов между страницами есть `stylex.viewTransitionClass()` вместе с React `<ViewTransition>`. В проекте не используется и здесь не проверялось.

## 7. Аргументы в стилях

Аналога интерполяции пропсов из styled-components нет. Три инструмента, по возрастанию «динамичности».

### Набор вариантов: статичные классы и логика

Основной способ. Набор классов конечен, выбор делает JS.

```tsx
// ShowCard.tsx
{...stylex.props(styles.favorite, presenter.isFavorite && styles.favoriteActive)}

// вариант по индексу — массив в stylex.ts
{...stylex.props(styles.posterFallback, posterGradients[presenter.variant])}
```

### Произвольное значение: функция в `create`

Ширина, координаты, цвет из API — всё, что нельзя перечислить заранее.

```ts
export const styles = stylex.create({
  fill: (percent: number) => ({ width: `${percent}%` }),
});

// <div {...stylex.props(styles.track, styles.fill(presenter.percent))} />
```

Функция компилируется в обычный класс, читающий CSS-переменную, а значение передаётся инлайн. Внутри можно псевдоклассы, медиазапросы и токены. Функция объявляется на уровне модуля, рядом с обычными стилями.

### Стили через пропсы

Родитель настраивает переиспользуемый компонент.

```tsx
import type { StyleXStyles } from '@stylexjs/stylex';

type Props = { style?: StyleXStyles };

function Card({ style, children }: Props) {
  return <div {...stylex.props(styles.card, style)}>{children}</div>;
}
```

Локальные стили идут первыми, пропс побеждает.

### Чего нет

- Экспорта `stylex.dynamic` в 0.19.2 нет.
- `stylex.props([styles.a, { width }])` даёт ошибку типов — эта форма не для внешнего использования.

## 8. Переиспользование и ограничения

Аналога утилит Tailwind (строкочных классов, `@apply`) в StyleX нет. Его роль закрывают четыре вещи:

1. **Токены** — общие значения: `src/tokens.stylex.ts`.
2. **Композиция** — `stylex.props(styles.base, styles.compact)`, последний побеждает.
3. **Фрагмент внутри файла** — обычный объект можно развернуть: `compact: { ...base, padding: 8 }`.
4. **UI-компоненты** — `Button` или `Card` в `src/components/` с пропсом `style?: StyleXStyles`.

Что не получится:

- Развернуть чужой namespace (`{ ...styles.base }`) или импортированный объект внутри `stylex.create` — ошибка компиляции. Общие стилевые модули StyleX так не собираются.
- Собрать объект для `stylex.create` в рантайме — объект должен быть литералом, известным при сборке.

Для «стиль зависит от соседа или предка» есть `stylex.when.*` с маркером `stylex.defaultMarker()`:

```ts
transform: {
  default: 'translateX(0)',
  [stylex.when.ancestor(':hover')]: 'translateX(10px)',
},
```

В проекте не используется; компиляцию проверял.

## 9. Подводные камни

Всё ниже проверено на версии 0.19.2 этого проекта.

- **`light-dark()` в токенах не работает из коробки.** Плагин StyleX и минификатор Vite превращают его в полифилл, который срабатывает только если `color-scheme` объявлен на `<html>`. На корневом `div` React фон выходит прозрачным. Лечится современными целями CSS (`lightningcssOptions.targets` в `stylex.vite()` и `build.cssTarget`).
- **Неверный порядок перекрывающихся медиазапросов** молча теряет правило — см. [5. Адаптив](#5-адаптив).
- **Правило вне каскадных слоёв всегда побеждает StyleX.** Не добавляйте в `src/index.css` ничего, что StyleX задают компонентам.
- **Линт не проверяет значения.** Ошибку видно только в браузере или в собранном CSS.
- **`firstThatWorks` для `position`** не проходит линт, хотя такой пример есть в авторском гайде.
