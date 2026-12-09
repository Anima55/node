Звіт з лабораторної роботи 2
Тема роботи: Аутентифікація, авторизація та розширений функціонал

Здобувач освіти: Анікєєнко Микола Олександрович Група: ІПЗ-42 GitHub репозиторій: [[посилання](https://github.com/Anima55/node)]
Реалізований функціонал

У ході виконання лабораторної роботи №2 реалізовано такі функції поверх проєкту лабораторної роботи №1 (соціальна мережа — `User`, `Post`, `Comment`, `Like`, `Follow`):


**Реєстрація користувачів** (`POST /api/auth/register`) з валідацією email, username, довжини пароля через `express-validator`.
**Безпечне зберігання паролів** — хешування через **Argon2id** (пакет `argon2`, тип `argon2id`, рекомендація OWASP). Пароль ніколи не повертається у відповідях API.
**JWT-аутентифікація** — генерація access-токена (15 хв) та refresh-токена (7 днів) через `jsonwebtoken`. Access містить `{ userId, role }`, refresh — `{ userId, jti }` для унікальності.
**Middleware `authenticate`** — перевіряє `Authorization: Bearer <token>`, валідує підпис JWT, кладе `req.user = { userId, role }` для подальших контролерів.
**Система ролей** — enum `Role` у Prisma зі значеннями `USER`, `MODERATOR`, `ADMIN`. Поле `role` у моделі `User`.
**Middleware `authorize(...roles)`** — перевіряє, що `req.user.role` належить до дозволених. Використовується для захисту `DELETE /api/users/:id` (тільки ADMIN).
**Пагінація** — усі GET-списки підтримують `?page=&limit=`, `limit` обмежений 100. У відповіді — об'єкт `pagination` з `page, limit, total, pages, hasMore`.
**Swagger-документація** — OpenAPI 3.0 на `/api-docs` (`swagger-jsdoc` + `swagger-ui-express`), описано всі endpoints, security-scheme `bearerAuth`, схеми запитів і відповідей.

**Файловий сервіс** (`POST /api/files/upload`) на базі `multer` з disk-сторіджем. Файли зберігаються в `uploads/`, метадані — у таблиці `files`.
**Валідація файлів** — подвійна перевірка MIME-типу та розширення (дозволено: jpeg/png/gif/pdf), ліміт розміру 5 МБ, унікальне ім'я на сервері (захист від path traversal).
**Пошук** — case-insensitive `contains` через Prisma:
  `GET /api/posts?search=...` — по `content`
  `GET /api/users?search=...` — по `username`, `fullName`, `email`
  `GET /api/comments?search=...` — по `content`
 **Фільтрація та сортування**:
  `GET /api/posts?authorId=&sortBy=&order=`
  `GET /api/users?role=&sortBy=&order=`
  `GET /api/comments?postId=&authorId=`
  `GET /api/likes?postId=&userId=`
  `GET /api/follows?followerId=&followingId=`
Сортування — тільки з whitelist-полів (захист від ін'єкцій).
**Оновлення та видалення файлів** — `GET /api/files/:id`, `GET /api/files` (мої файли), `DELETE /api/files/:id` з перевіркою власника або ролі ADMIN.
**Зміна паролю** — `POST /api/auth/change-password` (вимагає Bearer-токен, перевіряє поточний пароль, після зміни відкликає всі refresh-токени користувача).
**Refresh-токени з ротацією** — при кожному `POST /api/auth/refresh` старий токен відкликається (`revokedAt = now()`), видається нова пара. Якщо відкликаний токен пред'явлено повторно — **усі** активні токени користувача скасовуються (захист від крадіжки). Хеші токенів (SHA-256) зберігаються в БД у таблиці `refresh_tokens`.
**Тести** — `node:test` + `supertest`. Покриті сценарії: реєстрація, повторна реєстрація, короткий пароль, логін, хибний пароль, `/me` без/з токеном, ротація refresh, повторне використання відкликаного токена, logout, завантаження валідного файлу, відхилення `.exe`, відхилення завеликого файлу, GET/DELETE файлу.

**Rate limiting** — `express-rate-limit` (100 запитів / 15 хв / IP) на `/api`.
**Helmet** — безпечні HTTP-заголовки.
**CORS** — whitelist origin (`FRONTEND_URL` з `.env`).
**Ownership check** — не лише ролі, а й перевірка власника ресурсу: користувач може редагувати/видаляти лише **свої** пости, коментарі, лайки, підписки; адмін — будь-які.

Ключові фрагменти коду
Хешування пароля (Argon2id) — `src/utils/password.js`

```javascript
const argon2 = require('argon2');

exports.hashPassword = (password) =>
  argon2.hash(password, { type: argon2.argon2id });

exports.comparePassword = (password, hash) =>
  argon2.verify(hash, password);
```

Генерація та перевірка JWT
```javascript
const { randomUUID } = require('node:crypto');
const jwt = require('jsonwebtoken');

exports.generateAccessToken = (userId, role) =>
  jwt.sign({ userId, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
  });

exports.generateRefreshToken = (userId) =>
  jwt.sign(
    { userId, jti: randomUUID() },
    process.env.REFRESH_TOKEN_SECRET,
    { expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d' }
  );

exports.verifyAccessToken  = (t) => jwt.verify(t, process.env.JWT_SECRET);
exports.verifyRefreshToken = (t) => jwt.verify(t, process.env.REFRESH_TOKEN_SECRET);
```

Middleware аутентифікації
```javascript
const { verifyAccessToken } = require('../utils/jwt');
const ApiError = require('../utils/ApiError');

exports.authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(new ApiError(401, 'Токен аутентифікації відсутній'));
  }
  try {
    req.user = verifyAccessToken(authHeader.slice(7));
    next();
  } catch {
    next(new ApiError(401, 'Недійсний або прострочений токен'));
  }
};
```

Middleware авторизації (RBAC)
```javascript
const ApiError = require('../utils/ApiError');

exports.authorize = (...allowedRoles) => (req, res, next) => {
  if (!req.user) return next(new ApiError(401, 'Необхідна аутентифікація'));
  if (!allowedRoles.includes(req.user.role)) {
    return next(new ApiError(403, 'Недостатньо прав'));
  }
  next();
};
```

Ротація refresh-токенів з відкликанням
```javascript
exports.refresh = asyncHandler(async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) throw new ApiError(400, 'Refresh токен відсутній');

  try { verifyRefreshToken(refreshToken); }
  catch { throw new ApiError(401, 'Недійсний refresh токен'); }

  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: sha256(refreshToken) },
    include: { user: true },
  });

  // Токен не знайдено або вже відкликано → відкликаємо всі токени юзера
  if (!stored || stored.revokedAt) {
    if (stored) {
      await prisma.refreshToken.updateMany({
        where: { userId: stored.userId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    throw new ApiError(401, 'Недійсний refresh токен');
  }

  // Ротація: старий позначаємо відкликаним, генеруємо нову пару
  await prisma.refreshToken.update({
    where: { id: stored.id },
    data: { revokedAt: new Date() },
  });

  res.json({ tokens: await issueTokens(stored.user) });
});
```

Валідація файлів (MIME + розширення)
```javascript
const allowedTypes = new Map([
  ['image/jpeg', ['.jpg', '.jpeg']],
  ['image/png',  ['.png']],
  ['image/gif',  ['.gif']],
  ['application/pdf', ['.pdf']],
]);

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase();
  if (allowedTypes.get(file.mimetype)?.includes(ext)) {
    cb(null, true);
  } else {
    const error = new Error('Непідтримуваний тип файлу');
    error.status = 400;
    cb(error);
  }
};
```

Ownership check у контролері
```javascript
exports.update = asyncHandler(async (req, res) => {
  const id = Number(req.params.id);
  const existing = await prisma.post.findUnique({ where: { id } });
  if (!existing) throw new ApiError(404, 'Post not found');

  // Власник або ADMIN — інакше 403
  if (existing.authorId !== req.user.userId && req.user.role !== 'ADMIN') {
    throw new ApiError(403, 'Ви не можете редагувати чужий пост');
  }

  const { content, imageUrl } = req.body;
  const post = await prisma.post.update({ where: { id }, data: { content, imageUrl } });
  res.json({ success: true, data: post });
});
```

Пагінація з обмеженням limit та whitelist сортування
```javascript
const SORTABLE = ['createdAt', 'updatedAt'];

const pageNumber = Math.max(Number(page) || 1, 1);
const take = Math.min(Math.max(Number(limit) || 10, 1), 100);
const skip = (pageNumber - 1) * take;

const orderField = SORTABLE.includes(sortBy) ? sortBy : 'createdAt';
const orderDir = order === 'asc' ? 'asc' : 'desc';

const [posts, total] = await Promise.all([
  prisma.post.findMany({ where, skip, take, orderBy: { [orderField]: orderDir }, include: {...} }),
  prisma.post.count({ where }),
]);

res.json({
  success: true,
  data: posts,
  pagination: { page: pageNumber, limit: take, total, pages: Math.ceil(total / take), hasMore: skip + posts.length < total },
});
```

Безпека в app.js
```javascript
app.use(helmet());
app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use('/api', rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: Number(process.env.RATE_LIMIT) || 100,
  message: { success: false, message: 'Забагато запитів, спробуйте пізніше' },
}));
```

Тести
```javascript
test('refresh: ротація та відкликання старого токена', async () => {
  const login = await request(app).post('/api/auth/login')
    .send({ email: user.email, password: user.password });
  const { refreshToken } = login.body.tokens;

  const first = await request(app).post('/api/auth/refresh').send({ refreshToken });
  assert.equal(first.status, 200);
  assert.notEqual(first.body.tokens.refreshToken, refreshToken);

  // Старий токен вже не працює
  const reuse = await request(app).post('/api/auth/refresh').send({ refreshToken });
  assert.equal(reuse.status, 401);

  // Повторне використання скасувало і новий токен
  const afterReuse = await request(app).post('/api/auth/refresh')
    .send({ refreshToken: first.body.tokens.refreshToken });
  assert.equal(afterReuse.status, 401);
});
```

Скріншоти
![alt text](sslb2/Postman_cnsKDp44O8.png)
![alt text](sslb2/Postman_D9Pmmdp596.png)
![alt text](sslb2/Postman_nol96H4hrm.png)
![alt text](sslb2/Postman_r7Tx6SFplE.png)
![alt text](sslb2/Postman_SUNmXCCzwu.png)
![alt text](sslb2/Postman_VQqeImgtMJ.png)
Висновки
Аутентифікація. Використано Argon2id (рекомендація OWASP, а не bcrypt), JWT-токени з розділенням на access (15 хв) і refresh (7 днів), ротація refresh-токенів через SHA-256-хеші у БД. Реалізовано захист від повторного використання відкрадених refresh-токенів — при спробі пред'явити відкликаний токен скасовуються усі активні токени користувача.

Авторизація. RBAC через enum Role (USER/MODERATOR/ADMIN) + middleware authorize(...roles), плюс ownership check на рівні контролерів (користувач редагує/видаляє лише свої ресурси, адмін — будь-які). authorId/userId/followerId беруться виключно з токена, а не з body — усуває клас уразливостей IDOR / mass assignment.

Файловий сервіс. Multer з disk-сторіджем, подвійна перевірка типу (MIME + розширення), ліміт 5 МБ, унікальні імена (захист від path traversal), узгодженість між файлом на диску й записом у БД (при помилці БД файл видаляється).

Пошук, фільтрація, пагінація. Усі GET-списки мають page/limit з обмеженням 100, пошук case-insensitive, фільтри за зовнішніми ключами та роллю, сортування лише з whitelist-полів.

Swagger. Повна OpenAPI 3.0 документація з security-scheme bearerAuth, схемами запитів/відповідей та кодами помилок.

Тести. 17 сценаріїв (node:test + supertest), які покривають усі критичні шляхи auth та files, включно з негативними кейсами (401, 409, 422).

Безпека. Helmet, CORS з whitelist, rate limiting 100/15 хв. Секрети — у .env, не в репозиторії.

Самооцінка: 4

Обгрунтування: У ході виконання лабораторної роботи №2 реалізовано систему аутентифікації та авторизації, а також розширено функціональність (файловий сервіс, пошук, фільтрація, тести, Swagger)