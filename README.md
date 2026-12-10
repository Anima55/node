# Social Network Backend

Backend для соціальної мережі на Node.js + Express + Prisma + PostgreSQL.

## Сутності
- **User** — користувач (роль: USER/MODERATOR/ADMIN)
- **Post** — публікація
- **Comment** — коментар
- **Like** — лайк (M:N User↔Post)
- **Follow** — підписка (M:N User↔User)

## Deployment (Render)

Live API: https://social-network-api.onrender.com
Swagger: https://social-network-api.onrender.com/api-docs

### Обмеження free-tier
- Сервіс «засинає» через 15 хв бездіяльності (перший запит до 60 с)
- Файли в `/tmp/uploads` не зберігаються між рестартами
- PostgreSQL від Neon (без ліміту 30 днів, але free-план з autosuspend)

## Запуск
```bash
npm install
cp .env.example .env   # налаштувати DATABASE_URL
npx prisma generate
npx prisma migrate dev --name init
npm run dev