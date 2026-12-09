# Social Network Backend

Backend для соціальної мережі на Node.js + Express + Prisma + PostgreSQL.

## Сутності
- **User** — користувач (роль: USER/MODERATOR/ADMIN)
- **Post** — публікація
- **Comment** — коментар
- **Like** — лайк (M:N User↔Post)
- **Follow** — підписка (M:N User↔User)

## Запуск
```bash
npm install
cp .env.example .env   # налаштувати DATABASE_URL
npx prisma generate
npx prisma migrate dev --name init
npm run dev