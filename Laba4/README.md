# JuniorPath MVP

Веб-платформа персоналізованого кар'єрного планування для IT-джуніорів — реалізація MVP з функціями: автентифікація (JWT), профіль + навички, skill-gap аналіз, дорожня карта.

Стек: Node.js + Express + PostgreSQL (backend), React + Vite (frontend).

## Запуск

### 1. Backend

```bash
cd backend
npm install
node seed.js          # одноразово — заповнює `skills` довідник
npm start             # http://localhost:5000
```

`.env` уже містить значення з ТЗ. БД має бути підготовлена за схемою з діаграми (`users`, `user_skills`, `roadmaps`, `roadmap_steps`, `skills`, `interview_sessions`, `interview_questions`, `badges`).

### 2. Frontend

```bash
cd frontend
npm install
npm run dev           # http://localhost:3000
```


## Покриті функції з SRS

- **FR-1.1, 1.3, 1.4** — реєстрація email/password, bcrypt(12), JWT access (15 хв) + refresh (30 днів).
- **FR-2.3, 2.4** — додавання/редагування/видалення навичок, вибір спеціалізації (Frontend, Backend, Fullstack, QA, DevOps, Data Science).
- **FR-3.2, 3.3** — порівняння навичок користувача з еталоном спеціалізації, відсоток збігу, теплова карта (зелений/жовтий/червоний).
- **FR-4.1–4.4** — генерація покрокового roadmap (до 10 кроків per spec), пріоритети high/medium/low, ресурси у `resources jsonb`, чекбокс виконання, авто-розрахунок `completion_percent`.
- **FR-5.1** — загальний прогрес у відсотках на сторінці Roadmap.
## Якщо схема БД відрізняється

Якщо у `users.specialization` колонка називається інакше, або `user_skills` має інші поля — підкажи й виправлю. Поточний код під схему з діаграми:
- `users(id uuid, email, password_hash, name, specialization, avatar_url, created_at, last_login)`
- `user_skills(id serial, user_id uuid, skill_name varchar, proficiency int)`
- `skills(id serial, name varchar, category varchar)`
- `roadmaps(id uuid default gen_random_uuid(), user_id uuid, specialization, generated_at, completion_percent)`
- `roadmap_steps(id serial, roadmap_id uuid, title, description, priority, order_index, is_completed, resources jsonb)`

> Якщо `roadmaps.id` не має DEFAULT → треба буде або додати `DEFAULT gen_random_uuid()` (потрібен `pgcrypto`), або змінити INSERT, щоб явно генерувати uuid у Node (`crypto.randomUUID()`).
