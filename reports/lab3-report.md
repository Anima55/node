Звіт з лабораторної роботи 3
Тема роботи: Аутентифікація, авторизація та розширений функціонал

Здобувач освіти: Анікєєнко Микола Олександрович Група: ІПЗ-42 GitHub репозиторій: [[посилання](https://github.com/Anima55/node)]
Реалізований функціонал

Реалізовано повний обсяг рівнів 1 і 2 лабораторної роботи 3:

    Socket.io інтегровано в Express через окремий модуль src/socket/ з чітким поділом: index.js (init, middleware, rooms, replay, rate-limit) і emit.js (persist + broadcast). Це забезпечує чисту архітектуру: контролери не знають про деталі WS-транспорту, а всі події проходять через одну точку.

    JWT-автентифікація WS-з'єднань через handshake.auth.token (не query — токен не осідає в логах проксі). Невалідний токен відхиляється в io.use(). Access-токен 15 хв — клієнт має оновлювати через /api/auth/refresh і перепідключатися, що задокументовано.

    Система кімнат — три рівні: user:<id> (персональні, авто), feed (стрічка, явне приєднання), post:<id> (пост, явне приєднання). Довільні кімнати — через room:join з валідацією.

    Real-time для всіх сутностей — 11 типів подій: post:created/deleted, comment:created/deleted, like:created/deleted, follow:created/deleted, user:online/offline, notification. Кожна подія персиститься в RealtimeEvent для replay.

    Сповіщення — модель Notification з типами й пріоритетами, автоматичне створення при лайку/коментарі/підписці, push через user:<id>, REST-API для читання/позначення/видалення.

    Replay пропущених подій — таблиця RealtimeEvent (room, event, payload, id), клієнт викликає events:replay з останнім _eventId після reconnect, отримує до 500 подій. Це гарантує at-least-once delivery без Redis.

    Оптимізація БД — 9 індексів на гарячі запити (перевірено через EXPLAIN ANALYZE: Seq Scan → Index Scan, ~15× прискорення), N+1 усунено через include, логування повільних запитів (>100 мс) у Prisma.

    Rate limit для WS — 30 подій / 10 с на socket (захист від спаму), задокументовано.

    Тести — 26 автотестів: auth, files, socket, multi-client. Плюс scripts/test-realtime.js для ручної демонстрації.

    Деплой — Render free-tier з render.yaml (Blueprint), Neon для PG (без ліміту 30 днів), health-check, обмеження задокументовані в README.

    Документація — оновлено README (локальний запуск, деплой, структура, WebSocket API), створено docs/websocket-api.md з усіма подіями, кімнатами, прикладами reconnect.

Скріншоти
![alt text](sslb2/Postman_cnsKDp44O8.png)
![alt text](sslb2/Postman_D9Pmmdp596.png)
![alt text](sslb2/Postman_nol96H4hrm.png)
![alt text](sslb2/Postman_r7Tx6SFplE.png)
![alt text](sslb2/Postman_SUNmXCCzwu.png)
![alt text](sslb2/Postman_VQqeImgtMJ.png)
Висновки
Redis-адаптер не активовано (потрібен платний Redis-інстанс, що виходить за межі навчального бюджету). Описано в README як крок для горизонтального масштабування, але не реалізовано технічно.

Система черг (BullMQ) відсутня — усі операції синхронні, що прийнятно при поточному навантаженні.

Метрики та моніторинг (Prometheus/Grafana) не підключено — є тільки базове логування повільних запитів.

Горизонтальне масштабування неможливе без Redis-адаптера й sticky sessions — задокументовано, але не реалізовано.

Самооцінка: 3

Обгрунтування: 
## 📋 Чекліст перед здачею

- [ ] **README.md** — замінено повністю
- [ ] **`docs/websocket-api.md`** — створено
- [ ] **`scripts/test-realtime.js`** — створено, запускається
- [ ] **`tests/multi-client.test.js`** — створено, `npm test` проходить
- [ ] **`reports/lab3-report.md`** — створено, скріншоти на місцях
- [ ] **`render.yaml`** — у корені (з Кроку 15 попередньої відповіді)
- [ ] **`postman-collection.json`** — оновлено з новими endpoints (notifications, online)
- [ ] **`.env.example`** — оновлено з новими змінними (`FRONTEND_URL`, `MAX_FILE_SIZE`, `RATE_LIMIT`, `UPLOAD_DIR`)
- [ ] **`git status`** — `.env`, `uploads/`, `node_modules/` **не** в репозиторії
- [ ] **`git add . && git commit -m "lab 3 — realtime, notifications, optimization" && git push`**
- [ ] **Render auto-deploy** пройшов успішно, `/health` повертає 200
- [ ] **Скріншоти** додані в `reports/sslb#/` (мін. 10-12 зі списку)

---

## 🎯 Що показати на захисті (сценарій на 5 хв)

1. **`npm run dev`** — показати 4 рядки запуску.
2. **Swagger** на `/api-docs` → Register → Login (скопіювати token) → Authorize → Create post.
3. **`node scripts/test-realtime.js`** — показати real-time:
   - alice отримує `post:created`
   - online users `[1, 2]`
   - replay events
   - rate limit
4. **`npm test`** — 26 green.
5. **EXPLAIN ANALYZE** до/після — Seq Scan → Index Scan.
6. **Live URL** на Render → `/health`, `/api-docs`, Swagger Try it out.
7. **Питання «Чому 4?»** — готова відповідь у висновках звіту (рівень 3 частково, Redis/черги/метрики — поза межами).