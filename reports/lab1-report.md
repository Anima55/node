Звіт з лабораторної роботи 1
Тема роботи: Розроблення backend архітектури та основного функціоналу

Здобувач освіти: Анікєєнко Микола Олександрович Група: ІПЗ-42 GitHub репозиторій: [[посилання](https://github.com/Anima55/node)]
Виконання роботи
Налаштування проєкту

    Створено Git репозиторій
    Ініціалізовано Node.js проєкт
    Встановлено необхідні залежності
    Налаштовано структуру файлів

База даних

    Налаштовано PostgreSQL
    Створено Prisma схему
    Виконано міграції

Backend архітектура

    Створено Express.js сервер
    Реалізовано MVC архітектуру
    Впроваджено middleware

API endpoints

Усі endpoints доступні під префіксом `/api`. Формат відповіді — JSON.

Службові

| Метод | URL | Опис |
|---|---|---|
| GET | `/` | Вітальна сторінка зі списком endpoint-ів |
| GET | `/health` | Health-check (статус сервера) |

Users — `/api/users`

| Метод | URL | Опис | Тіло запиту |
|---|---|---|---|
| GET | `/api/users` | Список користувачів (пагінація, `?search=`) | — |
| GET | `/api/users/:id` | Користувач за ID (+ лічильники постів, підписок) | — |
| POST | `/api/users` | Створити користувача | `{email, username, password, fullName?, bio?, avatarUrl?, role?}` |
| PUT | `/api/users/:id` | Оновити користувача | `{email?, username?, fullName?, bio?, avatarUrl?, role?}` |
| DELETE | `/api/users/:id` | Видалити користувача | — |

Posts — `/api/posts`

| Метод | URL | Опис | Тіло запиту |
|---|---|---|---|
| GET | `/api/posts` | Список постів (пагінація, `?authorId=`) | — |
| GET | `/api/posts/:id` | Пост за ID (+ коментарі, лайки) | — |
| POST | `/api/posts` | Створити пост | `{content, imageUrl?, authorId}` |
| PUT | `/api/posts/:id` | Оновити пост | `{content?, imageUrl?}` |
| DELETE | `/api/posts/:id` | Видалити пост | — |

Comments — `/api/comments`

| Метод | URL | Опис | Тіло запиту |
|---|---|---|---|
| GET | `/api/comments` | Список коментарів (`?postId=`) | — |
| GET | `/api/comments/:id` | Коментар за ID | — |
| POST | `/api/comments` | Створити коментар | `{content, authorId, postId}` |
| PUT | `/api/comments/:id` | Оновити коментар | `{content}` |
| DELETE | `/api/comments/:id` | Видалити коментар | — |

3.5. Likes — `/api/likes`

| Метод | URL | Опис | Тіло запиту |
|---|---|---|---|
| GET | `/api/likes` | Список лайків (`?postId=`, `?userId=`) | — |
| POST | `/api/likes` | Поставити лайк | `{userId, postId}` |
| DELETE | `/api/likes/:id` | Зняти лайк | — |

Повторний лайк тим самим юзером на той самий пост → **409 Conflict** (Prisma P2002, unique constraint).

Follows — `/api/follows`

| Метод | URL | Опис | Тіло запиту |
|---|---|---|---|
| GET | `/api/follows` | Список підписок (`?followerId=`, `?followingId=`) | — |
| POST | `/api/follows` | Підписатися | `{followerId, followingId}` |
| DELETE | `/api/follows/:id` | Відписатися | — |

Підписка на самого себе → **400 Bad Request**.

Структура проєкту

social-network/
├── .env.example
├── .gitignore
├── package.json
├── README.md
├── prisma/
│   └── schema.prisma
├── src/
│   ├── app.js
│   ├── server.js
│   ├── config/
│   │   └── prisma.js
│   ├── controllers/
│   │   ├── userController.js
│   │   ├── postController.js
│   │   ├── commentController.js
│   │   ├── likeController.js
│   │   └── followController.js
│   ├── routes/
│   │   ├── index.js
│   │   ├── userRoutes.js
│   │   ├── postRoutes.js
│   │   ├── commentRoutes.js
│   │   ├── likeRoutes.js
│   │   └── followRoutes.js
│   ├── middlewares/
│   │   ├── errorHandler.js
│   │   └── validate.js
│   └── utils/
│       ├── ApiError.js
│       └── asyncHandler.js
└── reports/
    └── lab1-report.md
    └── sslb1/

Скріншоти тестування

![alt text](sslb1/Postman_Z1gPddACwz.png)
![alt text](sslb1/Postman_NwuCo5WrQq.png)
![alt text](sslb1/Postman_ZWsKUnK9iK.png)
![alt text](sslb1/Postman_ZyT1MPeGVb.png)

Висновки
Проєктування БД. Створено 5 пов'язаних сутностей (User, Post, Comment, Like, Follow) з різними типами зв'язків — 1:N та M:N через проміжні таблиці. Використано enum Role для системи ролей (USER/MODERATOR/ADMIN) та onDelete: Cascade для цілісності даних.

CRUD для всіх сутностей. Реалізовано 22 endpoint-и, що покривають Create / Read (з пагінацією) / Update / Delete для кожної моделі. Для Read передбачено фільтри (?postId=, ?authorId=, ?userId=, ?search=).

Валідація. Усі POST/PUT-запити проходять через express-validator: перевірка email, довжини рядків, типів (isInt), форматів (regex для username), допустимих значень (isIn для ролей). При помилці — 422 з детальним переліком полів.

Обробка помилок. Централізований errorHandler мапить коди Prisma (P2002 → 409, P2025 → 404, P2003 → 400) на відповідні HTTP-статуси. Кастомний клас ApiError для бізнес-помилок (напр., Cannot follow yourself → 400). У production-режимі стек-трейс приховується.

Архітектура. Чіткий поділ на шари (routes → controllers → prisma): роути відповідають лише за маршрутизацію та валідацію, контролери — за бізнес-логіку, Prisma — за доступ до даних. Код відповідає принципам чистого коду, DRY (спільні утиліти asyncHandler, ApiError, validate).

Конфігурація. Усі секрети винесено в .env, є .env.example для quick-start. .gitignore виключає node_modules та .env з репозиторію.

Документація. Створено README.md з інструкцією запуску, детальний звіт lab1-report.md з описом усіх endpoint-ів і прикладами запитів, а також колекцію Postman для швидкого тестування.

Потенціал для подальших лаб. Архітектура готова до розширення: систему ролей закладено в схемі, поля avatarUrl/imageUrl — під майбутнє завантаження файлів; Socket.io можна підключити для real-time повідомлень; JWT-авторизацію — поверх існуючих контролерів.

Самооцінка: 4

Обгрунтування: У ході виконання лабораторної роботи розроблено повноцінний backend соціальної мережі з використанням сучасного стеку технологій: Node.js + Express.js + PostgreSQL + Prisma ORM.