# LinguaQuest — ИИ тренажёр разговорник

Онлайн-платформа для тренировки произношения на русском, английском и китайском языках.

## 🎯 Особенности

- **30 тематических категорий**: путешествия, еда, работа, знакомства, покупки и др.
- **3 языка**: русский, английский, китайский
- **ИИ-оценка произношения**: баллы от 0 до 10
- **Подписка и триал**: 7 дней демо (3 темы + расширенные голоса), Pro открывает все темы, все голоса и оценку ИИ (700 ₽/мес, 3500 ₽/6 мес, 5500 ₽/год)
- **Оплата подписки**: через YooKassa, покупка только для авторизованных аккаунтов с `@gmail.com`
- **Уровни сложности**: слова → словосочетания → предложения → диалоги
- **Система прогресса**: XP, медали, лидерборд
- **Мультиязычность**: русский и английский интерфейс

## 📁 Структура проекта

```
linguaquest/
├── frontend/              # React/Vite приложение
│   ├── public/
│   │   └── audio/        # Предзаписанное аудио
│   ├── src/
│   │   ├── components/
│   │   │   └── Footer.jsx
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Play.jsx
│   │   │   ├── Themes.jsx
│   │   │   └── Achievements.jsx
│   │   ├── App.jsx
│   │   ├── i18n.js       # Конфигурация переводов
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
├── backend/              # Node.js API сервер
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js
│   │   ├── routes/
│   │   │   ├── userRoutes.js
│   │   │   ├── themeRoutes.js
│   │   │   ├── audioRoutes.js
│   │   │   └── achievementRoutes.js
│   │   ├── scripts/
│   │   │   └── seed.js   # Заполнение БД
│   │   └── server.js
│   ├── .env
│   └── package.json
└── README.md
```

## 🚀 Запуск

### 1. Установка зависимостей

```bash
# Backend
cd backend
npm install

# Frontend (в другом терминале)
cd frontend
npm install
```

### 2. Настройка базы данных PostgreSQL

```sql
-- Создание базы данных
CREATE DATABASE linguaquest;
CREATE USER postgres WITH PASSWORD 'password';
GRANT ALL PRIVILEGES ON DATABASE linguaquest TO postgres;
```

### 3. Заполнение базы данных

```bash
cd backend
npm run seed
```

### 4. Запуск серверов

```bash
# Backend (порт 5000)
cd backend
npm run dev

# Frontend (порт 3000, прокси на backend)
cd frontend
npm run dev
```

## 🎮 Как использовать

1. Откройте http://localhost:3000
2. Выберите вкладку **Темы** и выберите категорию
3. Нажмите **Играть**, чтобы начать тренировку
4. Выберите язык и уровень сложности
5. Нажмите кнопку записи и произнесите фразу
6. ИИ оценит ваше произношение (0-10 баллов)
7. Получите XP, медали и повышение уровня

## 🔧 Технологии

### Frontend
- **React 18** — UI библиотека
- **Vite** — сборщик
- **TailwindCSS** — стилизация
- **Framer Motion** — анимации
- **Lucide React** — иконки
- **i18next** — мультиязычность

### Backend
- **Node.js** + **Express** — сервер
- **PostgreSQL** — база данных
- **Gemini API** — ИИ оценка произношения
- **Multer** — обработка загрузки аудио

## 📊 База данных

Основные таблицы:
- `users` — пользователи
- `user_profiles` — профили (XP, уровень)
- `themes` — 30 тематических категорий
- `user_progress` — прогресс по темам
- `achievements` — достижения
- `audio_records` — записи пользователя

## 🎨 Дизайн

- Карта мира языков на главной странице
- Каждая тема — "локация" (аэропорт, кафе, рынок)
- Прогресс отображается в виде уровней и медалей
- Анимации переходов и обратной связи

## 🌍 Мультиязычность

Поддерживаемые языки интерфейса:
- 🇷🇺 Русский
- 🇬🇧 Английский

## 📝 API Endpoints

```
GET  /api/health                    # Health check
POST /api/score                     # Оценка произношения (Gemini API)
GET  /api/users/profile             # Получить профиль
PUT  /api/users/profile             # Обновить профиль
GET  /api/users/stats               # Статистика пользователя
GET  /api/themes                    # Все темы
POST /api/themes/progress           # Сохранить прогресс
GET  /api/audio/user/:userId        # Записи пользователя
POST /api/audio                     # Сохранить запись
GET  /api/achievements              # Все достижения
POST /api/subscriptions/trial-lock              # Trial-блокировка на устройство
POST /api/subscriptions/sync-account            # Синхронизация подписки аккаунта
POST /api/subscriptions/payments/create         # Создать платеж YooKassa
GET  /api/subscriptions/payments/status/:id     # Проверить статус платежа
POST /api/subscriptions/payments/webhook        # Webhook YooKassa
```

## 🔐 API Keys

Gemini API ключ указан в `.env`:
```
GEMINI_API_KEY=AIzaSyCTTpAxZBc5prJ_hlExiMxhP22osW2KjLk
```

## 🚀 Деплой на Vercel

### Подготовка проекта

Проект уже настроен для деплоя на Vercel с помощью `vercel.json`:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "frontend/package.json",
      "use": "@vercel/static-build",
      "config": { "distDir": "dist" }
    },
    {
      "src": "api/index.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    { "src": "/api/(.*)", "dest": "/api/index.js" },
    { "src": "/(.*)", "dest": "/frontend/dist/$1" }
  ]
}
```

### Шаги деплоя

1. **Установите Vercel CLI**:
   ```bash
   npm install -g vercel
   ```

2. **Войдите в аккаунт**:
   ```bash
   vercel login
   ```

3. **Настройте переменные окружения в Vercel Dashboard**:
   - `DB_USER` — пользователь PostgreSQL
   - `DB_HOST` — хост базы данных
   - `DB_NAME` — имя базы данных
   - `DB_PASSWORD` — пароль базы данных
   - `DB_PORT` — порт (обычно 5432)
   - `GEMINI_API_KEY` — ключ API Gemini
   - `NODE_ENV` — production

4. **Деплой проекта**:
   ```bash
   vercel
   ```

5. **Для production деплоя**:
   ```bash
   vercel --prod
   ```

### Структура для Vercel

```
linguaquest/
├── api/                  # Serverless функции
│   ├── config/
│   │   └── database.js
│   ├── routes/
│   │   ├── userRoutes.js
│   │   ├── themeRoutes.js
│   │   ├── audioRoutes.js
│   │   └── achievementRoutes.js
│   ├── index.js         # Главный API endpoint
│   └── package.json
├── frontend/            # Static build
│   └── dist/           # Собранные файлы
├── vercel.json         # Конфигурация Vercel
└── .vercelignore       # Исключения при деплое
```

### База данных

Для production рекомендуется использовать:
- **Vercel Postgres** (встроенное решение)
- **Supabase** (бесплатный tier)
- **Neon** (serverless PostgreSQL)
- **Railway** (простой деплой PostgreSQL)

## 📄 Лицензия

© 2026 LinguaQuest. AI-powered language trainer.
