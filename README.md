# Inkwell — Fullstack Blog

Полнофункциональный блог: FastAPI + PostgreSQL на бэкенде и React + TypeScript SPA на фронтенде.
Пользователи регистрируются, входят по JWT, пишут посты (черновики и публикации), комментируют и редактируют профиль.

---

## Содержание

- [Возможности](#возможности)
- [Технологии](#технологии)
- [Архитектура](#архитектура)
- [Модель данных](#модель-данных)
- [Быстрый старт](#быстрый-старт)
- [Конфигурация](#конфигурация)
- [API](#api)
- [Аутентификация](#аутентификация)
- [Маршруты фронтенда](#маршруты-фронтенда)
- [Скрипты](#скрипты)
- [Известные проблемы и ограничения](#известные-проблемы-и-ограничения)
- [Roadmap](#roadmap)

---

## Возможности

- Регистрация и вход по username + password, JWT (Bearer).
- Автоматическое восстановление сессии через `GET /users/me`.
- Защищённые маршруты: создание и редактирование постов только после входа.
- CRUD постов: заголовок, текст, статус `published` (черновик/публикация).
- Комментарии к постам, удаление своих комментариев (и комментариев под своим постом).
- Редактирование собственного профиля (username, email).
- Лента с фильтрами: статус публикации, автор, поиск по загруженным постам, пагинация «Показать ещё».
- Профили авторов и список всех авторов.
- Тёмная и светлая темы, адаптив, skeleton-загрузки, empty/error-состояния, тосты.
- UI-проверка прав: кнопки управления постом/комментарием видны только владельцу.

---

## Технологии

### Backend

| Слой | Технологии |
|------|------------|
| Язык | Python 3.14 |
| Web | FastAPI 0.165, Uvicorn 0.54 |
| ORM | SQLAlchemy 2.1 |
| БД | PostgreSQL (драйвер `psycopg` 3) |
| Валидация | Pydantic 2 + email-validator |
| Auth | PyJWT (HS256), pwdlib (хэширование паролей), `python-multipart` |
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
| HTTP | Axios (interceptors) |
| Анимации | Framer Motion |
| Иконки | lucide-react |
| Уведомления | Sonner |
| Даты | date-fns |

---

## Архитектура

```
Blog/
├── app/                    # FastAPI backend
│   ├── api/
│   │   ├── deps.py         # DI: репозитории, сервисы, current_user
│   │   └── routes/         # auth, users, posts, comments
│   ├── core/
│   │   ├── database.py     # engine, session, Base
│   │   └── security.py     # JWT, hash/verify password
│   ├── models/             # SQLAlchemy ORM
│   ├── repositories/       # доступ к БД
│   ├── schemas/            # Pydantic DTO
│   ├── services/           # бизнес-логика
│   ├── exceptions.py       # HTTP-исключения
│   └── main.py             # точка входа FastAPI
├── frontend/               # React SPA
│   ├── public/
│   ├── src/
│   │   ├── api/            # axios-клиент, DTO, запросы, query keys
│   │   ├── components/
│   │   │   ├── layout/     # header, footer, auth menu, error boundary
│   │   │   └── ui/         # атомы (button, input, dialog, ...)
│   │   ├── features/       # доменные модули: auth, posts, comments, users
│   │   ├── hooks/          # общие хуки
│   │   ├── lib/            # utils, query client
│   │   ├── pages/          # экраны/роуты
│   │   ├── store/          # Zustand (auth, theme)
│   │   ├── styles/         # Tailwind + дизайн-токены
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── vite.config.ts      # alias @, dev-proxy /api
│   └── package.json
├── init_db.py              # создание схемы (DROP + CREATE)
└── README.md
```

### Frontend: структура подробнее

```
src/
├── api/
│   ├── client.ts          # axios, Bearer, нормализация ошибок, 401 → logout
│   ├── auth.ts            # register / login / me
│   ├── users.ts
│   ├── posts.ts
│   ├── comments.ts
│   ├── query-keys.ts
│   └── types.ts
├── components/
│   ├── layout/            # AppShell, Header, Footer, AuthMenu, ThemeToggle
│   └── ui/                # Button, Input, Card, Dialog, Select, ...
├── features/
│   ├── auth/              # hooks, RequireAuth, AuthShell
│   ├── posts/             # hooks, PostCard, PostForm, PostActions
│   ├── comments/          # hooks, CommentForm, CommentList, CommentItem
│   └── users/             # hooks, UserCard, ProfileForm
├── pages/                 # Feed, Post, PostEditor, Authors, User, Login, Register, 404
├── store/                 # auth.ts, theme.ts
└── styles/index.css       # Tailwind 4 + токены + анимации
```

Принципы:
- UI не делает запросы напрямую — только через хуки `features/*/hooks.ts`.
- `api/*` не знает про UI.
- Все запросы типизированы DTO из `api/types.ts`.
- Каждый экран обрабатывает `loading / error / empty / success`.

---

## Модель данных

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

- `id` — UUID (строка).
- `created_at` — `server_default=func.now()`.
- `ON DELETE CASCADE`: удаление пользователя удаляет его посты и комментарии; удаление поста — его комментарии.

---

## Быстрый старт

### 1. Требования

- Python 3.12+ (проект проверен на 3.14)
- Node.js 20+ и npm
- PostgreSQL 14+ (в проекте используется порт `25432`)

### 2. PostgreSQL

База по умолчанию: `postgres` / пользователь `postgres` / пароль `admin` / порт `25432`.

Пример через Docker:

```bash
docker run --name blog-postgres \
  -e POSTGRES_PASSWORD=admin \
  -e POSTGRES_DB=postgres \
  -p 25432:5432 \
  -d postgres:16
```

### 3. Backend

```bash
cd /home/rust/Desktop/projects/python/BackendLearn/Blog

python3 -m venv .venv
source .venv/bin/activate

pip install fastapi "uvicorn[standard]" sqlalchemy "psycopg[binary]" \
  pydantic email-validator pyjwt pwdlib python-multipart
```

Создать таблицы:

```bash
python init_db.py
```

> Внимание: `init_db.py` выполняет `drop_all` + `create_all` и **удаляет все данные**. Не запускайте на рабочей БД.

Запустить API:

```bash
uvicorn app.main:app --reload --port 8000
```

- Swagger UI: http://localhost:8000/docs
- OpenAPI: http://localhost:8000/openapi.json

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```

Открыть http://localhost:5173. Dev-сервер проксирует `/api/*` на `http://localhost:8000/*` (см. `vite.config.ts`), поэтому CORS для локальной разработки не нужен.

### 5. Быстрая проверка API

```bash
# Регистрация
curl -X POST http://localhost:8000/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"username":"ada","email":"ada@example.com","password":"secret123"}'

# Вход (form-urlencoded)
curl -X POST http://localhost:8000/auth/login \
  -H 'Content-Type: application/x-www-form-urlencoded' \
  -d 'username=ada&password=secret123'

# Текущий пользователь
curl http://localhost:8000/users/me \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

---

## Конфигурация

### Backend

Настройки сейчас заданы константами в коде:

| Параметр | Файл | Значение |
|----------|------|----------|
| `DATABASE_URL` | `app/core/database.py` | `postgresql+psycopg://postgres:admin@localhost:25432/postgres` |
| `SECRET_KEY` | `app/core/security.py` | `secret_key` (заменить в проде) |
| `ALGORITHM` | `app/core/security.py` | `HS256` |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `app/core/security.py` | `30` |

Рекомендуется вынести в `.env` и читать через `pydantic-settings`.

### Frontend

| Переменная | По умолчанию | Описание |
|------------|--------------|----------|
| `VITE_API_URL` | `/api` | Базовый URL API. В dev работает через прокси Vite |

Пример `frontend/.env.local` для прямого обращения к API (потребуется CORS на бэкенде):

```env
VITE_API_URL=http://localhost:8000
```

Прокси в `vite.config.ts`:

```ts
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
      rewrite: (path) => path.replace(/^\/api/, ''),
    },
  },
}
```

---

## API

Базовый префикс в dev: `http://localhost:8000`.
Формат ошибок: `{ "detail": "..." }` либо массив ошибок валидации FastAPI (`422`).

### Auth

| Метод | Путь | Auth | Тело / форма | Ответ |
|-------|------|------|--------------|-------|
| POST | `/auth/register` | — | `{ username, email, password }` | `201` `User` |
| POST | `/auth/login` | — | form: `username`, `password` | `200` `Token` |
| GET | `/users/me` | Bearer | — | `200` `User` |

`Token`:

```json
{ "access_token": "<jwt>", "token_type": "bearer" }
```

`User`:

```json
{ "id": "uuid", "username": "ada", "email": "ada@example.com", "created_at": "2026-11-28T12:00:00" }
```

Особенности:
- `/auth/register` использует `UserCreateSchema` (username 3–20, email валидный, password — строка).
- `/auth/login` ожидает `application/x-www-form-urlencoded` (OAuth2PasswordRequestForm).
- Неверные учётные данные сейчас возвращают `404` (см. [Известные проблемы](#известные-проблемы-и-ограничения)).

### Users

| Метод | Путь | Auth | Параметры / тело | Ответ |
|-------|------|------|------------------|-------|
| GET | `/users` | — | `offset`, `limit` (1–500) | `User[]` |
| GET | `/users/{id}` | — | — | `User` |
| POST | `/users` | — | `{ username, email, password }` | `201` `User` |
| PATCH | `/users/{id}` | — | `{ username?, email? }` | `User` |
| DELETE | `/users/{id}` | — | — | `204` |

Фронтенд использует `PATCH /users/{id}` для редактирования своего профиля. `POST /users` не используется (регистрация идёт через `/auth/register`).

### Posts

| Метод | Путь | Auth | Параметры / тело | Ответ |
|-------|------|------|------------------|-------|
| GET | `/posts` | — | `published`, `author_id`, `offset`, `limit` | `Post[]` |
| GET | `/posts/{id}` | — | — | `Post` |
| POST | `/posts` | — | `{ title, content, published, author_id }` | `201` `Post` |
| PATCH | `/posts/{id}` | — | `{ title?, content?, published? }` | `Post` |
| DELETE | `/posts/{id}` | — | — | `204` |

`Post`:

```json
{
  "id": "uuid",
  "title": "Заголовок",
  "content": "Текст поста",
  "published": true,
  "author_id": "uuid",
  "created_at": "2026-11-28T12:00:00"
}
```

- `title` — 3–200 символов (валидация на создание).
- Список отсортирован по `created_at DESC`.
- `published` не передан → без фильтра; `true` → только опубликованные; `false` → только черновики.

### Comments

| Метод | Путь | Auth | Тело | Ответ |
|-------|------|------|------|-------|
| GET | `/posts/{post_id}/comments` | — | — | `Comment[]` |
| POST | `/comments` | — | `{ text, post_id, author_id }` | `201` `Comment` |
| DELETE | `/comments/{id}` | — | — | `204` |

`Comment`:

```json
{
  "id": "uuid",
  "text": "Текст комментария",
  "post_id": "uuid",
  "author_id": "uuid",
  "created_at": "2026-11-28T12:00:00"
}
```

- `text` — 1–500 символов.

---

## Аутентификация

1. Пользователь регистрируется: `POST /auth/register`.
2. Фронтенд автоматически логинится: `POST /auth/login` (form-urlencoded).
3. Получает `access_token` (JWT, HS256, TTL 30 минут).
4. Токен и профиль сохраняются в Zustand + `localStorage` (`blog-auth`).
5. Axios-интерцептор добавляет `Authorization: Bearer <token>` ко всем запросам.
6. При старте приложения, если токен есть, выполняется `GET /users/me` для актуализации профиля.
7. На `401` токен автоматически очищается, защищённые маршруты редиректят на `/login`.
8. Выход — клиентский: очистка стора и кэша React Query (эндпоинта logout нет).

Защищённые маршруты фронтенда: `/posts/new`, `/posts/:postId/edit`.

---

## Маршруты фронтенда

| Путь | Экран | Доступ |
|------|-------|--------|
| `/` | Лента постов с фильтрами | публичный |
| `/posts/:postId` | Пост + комментарии | публичный |
| `/posts/new` | Создание поста | только авторизованные |
| `/posts/:postId/edit` | Редактирование поста | только авторизованные (и только свой пост) |
| `/authors` | Список авторов | публичный |
| `/authors/:userId` | Профиль автора + его посты | публичный |
| `/login` | Вход | только гость |
| `/register` | Регистрация | только гость |
| `*` | 404 | публичный |

---

## Скрипты

### Frontend (`frontend/package.json`)

| Команда | Действие |
|---------|----------|
| `npm run dev` | Dev-сервер Vite (порт 5173) |
| `npm run build` | `tsc -b && vite build` — production-сборка в `dist/` |
| `npm run preview` | Просмотр production-сборки |
| `npm run lint` | oxlint |

### Backend

| Команда | Действие |
|---------|----------|
| `uvicorn app.main:app --reload --port 8000` | Dev-сервер с авто-перезагрузкой |
| `python init_db.py` | Пересоздать схему БД (**удаляет данные**) |

---

## Известные проблемы и ограничения

### 1. Критично: `POST /posts` и `POST /comments` возвращают 500

В `app/api/deps.py` в `get_post_service` и `get_comment_service` внедряется `UserService` вместо `UserRepository`, из-за чего падает `self.user_repo.get_by_id(...)`:

```
AttributeError: 'UserService' object has no attribute 'get_by_id'
```

Исправление:

```python
def get_post_service(
        post_repo: PostRepository = Depends(get_post_repo),
        user_repo: UserRepository = Depends(get_user_repo),
) -> PostService:
    return PostService(post_repo, user_repo)

def get_comment_service(
        comments_repo: CommentRepository = Depends(get_comments_repo),
        post_repo: PostRepository = Depends(get_post_repo),
        user_repo: UserRepository = Depends(get_user_repo),
) -> CommentService:
    return CommentService(comments_repo, post_repo, user_repo)
```

### 2. Мутации не защищены авторизацией

`get_current_user` используется только в `GET /users/me`. Остальные эндпоинты публичны:
- `author_id` приходит в теле `POST /posts` и `POST /comments` — его можно подставить.
- `PATCH`/`DELETE` постов, комментариев и пользователей не проверяют владельца.

Фронтенд скрывает действия в UI, но это не безопасность. Рекомендация: добавить `Depends(get_current_user)` на мутации, брать `author_id` из токена и убрать его из payload.

### 3. Неверный логин возвращает 404

`AuthService.authenticate` бросает `UserNotFoundError("Invalid username or password")`, что даёт `404` и текст `User Invalid username or password not found`. Фронтенд нормализует это в «Неверное имя пользователя или пароль». Правильнее отдавать `401`.

### 4. CORS не настроен

`CORSMiddleware` отсутствует. В dev используется прокси Vite. Для прямых запросов с другого origin (или `VITE_API_URL=http://localhost:8000`) нужно добавить CORS на бэкенде.

### 5. Секреты и URL БД в коде

`SECRET_KEY` и `DATABASE_URL` захардкожены. Для продакшена — переменные окружения и надёжный секрет.

### 6. Нет миграций

Схема создаётся через `create_all` (`init_db.py`), Alembic не подключён. Любое изменение модели требует ручной миграции или пересоздания БД.

### 7. `init_db.py` удаляет данные

`drop_all` + `create_all` — только для локальной разработки.

### 8. Шумные SQL-логи

`create_engine(..., echo=True)` в `app/core/database.py` печатает все запросы. Для разработки можно оставить, для продакшена — выключить.

### 9. JWT без refresh

Токен живёт 30 минут, refresh-токенов нет. По истечении фронтенд разлогинивает пользователя при первом `401`.

### 10. Пагинация без метаданных

API возвращает массив без `total`. Фронтенд использует offset/limit и «Показать ещё»; точное число страниц неизвестно.

### 11. Нет тестов

Автотесты (backend и frontend) отсутствуют.

---

## Roadmap

- [ ] Исправить DI в `deps.py` (блокирует создание постов/комментариев).
- [ ] Защитить мутации `get_current_user`, убрать `author_id` из payload.
- [ ] Добавить `CORSMiddleware` и конфигурацию через `.env`.
- [ ] Подключить Alembic.
- [ ] Refresh-токены и эндпоинт logout.
- [ ] Серверный поиск и пагинация с `total`.
- [ ] Загрузка обложек постов и аватарок.
- [ ] Тесты: pytest (API), Vitest + Testing Library (UI).
- [ ] CI (lint, typecheck, build, tests).
- [ ] Docker Compose для backend + PostgreSQL + frontend.

---

## Лицензия

Учебный проект. Лицензия не задана — уточните у владельца репозитория перед использованием.
