# Telegram Task Bot - Web App

React приложение для управления задачами через Telegram Web App.

## 🚀 Быстрый старт

### 1. Установка зависимостей

```bash
cd webapp
npm install
```

### 2. Настройка переменных окружения

Скопируйте `.env.example` в `.env`:

```bash
cp .env.example .env
```

Откройте `.env` и добавьте ваши ключи Supabase:

```env
VITE_SUPABASE_URL=https://hjqdubdknptflpywuepo.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

**Где взять ключи:**
1. Откройте [supabase.com](https://supabase.com)
2. Ваш проект → Settings → API
3. **URL:** Project URL
4. **ANON KEY:** `anon public` key (НЕ service_role!)

### 3. Запуск локально

```bash
npm run dev
```

Приложение откроется на `http://localhost:3000`

⚠️ **Важно:** Для полной работы откройте через Telegram Web App API

## 📦 Деплой на Vercel

### Вариант 1: Через Vercel Dashboard (рекомендуется)

1. **Перейдите на [vercel.com](https://vercel.com)**
2. **Add New → Project**
3. **Import Git Repository** → выберите ваш GitHub репозиторий
4. **Root Directory:** `bot/webapp` ⚠️ ВАЖНО!
5. **Framework Preset:** Vite
6. **Environment Variables:** добавьте:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
7. **Deploy**

### Вариант 2: Через Vercel CLI

```bash
cd webapp
npm install -g vercel
vercel login
vercel --prod
```

## 🔗 Подключение к боту

После деплоя:

1. **Скопируйте URL** вашего Vercel приложения (например: `https://your-app.vercel.app`)
2. **Откройте** `bot/main.py`
3. **Найдите функцию** `get_webapp_keyboard()`
4. **Замените** URL:
   ```python
   webapp_url = "https://your-app.vercel.app"  # ваш Vercel URL
   ```
5. **Перезапустите бота**

## 📱 Тестирование

1. Откройте Telegram
2. Найдите вашего бота
3. Напишите `/start`
4. Нажмите кнопку **"📱 Открыть Web App"**
5. Должно открыться ваше приложение!

## 🏗️ Структура проекта

```
webapp/
├── src/
│   ├── components/
│   │   ├── WorkspaceList.jsx   # Список workspace
│   │   ├── Dashboard.jsx        # Календарь и задачи
│   │   └── TaskForm.jsx         # Форма создания задачи
│   ├── App.jsx                  # Главный компонент
│   ├── main.jsx                 # Точка входа
│   └── index.css                # Стили
├── index.html
├── vite.config.js
├── package.json
└── vercel.json
```

## 🎨 Возможности

✅ Список всех workspace  
✅ Календарь на неделю  
✅ Просмотр задач по дням  
✅ Отметка выполнения (чекбоксы)  
✅ Создание новых задач  
✅ Автоматическая синхронизация с Telegram  
✅ Адаптивный дизайн  
✅ Темная/светлая тема (автоматически из Telegram)  

## 🔧 Технологии

- **React 18** - UI фреймворк
- **Vite** - сборщик
- **TailwindCSS** - стили
- **React Router** - навигация
- **Supabase** - база данных
- **date-fns** - работа с датами
- **Lucide React** - иконки
