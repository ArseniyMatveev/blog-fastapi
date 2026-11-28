# Inkwell — Fullstack Blog

## Описание

Полнофункциональный блог: FastAPI + PostgreSQL на бэкенде и React + TypeScript SPA на фронтенде.

Пользователи регистрируются, входят по JWT, пишут посты (черновики и публикации), комментируют и редактируют профиль. Лента поддерживает фильтры по статусу и автору, поиск и пагинацию «Показать ещё». Есть профили авторов, тёмная/светлая темы, адаптивный интерфейс и состояния загрузки/ошибок.

## Стек

### Backend

| Слой | Технологии |
|------|------------|
| Язык | Python 3.12+ (проект проверен на 3.14) |
| Web | FastAPI 0.165, Uvicorn 0.54 |
| ORM | SQLAlchemy 2.1 |
| БД | PostgreSQL (драйвер `psycopg` 3) |
| Валидация | Pydantic 2 + email-validator |
| Auth | PyJWT (HS256), pwdlib (Argon2), `python-multipart` |
| Конфигурация | `python-dotenv`, `.env` |
| Архитектура | routes → services → repositories → models |

### Frontend

| Назначение | Технологии |
|------------|------------|
| UI | React 19, TypeScript 7 |
| Сборка | Vite 8 |
| Стили | TailwindCSS 4 |
| Компоненты | Radix UI, shadcn-подход (CVA + tailwind-merge) |
| Роутинг | React Router 7 |
| Серверное состояние | TanStack Query 5 |
| Клиентское состояние | Zustand 5 (+ persist) |
| Формы | React Hook Form 7 + Zod 4 |
| HTTP | Axios (интерцепторы) |
| Анимации | Framer Motion |
| Иконки | lucide-react |
| Уведомления | Sonner |
| Даты | date-fns |

## Архитектура

```
Blog/
├── app/                    # FastAPI backend
│   ├── api/
│   │   ├── deps.py         # DI: репозитории, сервисы, current_user
│   │   └── routes/         # auth, users, posts, comments
│   ├── core/
│   │   ├── config.py       # настройки из .env
│   │   ├── database.py     # engine, session, Base
│   │   └── security.py     # JWT, hash/verify password
│   ├── models/             # SQLAlchemy ORM
│   ├── repositories/       # доступ к БД
│   ├── schemas/            # Pydantic DTO
│   ├── services/           # бизнес-логика
│   ├── exceptions.py       # HTTP-исключения
│   └── main.py             # точка входа FastAPI
├── frontend/               # React SPA
│   └── src/
│       ├── api/            # axios-клиент, DTO, запросы, query keys
│       ├── components/     # layout и ui-атомы
│       ├── features/       # доменные модули: auth, posts, comments, users
│       ├── hooks/          # общие хуки
│       ├── lib/            # utils, query client
│       ├── pages/          # экраны/роуты
│       ├── store/          # Zustand (auth, theme)
│       ├── styles/         # Tailwind + дизайн-токены
│       ├── App.tsx
│       └── main.tsx
├── init_db.py              # создание схемы (DROP + CREATE)
└── README.md
```

Backend разделён на слои: маршруты (`api/routes`) вызывают сервисы (`services`), те работают с репозиториями (`repositories`) и моделями (`models`). Зависимости собираются в `api/deps.py`, данные передаются через Pydantic-схемы (`schemas`).

Frontend разделён на слои: `pages` → `features/*/hooks` → `api/*`. UI не делает запросы напрямую, `api/*` не знает про UI, все запросы типизированы DTO из `api/types.ts`. Каждый экран обрабатывает `loading / error / empty / success`.

Модель данных:

```mermaid
erDiagram
    USERS ||--o{ POSTS : "author_id"
    USERS ||--o{ COMMENTS : "author_id"
    POSTS ||--o{ COMMENTS : "post_id"

    USERS {
        string id PK
        string username UK
        string email UK
        string hashed_password
        datetime created_at
    }
    POSTS {
        string id PK
        string title
        text content
        bool published
        string author_id FK
        datetime created_at
    }
    COMMENTS {
        string id PK
        text text
        string post_id FK
        string author_id FK
        datetime created_at
    }
```

`id` — UUID, `created_at` — `server_default=func.now()`, каскадное удаление (`ON DELETE CASCADE`) для постов и комментариев.

Аутентификация: JWT (HS256, TTL 30 минут) хранится в Zustand + `localStorage`; Axios-интерцептор добавляет `Authorization: Bearer`, при старте сессия проверяется через `GET /users/me`, на `401` токен очищается.

## Запуск

### Требования

- Python 3.12+ (проверено на 3.14)
- Node.js 20+ и npm
- PostgreSQL 14+

### 1. PostgreSQL

База по умолчанию: `postgres` / пользователь `postgres` / пароль `admin` / порт `25432`.

```bash
docker run --name blog-postgres \
  -e POSTGRES_PASSWORD=admin \
  -e POSTGRES_DB=postgres \
  -p 25432:5432 \
  -d postgres:16
```

### 2. Backend

```bash
cd /home/rust/Desktop/projects/python/BackendLearn/Blog

python3 -m venv .venv
source .venv/bin/activate
pip install -r app/requirements.txt

# Настройки: скопируйте шаблон и при необходимости поправьте DATABASE_URL / SECRET_KEY
cp app/.env.example app/.env

python init_db.py
uvicorn app.main:app --reload --port 8000
```

> `init_db.py` выполняет `drop_all` + `create_all` и **удаляет все данные**. Запускайте только на локальной БД.

- Swagger UI: http://localhost:8000/docs
- OpenAPI: http://localhost:8000/openapi.json
- Health check: http://localhost:8000/health

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Открыть http://localhost:5173. Dev-сервер проксирует `/api/*` на `http://localhost:8000/*` (см. `frontend/vite.config.ts`), поэтому CORS для локальной разработки не нужен.

Базовый URL API задаётся переменной `VITE_API_URL` (по умолчанию `/api`).

### Полезные команды

| Команда | Действие |
|---------|----------|
| `uvicorn app.main:app --reload --port 8000` | Dev-сервер backend с авто-перезагрузкой |
| `python init_db.py` | Пересоздать схему БД (**удаляет данные**) |
| `npm run dev` | Dev-сервер frontend (порт 5173) |
| `npm run build` | Production-сборка в `frontend/dist/` |
| `npm run preview` | Просмотр production-сборки |
| `npm run lint` | Линтер oxlint |
