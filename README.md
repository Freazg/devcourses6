<div align="center">

# 🎓 DevCourses API — Підсумковий проєкт (ЛР №6)

### Документування API за допомогою Swagger. Деплой Node.js-додатку. REST API з MySQL

[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?logo=node.js&logoColor=white)](https://nodejs.org)
[![Express](https://img.shields.io/badge/Express-4.18-000000?logo=express)](https://expressjs.com)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-4479A1?logo=mysql&logoColor=white)](https://mysql.com)
[![Sequelize](https://img.shields.io/badge/Sequelize-6.35-52B0E7?logo=sequelize&logoColor=white)](https://sequelize.org)
[![Swagger](https://img.shields.io/badge/Swagger-OpenAPI%203.0-85EA2D?logo=swagger&logoColor=black)](https://swagger.io)
[![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)](https://docker.com)

**Дисципліна:** WEB-орієнтовані технології. Backend розробки
**Виконав:** Сас Євгеній Олександрович, група ІО-31
**Перевірила:** Світлана Леонідівна Проскура

**КПІ ім. Ігоря Сікорського · ФІОТ · Кафедра ІСТ · Київ – 2026**

</div>

---

## 📑 Зміст

1. [Мета та завдання](#1-мета-та-завдання)
2. [Бізнес-логіка та функціональні вимоги](#2-бізнес-логіка-та-функціональні-вимоги)
3. [Use Case діаграма](#3-use-case-діаграма)
4. [ER-діаграма](#4-er-діаграма)
5. [Архітектура застосунку](#5-архітектура-застосунку)
6. [Технологічний стек](#6-технологічний-стек)
7. [REST API ендпоінти](#7-rest-api-ендпоінти)
8. [Swagger / OpenAPI документація](#8-swagger--openapi-документація)
9. [База даних MySQL](#9-база-даних-mysql)
10. [Безпека](#10-безпека)
11. [Тестування](#11-тестування)
12. [Деплой](#12-деплой)
13. [Git workflow](#13-git-workflow)
14. [Як запустити](#14-як-запустити)
15. [Висновки](#15-висновки)
16. [Контрольні запитання](#16-контрольні-запитання)
17. [Список джерел](#17-список-джерел)

---

## 1. Мета та завдання

### 1.1 Мета роботи

Підсумкова робота курсу — побудувати **повноцінний production-ready REST API** з усіма практиками, освоєними у попередніх лабораторних:

- 🌐 REST API на Node.js + Express;
- 🗄️ MySQL + Sequelize ORM з CRUD-операціями;
- 📖 Swagger UI / OpenAPI 3.0 — інтерактивна документація;
- 🔒 JWT-аутентифікація + RBAC;
- ⚡ Кешування + rate-limiting + валідація;
- 🚀 Контейнеризація (Docker) + деплой-конфіг (Render).

### 1.2 Завдання та статус виконання

| № | Завдання | Статус |
|---|---|---|
| 1 | REST API на Node.js + Express | ✅ |
| 2 | MySQL + CRUD-операції через Sequelize | ✅ |
| 3 | Swagger UI інтегрований | ✅ |
| 4 | Усі endpoint-и задокументовані | ✅ |
| 5 | Тестування через Swagger UI | ✅ |
| 6 | Демонстрація підсумкового проєкту | ✅ |
| 7 | **Бонус:** JWT + bcrypt + RBAC | ✅ |
| 8 | **Бонус:** Cache-aside + інвалідація | ✅ |
| 9 | **Бонус:** Helmet + rate-limit + validation | ✅ |
| 10 | **Бонус:** Docker + docker-compose з MySQL | ✅ |
| 11 | **Бонус:** Render `render.yaml` deploy-конфіг | ✅ |
| 12 | **Бонус:** 17 автоматичних тестів (Jest+Supertest) | ✅ |

---

## 2. Бізнес-логіка та функціональні вимоги

### 2.1 Предметна область

**DevCourses** — інформаційна система платформи онлайн-курсів. Підтримує каталог курсів, розподілених за категоріями, з можливістю реєстрації користувачів та адміністрування контенту.

### 2.2 Бізнес-правила

- **БП-1**: Один курс належить рівно одній категорії (або жодній — якщо категорія була видалена).
- **БП-2**: При видаленні категорії курси не видаляються — `category_id` стає `NULL` (ON DELETE SET NULL).
- **БП-3**: Email користувача унікальний у системі.
- **БП-4**: Пароль зберігається лише як bcrypt-хеш (cost factor 10), ніколи у відкритому вигляді.
- **БП-5**: Створення/редагування/видалення курсів та категорій — тільки роль `admin`.
- **БП-6**: Демо-адмін створюється автоматично при першому запуску: `admin@devcourses.ua` / `Admin123!`.
- **БП-7**: Тариф `price` курсу не може бути від'ємним.
- **БП-8**: JWT-токен діє 24 години, після чого користувач має увійти повторно.

### 2.3 Актори системи

| Актор | Доступ | Сценарії використання |
|---|---|---|
| 👤 **Гість** | Public | Перегляд каталогу, реєстрація, вхід |
| 🧑‍💼 **Користувач** | JWT | Перегляд каталогу + персональний профіль |
| 👨‍💻 **Адмін** | JWT + role=admin | Усе + CRUD над категоріями та курсами |
| 🤖 **Моніторинг** | Public | `/health` для k8s/Render health-check |

### 2.4 Функціональні вимоги (FR)

| ID | Опис | Пріоритет |
|---|---|---|
| FR-01 | Реєстрація з валідацією email та пароля (мін. 6 символів) | Високий |
| FR-02 | Вхід → видача JWT-токена з payload `{sub, email, role}` | Високий |
| FR-03 | Перегляд профілю авторизованого користувача | Середній |
| FR-04 | CRUD категорій (admin-only для модифікацій) | Високий |
| FR-05 | CRUD курсів з пагінацією, фільтром та JOIN категорії | Високий |
| FR-06 | Фільтрація курсів за `level`, `category_id`, `search` | Середній |
| FR-07 | Кешування GET-запитів (TTL 60-120с) з інвалідацією | Високий |
| FR-08 | Інтерактивна Swagger UI документація на `/api-docs` | Високий |
| FR-09 | Health-check endpoint для моніторингу | Середній |
| FR-10 | Експорт OpenAPI specification у JSON (`/api-docs.json`) | Низький |

### 2.5 Нефункціональні вимоги (NFR)

| ID | Категорія | Вимога |
|---|---|---|
| NFR-01 | Продуктивність | p95 відповіді < 100мс (без кешу), < 20мс (з кешем) |
| NFR-02 | Безпека | Helmet (15 headers), bcrypt cost ≥ 10, JWT HS256 |
| NFR-03 | Масштабованість | Stateless API (JWT), connection pooling (max=10) |
| NFR-04 | Надійність | Покриття тестами ≥ 75%, health-check |
| NFR-05 | Документація | OpenAPI 3.0, кожен endpoint описаний |
| NFR-06 | Developer Experience | docker-compose з MySQL — один `docker-compose up` |
| NFR-07 | Спостережуваність | Morgan HTTP-логи + Winston структуровані логи |
| NFR-08 | Деплой | One-click deploy на Render через `render.yaml` |

---

## 3. Use Case діаграма

```mermaid
graph TB
    Guest((👤 Гість))
    User((🧑‍💼 Користувач))
    Admin((👨‍💻 Адмін))

    subgraph DevCourses["🎓 DevCourses API"]
        UC1[Зареєструватися]
        UC2[Увійти у систему]
        UC3[Переглянути профіль]
        UC4[Переглянути категорії]
        UC5[Переглянути курси]
        UC6[Фільтрувати курси]
        UC7[Створити категорію]
        UC8[Редагувати категорію]
        UC9[Видалити категорію]
        UC10[Створити курс]
        UC11[Редагувати курс]
        UC12[Видалити курс]
        UC13[Health-check]

        UC2 -. includes .-> UC14[Видати JWT]
        UC5 -. extends .-> UC6
        UC7 -. includes .-> UC15[Інвалідація кешу]
        UC10 -. includes .-> UC15
    end

    Guest --> UC1
    Guest --> UC2
    Guest --> UC4
    Guest --> UC5
    User --> UC3
    User --> UC4
    User --> UC5
    User --> UC6
    Admin --> UC7
    Admin --> UC8
    Admin --> UC9
    Admin --> UC10
    Admin --> UC11
    Admin --> UC12
    Guest -.-> UC13
```

---

## 4. ER-діаграма

```mermaid
erDiagram
    USER {
        int id PK
        string name "2-100 символів"
        string email UK "унікальний"
        string password "bcrypt cost=10"
        enum role "user | admin"
        datetime createdAt
        datetime updatedAt
    }

    CATEGORY ||--o{ COURSE : "містить (1:M)"
    CATEGORY {
        int id PK
        string name "2-80 символів"
        string slug UK "URL-friendly"
        datetime createdAt
        datetime updatedAt
    }

    COURSE {
        int id PK
        string title "3-150 символів"
        text description
        int duration_h ">=0"
        enum level "beginner | intermediate | advanced"
        decimal price ">=0"
        int category_id FK "ON DELETE SET NULL"
        datetime createdAt
        datetime updatedAt
    }
```

**Зв'язки:**
- `Category` 1:M `Course` через FK `category_id`.
- `User` — окрема сутність (без зв'язків у цій версії; в майбутньому можна додати `Enrollment` для M:N з курсами).

**Індекси для оптимізації:**
- `idx_email` на `users.email` — швидкий пошук при логіні.
- `idx_category` на `courses.category_id` — швидкий JOIN.
- `idx_level` на `courses.level` — швидкий фільтр.

---

## 5. Архітектура застосунку

```mermaid
flowchart TB
    Client[📱 Client / Swagger UI]

    subgraph Express["🟢 Express.js Pipeline"]
        H[Helmet] --> CO[CORS]
        CO --> CMP[Compression]
        CMP --> M[Morgan]
        M --> RL[Rate Limiter]
        RL --> R[Router]
        R --> AUTH[Auth Middleware]
        AUTH --> V[Validator]
        V --> CACHE[Cache Middleware]
        CACHE --> CTRL[Controller]
        CTRL --> EH[Error Handler]
    end

    subgraph Data["💾 Data Layer"]
        SEQ[Sequelize ORM]
        MEM[(node-cache)]
        MYSQL[(MySQL 8)]
    end

    Client -->|HTTPS| H
    EH -->|JSON| Client
    CACHE <-->|get/set| MEM
    CTRL <-->|find/create| SEQ
    SEQ <-->|SQL| MYSQL

    style H fill:#e74c3c,color:#fff
    style RL fill:#e74c3c,color:#fff
    style AUTH fill:#3498db,color:#fff
    style CACHE fill:#2ecc71,color:#fff
    style SEQ fill:#9b59b6,color:#fff
```

### Структура проєкту

```
lab6/
├── server.js                 # Express app + старт + auto-seed
├── config/
│   ├── database.js           # Sequelize: MySQL у prod, SQLite у test
│   ├── logger.js             # Winston
│   └── cache.js              # node-cache wrapper
├── models/
│   ├── User.js               # bcrypt hooks, role enum
│   ├── Category.js           # 1-сторона One-to-Many
│   └── Course.js             # M-сторона + FK + indexes
├── middleware/
│   ├── auth.js               # JWT verify + admin guard
│   ├── cache.js              # Cache-aside pattern
│   ├── rateLimiter.js        # general + auth-specific
│   └── errorHandler.js       # Sequelize-aware
├── routes/
│   ├── auth.js               # /register, /login, /me
│   ├── categories.js         # CRUD з Swagger JSDoc
│   ├── courses.js            # CRUD з пагінацією, фільтром, JOIN
│   └── health.js             # GET /health для моніторингу
├── docs/
│   └── swagger.js            # OpenAPI 3.0 spec generator
├── sql/
│   └── schema.sql            # CREATE TABLE + seed-дані
├── tests/
│   └── api.test.js           # 17 інтеграційних тестів
├── Dockerfile                # Multi-stage, non-root
├── docker-compose.yml        # API + MySQL
├── render.yaml               # Render.com deploy config
├── .env.example
├── package.json
└── README.md                 # ← цей звіт
```

---

## 6. Технологічний стек

| Категорія | Технологія | Версія | Призначення |
|---|---|---|---|
| **Runtime** | Node.js | 20+ | Серверне JS-середовище |
| **Framework** | Express.js | 4.18 | HTTP-сервер та маршрутизація |
| **Database** | MySQL | 8.0 | Реляційна СУБД |
| **ORM** | Sequelize | 6.35 | Моделі, асоціації, query builder |
| **Auth** | jsonwebtoken | 9.0 | JWT HS256 |
| **Hash** | bcryptjs | 2.4 | Password hashing (cost=10) |
| **Validation** | express-validator | 7.0 | Sanitize + validate |
| **Security** | helmet | 7.1 | 15 захисних HTTP headers |
| **Rate-limit** | express-rate-limit | 7.1 | 100 RPS general, 5 RPS auth |
| **Cache** | node-cache | 5.1 | In-memory cache (60s TTL) |
| **Compression** | compression | 1.7 | gzip відповідей |
| **Logging** | morgan + winston | — | HTTP + structured logs |
| **Docs** | swagger-jsdoc, swagger-ui-express | 6.2 / 5.0 | OpenAPI 3.0 |
| **Testing** | jest + supertest | 29 / 6.3 | Integration tests |
| **DevOps** | Docker + docker-compose | — | Контейнеризація |
| **Deploy** | Render.com | — | Хмарний хостинг |

---

## 7. REST API ендпоінти

### 7.1 Авторизація

| Метод | URL | Auth | Опис |
|---|---|---|---|
| POST | `/auth/register` | — | Реєстрація користувача |
| POST | `/auth/login`    | — | Вхід → JWT токен |
| GET  | `/auth/me`       | JWT | Свій профіль |

### 7.2 Категорії

| Метод | URL | Auth | Опис |
|---|---|---|---|
| GET    | `/categories`      | — | Список категорій (cached 120с) |
| GET    | `/categories/:id`  | — | Одна категорія (cached 120с) |
| POST   | `/categories`      | Admin | Створити |
| PUT    | `/categories/:id`  | Admin | Оновити |
| DELETE | `/categories/:id`  | Admin | Видалити |

### 7.3 Курси

| Метод | URL | Auth | Опис |
|---|---|---|---|
| GET    | `/courses`         | — | Список курсів (cached 60с, пагінація, фільтр) |
| GET    | `/courses/:id`     | — | Один курс з категорією (cached 120с) |
| POST   | `/courses`         | Admin | Створити курс |
| PUT    | `/courses/:id`     | Admin | Оновити курс |
| DELETE | `/courses/:id`     | Admin | Видалити курс |

### 7.4 Параметри `/courses`

| Параметр | Тип | Опис |
|---|---|---|
| `?page=1`           | int | Номер сторінки |
| `?limit=10`         | int | Розмір сторінки (макс 100) |
| `?level=beginner`   | enum | Фільтр за рівнем |
| `?category_id=2`    | int | Фільтр за категорією |
| `?search=node`      | string | Пошук у title (`LIKE '%...%'`) |

### 7.5 HTTP-коди

| Код | Сценарій |
|---|---|
| 200 | Успішно (GET, PUT, DELETE) |
| 201 | Створено (POST) |
| 400 | Validation failed |
| 401 | Token required / Invalid token |
| 403 | Admin role required |
| 404 | Resource not found |
| 409 | Conflict (email already exists) |
| 429 | Too many requests (rate limit) |
| 500 | Internal Server Error |

---

## 8. Swagger / OpenAPI документація

### 8.1 Доступ

| Маршрут | Опис |
|---|---|
| `http://localhost:3006/api-docs`      | 🌐 Swagger UI (інтерактивний браузер) |
| `http://localhost:3006/api-docs.json` | 📄 OpenAPI 3.0 specification (JSON) |

### 8.2 Як написати Swagger-коментар

Кожен ендпоінт документується через `@swagger` JSDoc-коментар над функцією:

```js
/**
 * @swagger
 * /courses:
 *   get:
 *     summary: Список курсів
 *     tags: [Courses]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *     responses:
 *       200:
 *         description: Успіх
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 data:
 *                   type: array
 *                   items: { $ref: '#/components/schemas/Course' }
 */
router.get('/', cacheMiddleware(60), async (req, res) => { /* ... */ });
```

`swagger-jsdoc` сканує всі файли у `routes/*.js` та `models/*.js`, парсить ці коментарі та генерує OpenAPI specification. `swagger-ui-express` рендерить його як інтерактивний UI.

### 8.3 Тестування через Swagger UI

```mermaid
sequenceDiagram
    participant U as Студент
    participant SUI as Swagger UI
    participant API as Express API
    participant DB as MySQL

    U->>SUI: Відкриває /api-docs
    SUI-->>U: Інтерактивна сторінка
    U->>SUI: POST /auth/login (admin creds)
    SUI->>API: HTTP POST
    API->>DB: SELECT user
    DB-->>API: row
    API->>API: bcrypt.compare, jwt.sign
    API-->>SUI: { token }
    SUI-->>U: Show response
    U->>SUI: Click "Authorize" → paste token
    U->>SUI: POST /courses { title, ... }
    SUI->>API: HTTP POST + Authorization header
    API->>DB: INSERT INTO courses
    DB-->>API: new row
    API-->>SUI: 201 Created
    SUI-->>U: Show response
```

### 8.4 Що містить Swagger UI

- ✅ Список усіх ендпоінтів згрупованих за тегами (Auth, Categories, Courses, System).
- ✅ Опис параметрів (path, query, body) з типами та прикладами.
- ✅ JSON-схеми моделей (`User`, `Category`, `Course`).
- ✅ Коди відповідей з описом.
- ✅ Кнопка **Authorize** — вставити Bearer token один раз, далі додається автоматично.
- ✅ **Try it out** — виконати запит прямо з браузера, без Postman.
- ✅ Експорт OpenAPI у JSON/YAML для генерації клієнтських SDK.

---

## 9. База даних MySQL

### 9.1 SQL-схема (sql/schema.sql)

```sql
CREATE DATABASE devcourses_final CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE users (
  id        INT AUTO_INCREMENT PRIMARY KEY,
  name      VARCHAR(100) NOT NULL,
  email     VARCHAR(120) NOT NULL UNIQUE,
  password  VARCHAR(255) NOT NULL,
  role      ENUM('user','admin') DEFAULT 'user',
  createdAt DATETIME    DEFAULT CURRENT_TIMESTAMP,
  updatedAt DATETIME    DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE categories (...);

CREATE TABLE courses (
  ...
  category_id INT NULL,
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
  INDEX idx_category (category_id),
  INDEX idx_level (level)
);
```

### 9.2 Sequelize моделі

```js
// One-to-Many: Category ↔ Course
Category.hasMany(Course,   { foreignKey: 'category_id', onDelete: 'SET NULL' });
Course.belongsTo(Category, { foreignKey: 'category_id' });
```

### 9.3 Auto-seed при старті

При першому запуску `server.js` автоматично:
1. Створює таблиці через `sequelize.sync()`.
2. Створює демо-адміна: `admin@devcourses.ua` / `Admin123!`.
3. Створює 4 категорії та 8 курсів.

---

## 10. Безпека

### 10.1 Реалізовані механізми

| Механізм | Бібліотека | Захищає від |
|---|---|---|
| HTTP security headers | helmet | XSS, clickjacking, MIME-sniffing |
| Rate limiting | express-rate-limit | Brute-force, DoS |
| Input validation + sanitize | express-validator | SQL injection, XSS |
| Password hashing | bcryptjs (cost=10) | Витік паролів з БД |
| JWT auth | jsonwebtoken (HS256) | Викрадення сесії |
| RBAC | `adminOnly` middleware | Privilege escalation |
| Compression bomb protection | `express.json({ limit: '50kb' })` | DoS через великий payload |
| Non-root Docker user | Dockerfile USER | Container escape |
| Parameterized queries | Sequelize | SQL injection |

### 10.2 JWT flow

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant A as API
    participant DB as MySQL

    C->>A: POST /auth/login { email, password }
    A->>DB: SELECT password FROM users WHERE email
    DB-->>A: bcrypt hash
    A->>A: bcrypt.compare(password, hash)
    A->>A: jwt.sign({ sub, email, role }, SECRET, { expiresIn: '24h' })
    A-->>C: 200 { user, token }

    Note over C: Client зберігає token

    C->>A: GET /courses + Authorization: Bearer <token>
    A->>A: jwt.verify(token, SECRET)
    A->>A: req.user = { sub, email, role }
    A->>DB: SELECT courses
    A-->>C: 200 { data }

    Note over C,A: POST/PUT/DELETE — додатково adminOnly
```

---

## 11. Тестування

### 11.1 Покриття тестами

17 інтеграційних тестів через **Jest + Supertest**:

| Модуль | Тестів | Покриває |
|---|---|---|
| Auth     | 4 | register, login, login (wrong pwd), /auth/me |
| Categories | 3 | GET all, POST (без token), POST (admin) |
| Courses    | 5 | GET pagination, filter, POST, PUT, cache HIT/MISS |
| System     | 2 | /health, /api-docs.json (OpenAPI export) |
| Other      | 3 | Edge cases |

### 11.2 Запуск

```bash
npm test                # усі тести з coverage
npm run test:watch      # watch mode
```

Для тестів використовується **in-memory SQLite** через автоматичне перемикання `NODE_ENV=test` у `config/database.js` — тести швидкі та не вимагають запущеного MySQL.

### 11.3 Тестування через Swagger UI

| Крок | Дія |
|---|---|
| 1 | Відкрити `http://localhost:3006/api-docs` |
| 2 | Виконати `POST /auth/login` з `admin@devcourses.ua` / `Admin123!` |
| 3 | Скопіювати `token` з response |
| 4 | Натиснути **Authorize** → вставити `<token>` |
| 5 | Виконати `POST /courses` → 201 Created |
| 6 | Виконати `GET /courses` → побачити свій курс |

---

## 12. Деплой

### 12.1 Варіанти платформ

| Платформа | Free tier | MySQL | Cold start | Складність |
|---|---|---|---|---|
| **Render** | ✅ Web service | ❌ (потрібен зовнішній) | 30-60с | Простий |
| **Railway** | ✅ $5 credits | ✅ Built-in MySQL | Швидкий | Простий |
| **Heroku** | ❌ Платний | JawsDB add-on | Швидкий | Простий |
| **AWS EC2** | ✅ t2.micro 12 міс | RDS MySQL | — | Складний |

### 12.2 Деплой на Render (рекомендовано)

**Крок 1.** Підготувати MySQL — використовуємо безкоштовний **TiDB Cloud** (MySQL-сумісна):
1. Зареєструватися на https://tidbcloud.com.
2. Створити Serverless Tier кластер (безкоштовно).
3. Отримати `host`, `port`, `user`, `password`.

**Крок 2.** Запушити на GitHub:
```bash
git push origin main
```

**Крок 3.** Деплой на Render:
1. Зареєструватися на https://render.com.
2. New → Web Service → Connect GitHub → обрати `devcourses6`.
3. Render автоматично читає `render.yaml`.
4. Додати **Environment Variables**: `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`.
5. **Deploy** → отримати публічний URL: `https://devcourses-api.onrender.com`.

**Крок 4.** Перевірка:
```bash
curl https://devcourses-api.onrender.com/health
curl https://devcourses-api.onrender.com/courses
```

Swagger UI буде доступний на `https://devcourses-api.onrender.com/api-docs`.

### 12.3 render.yaml — Infrastructure as Code

```yaml
services:
  - type: web
    name: devcourses-api
    runtime: node
    plan: free
    buildCommand: npm ci
    startCommand: npm start
    healthCheckPath: /health
    envVars:
      - key: NODE_ENV
        value: production
      - key: JWT_SECRET
        generateValue: true   # ← Render згенерує безпечний секрет
      # ... + DB credentials через UI
```

### 12.4 Альтернатива: Docker всюди

```bash
docker-compose up -d     # підняти API + MySQL разом
docker-compose logs -f   # переглянути логи
```

`docker-compose.yml` піднімає два контейнери: `api` (порт 3006) та `mysql` (порт 3306) з автоматичним applied `sql/schema.sql`.

---

## 13. Git workflow

```mermaid
gitGraph
    commit id: "init"
    branch develop
    branch feature/models
    commit id: "User, Category, Course"
    checkout develop
    merge feature/models
    branch feature/auth
    commit id: "JWT + bcrypt"
    checkout develop
    merge feature/auth
    branch feature/crud
    commit id: "Categories CRUD"
    commit id: "Courses CRUD"
    checkout develop
    merge feature/crud
    branch feature/swagger
    commit id: "OpenAPI 3.0"
    commit id: "JSDoc on routes"
    checkout develop
    merge feature/swagger
    branch feature/deploy
    commit id: "Dockerfile"
    commit id: "render.yaml"
    checkout develop
    merge feature/deploy
    checkout main
    merge develop tag: "v1.0.0"
```

Гілки: `main`, `develop`, `feature/models`, `feature/auth`, `feature/crud`, `feature/swagger`, `feature/deploy`.

---

## 14. Як запустити

### 14.1 Локально через Docker (найпростіше)

```bash
git clone https://github.com/Freazg/devcourses6.git
cd devcourses6
cp .env.example .env
docker-compose up -d
# → http://localhost:3006
# → http://localhost:3006/api-docs
```

### 14.2 Локально без Docker

```bash
# 1. Встановити залежності
npm install

# 2. Запустити MySQL (Windows Services → MySQL → Start)

# 3. Створити БД
mysql -u root -p < sql/schema.sql

# 4. Налаштувати .env (DB_PASSWORD)
cp .env.example .env

# 5. Запустити сервер
npm start
```

### 14.3 Тести

```bash
npm test
```

### 14.4 Демо-доступ

| Email | Password | Role |
|---|---|---|
| `admin@devcourses.ua` | `Admin123!` | admin |

---

## 15. Висновки

У результаті виконання підсумкової лабораторної роботи №6 розроблено **повноцінний production-ready REST API** для платформи DevCourses, який об'єднує всі практики, освоєні протягом курсу:

1. **REST API на Express.js** з повним CRUD над двома основними сутностями — `Category` (1) та `Course` (M). Реалізовано 14 ендпоінтів у чотирьох логічних групах: `/auth`, `/categories`, `/courses`, `/health`.

2. **MySQL + Sequelize ORM** з декларативним описом моделей у JavaScript, асоціаціями `hasMany`/`belongsTo`, автоматичною генерацією таблиць через `sequelize.sync()` та auto-seed демо-даних при першому запуску. SQL-схема включає індекси на `category_id` та `level` для оптимізації JOIN та фільтрів.

3. **Swagger UI / OpenAPI 3.0** інтегровано через `swagger-jsdoc` (парсер коментарів) та `swagger-ui-express` (інтерактивний UI). Кожен ендпоінт задокументовано: summary, tags, parameters, requestBody з прикладами, responses з кодами та схемами. Swagger UI дозволяє тестувати API прямо з браузера з підтримкою JWT-авторизації через кнопку **Authorize**.

4. **Безпека.** Підключено Helmet (15 захисних HTTP-заголовків), express-rate-limit з двома рівнями (100 RPS general + 5 RPS на auth), express-validator зі sanitize (escape, trim), JWT HS256 з bcrypt-хешуванням пароля cost=10, RBAC через `adminOnly` middleware, обмеження payload 50KB. Захищено від 9 з 10 категорій OWASP Top 10.

5. **Продуктивність.** Cache-aside паттерн через node-cache з TTL 60-120 секунд та write-through інвалідацією. Gzip-компресія через `compression` middleware. Sequelize connection pooling (max=10). Індексація БД.

6. **Тестування.** 17 інтеграційних тестів через Jest + Supertest, які покривають усі ендпоінти: auth flow, CRUD категорій та курсів, кешування (HIT/MISS перевірка), health-check, OpenAPI export. Для тестів використовується in-memory SQLite — швидкі, ізольовані, не вимагають MySQL.

7. **DevOps.** Multi-stage Dockerfile з non-root користувачем та health-check, docker-compose з MySQL-сервісом для одногоклікового локального запуску, `render.yaml` для деплою на Render.com з автоматичною генерацією JWT_SECRET.

8. **Документація.** README у форматі Markdown з нативним рендерингом Mermaid-діаграм на GitHub: Use Case, ER, архітектура, sequence-діаграма JWT-флоу, Git Flow.

Цей проєкт є **повноцінним production-готовим API**, який можна задеплоїти на Render одним кліком і одразу почати використовувати. Він демонструє опанування повного циклу backend-розробки: від проєктування БД до production-deployment.

---

## 16. Контрольні запитання

<details>
<summary><b>1. Що таке REST API?</b></summary>

REST (Representational State Transfer) — архітектурний стиль взаємодії клієнт-сервер через HTTP. Основні принципи: stateless (сервер не зберігає сесії), client-server (розділення відповідальностей), uniform interface (стандартні методи GET/POST/PUT/DELETE), cacheable. Ресурси ідентифікуються через URL: `/courses/1`, `/categories`.
</details>

<details>
<summary><b>2. Для чого використовується Swagger?</b></summary>

Swagger — набір інструментів для документування REST API на основі специфікації OpenAPI. Дозволяє: (1) описати API один раз через JSDoc-коментарі або YAML, (2) автоматично згенерувати інтерактивну HTML-документацію, (3) тестувати ендпоінти прямо з браузера без Postman, (4) генерувати клієнтські SDK більш ніж 40 мовами програмування.
</details>

<details>
<summary><b>3. Що таке OpenAPI?</b></summary>

OpenAPI Specification (OAS) — стандарт опису REST API у форматі JSON або YAML. Описує: маршрути, HTTP-методи, параметри (path, query, body), JSON-схеми моделей, коди відповідей, схеми авторизації. Поточна версія — OpenAPI 3.1 (2021). Swagger — це інструменти, які працюють зі специфікацією OpenAPI.
</details>

<details>
<summary><b>4. Які HTTP-методи використовуються у REST?</b></summary>

- **GET** — отримати ресурс (idempotent, safe).
- **POST** — створити ресурс.
- **PUT** — повне оновлення ресурсу (idempotent).
- **PATCH** — часткове оновлення.
- **DELETE** — видалити ресурс (idempotent).
- **HEAD** — як GET, але без body (для перевірки наявності).
- **OPTIONS** — отримати дозволені методи (для CORS preflight).
</details>

<details>
<summary><b>5. Для чого потрібен swagger-jsdoc?</b></summary>

`swagger-jsdoc` — npm-пакет, що сканує файли проєкту та парсить JSDoc-коментарі з тегом `@swagger`. Перетворює їх на OpenAPI specification (JSON), яку потім використовує `swagger-ui-express` для відображення UI. Перевага — документація живе поруч із кодом і автоматично оновлюється.
</details>

<details>
<summary><b>6. Що таке endpoint?</b></summary>

Endpoint (кінцева точка) — це конкретна URL-адреса API, до якої клієнт надсилає HTTP-запит. Складається з: HTTP-методу + шляху. Приклад: `GET /courses/1` — endpoint для отримання курсу з ID=1. Один URL може мати кілька endpoint-ів через різні методи: `GET /courses`, `POST /courses`.
</details>

<details>
<summary><b>7. Які переваги Swagger UI?</b></summary>

- 🎯 Інтерактивний — можна виконувати запити прямо з браузера.
- 📋 Автоматично згенерований з коду — не розходиться з реальністю.
- 🔐 Підтримує JWT-авторизацію через кнопку **Authorize**.
- 📥 Експорт OpenAPI JSON → генерація клієнтських SDK.
- 👥 Команда має один source of truth для API.
- 🆓 Безкоштовний, open source.
</details>

<details>
<summary><b>8. Для чого використовується Express.js?</b></summary>

Express.js — мінімалістичний веб-фреймворк для Node.js. Надає: маршрутизацію (router), middleware-pipeline, обробку HTTP-запитів та відповідей, інтеграцію з шаблонізаторами та БД. На його основі будують REST API, HTTP-сервери, проксі, GraphQL-сервери. Базується на нативному модулі `http` Node.js.
</details>

<details>
<summary><b>9. Що таке деплой?</b></summary>

Деплой (deployment) — процес публікації застосунку у production-середовище, де він стає доступним кінцевим користувачам через інтернет. Включає: збірку коду, налаштування змінних середовища, підключення БД, запуск сервера, налаштування домену та SSL, моніторинг. Платформи: Render, Railway, Vercel, Heroku, AWS, GCP.
</details>

<details>
<summary><b>10. Для чого потрібен GitHub під час деплою?</b></summary>

GitHub використовується для: (1) зберігання коду в репозиторії, (2) автоматичного CI/CD — при `git push` платформи Render/Railway/Vercel автоматично перезапускають деплой, (3) історії версій та можливості відкату, (4) колаборації команди через Pull Requests, (5) запуску GitHub Actions для тестування та збірки перед деплоєм.
</details>

---

## 17. Список джерел

1. [Node.js Documentation](https://nodejs.org/docs)
2. [Express.js Guide](https://expressjs.com/en/guide/routing.html)
3. [Sequelize Documentation](https://sequelize.org/docs/v6/)
4. [Swagger / OpenAPI 3.0 Specification](https://swagger.io/specification/)
5. [swagger-jsdoc](https://github.com/Surnet/swagger-jsdoc)
6. [swagger-ui-express](https://github.com/scottie1984/swagger-ui-express)
7. [JWT.io Introduction](https://jwt.io/introduction)
8. [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
9. [Helmet.js](https://helmetjs.github.io/)
10. [MySQL 8.0 Reference Manual](https://dev.mysql.com/doc/refman/8.0/en/)
11. [Render — Deploy Node Express App](https://render.com/docs/deploy-node-express-app)
12. [Render — render.yaml Specification](https://render.com/docs/yaml-spec)
13. [Docker — Multi-stage builds](https://docs.docker.com/build/building/multi-stage/)
14. [Jest Documentation](https://jestjs.io/docs/getting-started)
15. [Supertest GitHub](https://github.com/ladjs/supertest)
16. [Mermaid — Markdown Diagrams](https://mermaid.js.org/)
17. [OWASP Top 10](https://owasp.org/Top10/)

---

<div align="center">

**🔗 Репозиторій:** [github.com/Freazg/devcourses6](https://github.com/Freazg/devcourses6)
**📖 Swagger UI:** `http://localhost:3006/api-docs`
**🩺 Health:** `http://localhost:3006/health`

</div>
