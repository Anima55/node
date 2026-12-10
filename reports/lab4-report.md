Ось готовий звіт для **Лабораторної роботи 4**, написаний у тому ж стилі, що й твої попередні звіти. Я врахував всі вимоги (від Vite до темної теми, інтерсепторів та ErrorBoundary) і виправив проблему з типами, яка в тебе була.

Скопіюй цей текст у файл `reports/lab4-report.md`.

***

```markdown
Звіт з лабораторної роботи 4
Тема роботи: Реалізація React-проєкту

Здобувач освіти: Анікєєнко Микола Олександрович Група: ІПЗ-42 GitHub репозиторій: [[посилання](https://github.com/Anima55/node)]
Реалізований функціонал

У ході виконання лабораторної роботи №4 створено клієнтську частину застосунку (Frontend) для соціальної мережі, яка інтегрується з раніше розробленим backend API. Виконано всі рівні завдань:

**Рівень 1. Базова конфігурація проєкту:**
- Створено React-проєкт з використанням збирача **Vite** та шаблону **React + TypeScript**.
- Налаштовано **Tailwind CSS v4** через офіційний Vite-плагін (`@tailwindcss/vite`). Відмовилися від застарілого `tailwind.config.js` на користь конфігурації безпосередньо в CSS.
- Впроваджено **ESLint** (flat config) та **Prettier** для автоматичного форматування та перевірки якості коду. Видалено стандартний `oxlint` з шаблону Vite.
- Налаштовано маршрутизацію за допомогою **React Router v8** (пакет `react-router`).
- Інтегровано **Axios** для роботи з HTTP-запитами до API.
- Створено масштабовану структуру папок (`components`, `pages`, `services`, `types`, `utils`, `hooks`, `constants`).
- Реалізовано адаптивний макет (responsive layout) з використанням утилітарних класів Tailwind (Mobile-first підхід).

**Рівень 2. Базові компоненти та навігація:**
- Створено набір повторно використовуваних UI-компонентів: `Button`, `Input`, `Card`, `Badge`, `Loading`. Вони підтримують різні варіанти (variant), розміри та стани (loading, disabled).
- Розроблено компонент `Header` із sticky-позиціонуванням, навігаційним меню (через `NavLink` для активних станів) та кнопкою перемикання теми.
- Реалізовано компонент `Footer` з контактною інформацією та посиланнями.
- Створено компонент `Layout` (з використанням `<Outlet />`), який забезпечує єдину структуру для всіх сторінок (Header + Main + Footer).
- Налаштовано маршрутизацію для сторінок: `Home`, `About`, `Login`, `Register` та `NotFound` (404).
- Впроваджено систему кольорів та типографіки через директиву `@theme` у Tailwind v4 (створено кастомну палітру `primary`, `accent` та шрифти).

**Рівень 3. Розширена архітектура:**
- Налаштовано змінні середовища (`.env`, `.env.local`, `.env.example`). Створено типи для `import.meta.env` у файлі `vite-env.d.ts`.
- Створено власні типи TypeScript для всіх відповідей API (`User`, `Post`, `AuthResponse`, `PaginatedResponse` тощо) на основі контрактів з лабораторних 1-3.
- Реалізовано interceptors у Axios: 
  - *Request interceptor* автоматично додає Bearer-токен з `localStorage` до кожного запиту.
  - *Response interceptor* централізовано обробляє помилки (401 Unauthorized) та автоматично очищає токени і перенаправляє на сторінку входу.
- Впроваджено `ErrorBoundary` (класовий компонент) для перехоплення помилок рендерингу React та відображення резервного UI замість «білого екрану».
- Налаштовано абсолютні імпорти (псевдонім `@/`) через `paths` у `tsconfig.app.json` та `resolve.tsconfigPaths` у Vite.
- Створено допоміжні функції форматування дат (`formatDate`, `formatRelativeTime`), обрізання тексту (`truncate`) та генерації ініціалів (`getInitials`).
- Додано темну тему: налаштовано `@custom-variant dark` у CSS, створено кастомний хук `useTheme` (зберігає вибір у `localStorage` та поважає системні налаштування ОС).

Ключові фрагменти коду
1. Налаштування Axios з Interceptors (`src/services/api.ts`)

```typescript
import axios, { AxiosError } from 'axios';
import type { ApiErrorBody } from '@/types/api.types';
import { storage } from '@/utils/storage';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 15_000,
});

