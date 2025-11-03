# Club Impreuna Now

Backend API для социального приложения "Club Impreuna" - платформы для объединения людей по интересам и городам.

## 📋 Описание проекта

Проект представляет собой RESTful API, разработанный на Node.js + TypeScript с использованием Express.js. Приложение предоставляет возможности для:

- 🔐 Авторизации через Telegram Mini App
- 👤 Управления профилем пользователя (имя, фото, описание, предпочтения)
- 🌍 Работы с городами и локациями
- 📸 Загрузки и обработки изображений (конвертация HEIC, сжатие, оптимизация)
- 🔒 Безопасности: защита от XSS, NoSQL инъекций, HPP атак

## 🛠 Технологический стек

- **Backend:** Node.js, Express.js, TypeScript
- **База данных:** MongoDB + Mongoose
- **Аутентификация:** JWT, Telegram WebApp
- **Хранилище файлов:** AWS S3 (Timeweb Cloud)
- **Безопасность:** Helmet, express-mongo-sanitize, XSS protection
- **Обработка изображений:** Sharp, heic-convert
- **Логирование:** Winston

## 🚀 Быстрый старт

### Предварительные требования

- Node.js >= 16.x
- MongoDB >= 5.x
- npm или yarn

### Установка

1. **Клонируйте репозиторий:**
```bash
git clone https://github.com/Engor7/club-Impreuna-api.git
cd club-Impreuna-api
```

2. **Установите зависимости:**
```bash
npm install
```

3. **Настройте переменные окружения:**

Скопируйте `.env.example` в `.env` и заполните все необходимые значения:
```bash
cp .env.example .env
```

Заполните следующие переменные в файле `.env`:
```env
# Server Configuration
PORT=3000
ALLOWED_ORIGIN=https://your-frontend-domain.com

# MongoDB Configuration
MONGODB_USERNAME=your_username
MONGODB_PASSWORD=your_password
MONGODB_HOST=localhost
MONGODB_PORT=27017
MONGODB_DBNAME=club_impreuna

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here

# Telegram Bot Configuration
BOT_TOKEN=your_telegram_bot_token

# AWS S3 Configuration (Timeweb Cloud)
S3_ENDPOINT=https://s3.timeweb.cloud
S3_REGION=ru-1
S3_ACCESS_KEY_ID=your_access_key
S3_SECRET_ACCESS_KEY=your_secret_key
S3_BUCKET_NAME=your_bucket_name
```

4. **Запустите проект:**

**Режим разработки:**
```bash
npm run dev
```

**Production сборка:**
```bash
npm run build
npm start
```

Сервер запустится на `http://localhost:3000` (или на порту, указанном в `.env`)

## 📁 Структура проекта

```
src/
├── app.ts                 # Главный файл приложения
├── config/               # Конфигурация (БД, S3)
├── controllers/          # Контроллеры для обработки запросов
├── middlewares/          # Middleware (авторизация, загрузка файлов)
├── models/              # Mongoose модели
├── routes/              # Определение маршрутов
├── interfaces/          # TypeScript интерфейсы
├── types/               # Кастомные типы TypeScript
└── utils/               # Утилиты (валидация, хелперы)
```

## 🔧 Доступные команды

```bash
npm run dev          # Запуск в режиме разработки
npm run build        # Сборка проекта
npm start            # Запуск production версии
npm run lint         # Проверка кода линтером
npm run format       # Форматирование кода (Prettier)
npm test             # Запуск тестов
```

## 🌐 API Endpoints

### Аутентификация
- `POST /api/auth/login` - Авторизация через Telegram

### Пользователь
- `GET /api/user/profile` - Получить профиль
- `PUT /api/user/name` - Обновить имя
- `PUT /api/user/about` - Обновить описание
- `PUT /api/user/purpose` - Обновить цель
- `PUT /api/user/preferences` - Обновить предпочтения
- `POST /api/user/avatar` - Загрузить аватар

### Города
- `GET /api/cities` - Получить список городов

## 🔐 Безопасность

Проект включает множество мер безопасности:
- Валидация данных от Telegram
- JWT токены с проверкой сессий
- Защита от XSS атак
- Защита от NoSQL инъекций
- Защита от HPP (HTTP Parameter Pollution)
- Helmet для установки security headers
- CORS настройка
- Rate limiting (опционально)

## 👨‍💻 Автор

**Egor Erygin**

## 📄 Лицензия

ISC
