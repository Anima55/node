# 🌐 Social Network — Fullstack Real-time Application

Повнофункціональний вебзастосунок соціальної мережі, розроблений у межах курсу «Вебтехнології». Проєкт включає надійний backend із підтримкою реального часу та сучасний, адаптивний frontend із підтримкою PWA.

## 🚀 Живі демо-версії (Live Demo)
- **Frontend (Vercel):** [https://social-network-client.vercel.app](https://social-network-client.vercel.app) *(заміни на своє посилання)*
- **Backend API (Render):** [https://social-network-api.onrender.com](https://social-network-api.onrender.com) *(заміни на своє посилання)*
- **Swagger API Docs:** [https://social-network-api.onrender.com/api-docs](https://social-network-api.onrender.com/api-docs)

---

## ✨ Основні можливості

### 🖥️ Backend (Node.js + Express + PostgreSQL)
- **Аутентифікація:** JWT (Access + Refresh токени), безпечне хешування паролів через **Argon2id**, ротація refresh-токенів.
- **Авторизація (RBAC):** Розмежування прав доступу (USER, MODERATOR, ADMIN).
- **CRUD:** Повний набір операцій для користувачів, постів, коментарів, лайків та підписок.
- **Real-time (Socket.io):** Сповіщення, онлайн-статуси, оновлення стрічки в реальному часі. Механізм replay пропущених подій після reconnect.
- **Файловий сервіс:** Завантаження зображень (Multer) з валідацією MIME-типу та розміру.
- **Безпека:** Helmet, CORS, Rate Limiting (обмеження запитів), валідація даних (`express-validator`).
- **Оптимізація:** Індексація БД (Prisma), lazy loading зв'язків.
- **Документація:** Swagger UI на `/api-docs`.

### 🎨 Frontend (React + TypeScript + Tailwind CSS)
- **Сучасний UI/UX:** Темна/світла тема, адаптивний дизайн (Mobile-first), плавні анімації.
- **Аутентифікація:** Захищені маршрути (Protected Routes), автоматичне оновлення токенів через Axios Interceptors.
- **Керування станом:** 
  - **Zustand:** для клієнтського стану (сесія, сповіщення, тема).
  - **TanStack Query:** для кешування, синхронізації та роботи з серверними даними.
- **Форми та валідація:** React Hook Form + Zod.
- **Real-time:** Дзвіночок сповіщень через Socket.io-client.
- **Розширений UI:** Drag-and-Drop (dnd-kit), графіки (Recharts), модальні вікна (Headless UI).
- **PWA:** Підтримка встановлення на пристрій та офлайн-режим (vite-plugin-pwa).
- **Оптимізація:** Code splitting (React.lazy + Suspense).

---

## 🛠️ Технологічний стек

**Backend:** Node.js, Express.js, PostgreSQL, Prisma ORM, Socket.io, Argon2id, JWT, Multer, Swagger.
**Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4, React Router 8, Zustand, TanStack Query, Axios, React Hook Form, Zod, Headless UI, dnd-kit, Recharts.

---

## 📂 Структура проєкту
```text
├── backend/               # Серверна частина
│   ├── prisma/            # Схема БД та міграції
│   ├── src/
│   │   ├── controllers/   # Бізнес-логіка
│   │   ├── middlewares/   # Auth, Validate, Errors
│   │   ├── routes/        # API маршрути
│   │   ├── socket/        # Socket.io налаштування
│   │   ├── services/      # Сповіщення, хелпери
│   │   └── utils/         # JWT, Password
│   └── .env.example
│
├── front/              # Клієнтська частина
│   ├──social-network-client/
│   │   ├── public/            # Статика та PWA іконки
│   │   ├── src/
│   │   ├── components/    # UI-компоненти (common, layout)
│   │   ├── pages/         # Сторінки (Dashboard, Users тощо)
│   │   ├── services/      # API (Axios) та Socket
│   │   ├── stores/        # Zustand сховища
│   │   ├── hooks/         # Кастомні хуки (useSocketEvent)
│   │   └── schemas/       # Zod схеми валідації
│   └── .env.example
└── README.md

🚀 Локальний запуск
Передумови

    Node.js (v20 або v24 LTS)

    PostgreSQL (встановлений локально або через Docker)

1. Налаштування Backend
```bash
cd backend

# Встановлення залежностей
npm install

# Створення .env файлу
cp .env.example .env
```

Заповни .env:
```env
DATABASE_URL="postgresql://postgres:admin@localhost:5432/social_network?schema=public"
PORT=3000
NODE_ENV=development
JWT_SECRET=your_super_secret_key_1
JWT_EXPIRES_IN=15m
REFRESH_TOKEN_SECRET=your_super_secret_key_2
REFRESH_TOKEN_EXPIRES_IN=7d
UPLOAD_DIR=uploads
MAX_FILE_SIZE=5242880
FRONTEND_URL=http://localhost:5173
RATE_LIMIT=100
```

Запуск міграцій та сервера:
```bash
npx prisma generate
npx prisma migrate dev
npm run dev
```
Сервер запуститься на http://localhost:3000.

2. Налаштування Frontend

```bash
cd front\social-network-client

# Встановлення залежностей
npm install

# Створення .env файлу
cp .env.example .env
```env
VITE_API_URL=http://localhost:3000/api
VITE_SOCKET_URL=http://localhost:3000
```

Запуск клієнта:
```bash
npm run dev
```

Додаток відкриється на http://localhost:5173.

🌍 Розгортання (Deployment)
Backend (Render / Neon)

    Створіть базу даних на Neon.tech (отримайте DATABASE_URL).

    Створіть Web Service на Render.com, підключіть репозиторій (папку backend).

    Build Command: npm ci && npx prisma generate && npx prisma migrate deploy

    Start Command: node src/server.js

    Додайте змінні середовища (включаючи DATABASE_URL та FRONTEND_URL з Vercel).

Frontend (Vercel)

1. У корені папки front\social-network-client створіть файл vercel.json:
    ```json
    { "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
    ```
2. импортуйте репозиторій (папку front\social-network-client) у Vercel.

3. Додайте Environment Variables: VITE_API_URL та VITE_SOCKET_URL (адреси вашого бекенду).

4. Натисніть Deploy. Не забудьте оновити FRONTEND_URL на бекенді після отримання фінального посилання Vercel.

🧪 Тестування
```bash
# Backend тести (Jest/Node Test)
cd "Social Network"
npm test

# Frontend тести (Vitest)
cd front\social-network-client
npm test
```

Автор
Анікєєнко Микола Олександрович

    Група: ІПЗ-42

    GitHub: @Anima55

    Дисципліна: Вебтехнології (Лабораторні роботи 1–6)