// Request interceptor: автоматично додає токен доступу
api.interceptors.request.use((config) => {
  const token = storage.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: централізована обробка помилок
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => {
    const status = error.response?.status;
    if (status === 401) {
      storage.clear();
      if (!window.location.pathname.startsWith('/login')) {
        window.location.href = '/login';
      }
    }
    const message = error.response?.data?.message ?? error.message;
    return Promise.reject(Object.assign(error, { friendlyMessage: message }));
  }
);

export default api;
```

2. Налаштування Tailwind v4 та темної теми (`src/index.css`)

```css
@import "tailwindcss";

/* Перемикання темної теми класом .dark на елементі <html> */
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --color-primary-500: #6366f1;
  --color-primary-600: #4f46e5;
  --color-primary-700: #4338ca;
  --color-accent-500: #ec4899;
  --font-sans: "Inter", system-ui, sans-serif;
}

/* Глобальні стилі з підтримкою темної теми */
body {
  @apply bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100;
}
```

3. Кастомний хук для роботи з темою (`src/hooks/useTheme.ts`)

```typescript
import { useEffect, useState } from 'react';

export type Theme = 'light' | 'dark';

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  return { theme, toggleTheme };
}
```

4. Error Boundary для відлову помилок рендерингу (`src/components/common/ErrorBoundary.tsx`)

```typescript
import { Component, type ErrorInfo, type ReactNode } from 'react';
import Button from './Button';

interface Props { children: ReactNode; }
interface State { hasError: boolean; error?: Error; }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('❌ React render error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center p-8 text-center">
          <h2 className="text-2xl font-bold mb-2">Щось пішло не так</h2>
          <p className="text-gray-500 mb-4">Сталася непередбачена помилка інтерфейсу.</p>
          <Button onClick={() => window.location.reload()}>Оновити сторінку</Button>
        </div>
      );
    }
    return this.props.children;
  }
}
```

5. Типізація змінних середовища (`src/vite-env.d.ts`)

```typescript
/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_APP_NAME: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
```

Скріншоти
![alt text](sslb4/1.png)
![alt text](sslb4/2.png)
![alt text](sslb4/3.png)
![alt text](sslb4/4.png)
![alt text](sslb4/5.png)
![alt text](sslb4/5-light.png)
Висновки
Створення сучасного клієнтського застосунку. Налаштовано швидкий та продуктивний стек на базі Vite, React 19 та TypeScript. Використання TypeScript дозволило створити чіткі контракти для API (інтерфейси User, Post, Pagination), що мінімізує помилки під час розробки та покращує автодоповнення в IDE.

Архітектура та перевикористання. Проєкт розділено на логічні шари: UI-компоненти (common), сторінки (pages), сервіси (services) та хуки (hooks). Створено базові компоненти (Button, Input, Card, Badge), які легко кастомізуються через пропси. Це дозволяє дотримуватися принципу DRY та забезпечує єдиний стиль інтерфейсу.

Мережева взаємодія. Налаштовано Axios з інтерсепторами. Request-інтерсептор автоматично підставляє JWT-токен, інтегруючись з системою аутентифікації з лабораторної 2. Response-інтерсептор забезпечує централізовану обробку помилок та автоматичний логаут при протуханні токена (401), що значно покращує UX.

Стилізація та UX. Використано Tailwind CSS v4 з новим синтаксисом `@theme` та `@custom-variant`. Це дозволило впровадити власну дизайн-систему (палітра primary, accent) та реалізувати повноцінну темну тему. Завдяки хуку `useTheme` вибір користувача зберігається між сесіями.

Надійність інтерфейсу. Впроваджено Error Boundary, який запобігає "падінню" всього застосунку (білий екран) у разі виникнення помилок рендерингу в компонентах. Налаштовано зручну систему абсолютних імпортів (`@/`), що позбавляє від відносних шляхів на кшталт `../../`.

Якість коду. Налаштовано ESLint (flat config) та Prettier, що забезпечують єдиний стиль написання коду та виявляють потенційні проблеми на етапі розробки.

Самооцінка: 5

Обґрунтування: У ході виконання лабораторної роботи реалізовано всі 21 пункт завдань (рівні 1, 2 та 3). Створено масштабовану архітектуру клієнтської частини з використанням сучасних інструментів (Vite, React 19, TypeScript, Tailwind 4, React Router 8). Налаштовано перехоплювачі Axios для тісної інтеграції з попередньо розробленим backend API, впроваджено темну тему, Error Boundary та систему повторно використовуваних UI-компонентів. Проєкт повністю готовий до подальшого нарощування функціоналу (додавання стрічки постів, профілів, чату). Код відповідає принципам чистого коду та SOLID.


#