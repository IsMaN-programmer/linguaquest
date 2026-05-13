# Быстрый деплой на Vercel

## Что было сделано

✅ Создана папка `/api` с serverless функциями
✅ Настроен `vercel.json` для корректной работы frontend и backend
✅ Скопированы все необходимые роуты и конфигурация БД
✅ Создан `.vercelignore` для исключения ненужных файлов

## Структура проекта для Vercel

```
linguaquest/
├── api/                    # Backend API (serverless)
│   ├── config/
│   │   └── database.js     # Конфигурация PostgreSQL
│   ├── routes/
│   │   ├── userRoutes.js
│   │   ├── themeRoutes.js
│   │   ├── audioRoutes.js
│   │   └── achievementRoutes.js
│   ├── index.js           # Главный API endpoint
│   └── package.json       # Зависимости API
├── frontend/              # Frontend (Vite/React)
│   ├── src/
│   ├── package.json
│   └── vite.config.js
├── vercel.json           # Конфигурация Vercel
├── .vercelignore         # Исключения
└── .env.example          # Пример переменных окружения
```

## Шаги для деплоя

### 1. Установите Vercel CLI (если еще не установлен)

```bash
npm install -g vercel
```

### 2. Войдите в Vercel

```bash
vercel login
```

### 3. Настройте базу данных

Выберите один из вариантов:

**Вариант A: Vercel Postgres**
```bash
vercel postgres create
```

**Вариант B: Supabase (рекомендуется)**
1. Зарегистрируйтесь на https://supabase.com
2. Создайте новый проект
3. Скопируйте connection string

**Вариант C: Neon (serverless PostgreSQL)**
1. Зарегистрируйтесь на https://neon.tech
2. Создайте новый проект
3. Скопируйте connection string

### 4. Добавьте переменные окружения в Vercel

Перейдите в Settings → Environment Variables и добавьте:

```
DB_USER=your_db_user
DB_HOST=your_db_host
DB_NAME=linguaquest
DB_PASSWORD=your_db_password
DB_PORT=5432
NODE_ENV=production
GEMINI_API_KEY=AIzaSyCTTpAxZBc5prJ_hlExiMxhP22osW2KjLk
YOOKASSA_SHOP_ID=your_shop_id
YOOKASSA_SECRET_KEY=your_secret_key
YOOKASSA_RETURN_URL=https://your-project.vercel.app
```

### 5. Деплой проекта

```bash
# Из корневой папки проекта
vercel

# Для production деплоя
vercel --prod
```

## Проверка после деплоя

После успешного деплоя проверьте:

1. **Frontend**: `https://your-project.vercel.app`
2. **API Health Check**: `https://your-project.vercel.app/api/health`
3. **API Endpoints**: `https://your-project.vercel.app/api/themes`

## Возможные проблемы

### Ошибка подключения к БД

Убедитесь, что:
- Все переменные окружения добавлены в Vercel
- База данных доступна из интернета (не localhost)
- Правильно указаны host, port, user, password

### Frontend не загружается

Проверьте:
- Собрался ли frontend (проверьте логи сборки)
- Правильно ли указан `distDir` в vercel.json

### API возвращает 404

Проверьте:
- Правильность путей в `vercel.json`
- Наличие всех файлов в папке `/api`

## Дополнительные команды

```bash
# Просмотр логов
vercel logs

# Список деплоев
vercel ls

# Удалить деплой
vercel rm [deployment-url]

# Открыть проект в браузере
vercel open
```

## Полезные ссылки

- [Vercel Documentation](https://vercel.com/docs)
- [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres)
- [Supabase](https://supabase.com)
- [Neon](https://neon.tech)
