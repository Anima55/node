Звіт з лабораторної роботи 1
Тема роботи: Розроблення backend архітектури та основного функціоналу

Здобувач освіти: [ПІБ] Група: [Номер групи] GitHub репозиторій: [посилання]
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

![alt text](Postman_Z1gPddACwz.png)
![alt text](Postman_NwuCo5WrQq.png)
![alt text](Postman_ZWsKUnK9iK.png)
![alt text](Postman_ZyT1MPeGVb.png)
Висновки

Самооцінка: 4

Обгрунтування: У ході виконання лабораторної роботи розроблено повноцінний backend соціальної мережі з використанням сучасного стеку технологій: Node.js + Express.js + PostgreSQL + Prisma ORM.