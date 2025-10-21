# 🚀 Инструкция по деплою Web App на Vercel

## Шаг 1: Получите ANON ключ Supabase

1. Откройте [supabase.com](https://supabase.com)
2. Ваш проект → **Settings** → **API**
3. Скопируйте:
   - **Project URL**: `https://hjqdubdknptflpywuepo.supabase.co`
   - **anon public key** (длинная строка, начинается с `eyJ...`)

⚠️ **НЕ используйте service_role key для Web App!**

## Шаг 2: Создайте .env файл локально

```bash
cd webapp
```

Создайте файл `.env` со следующим содержимым:

```env
VITE_SUPABASE_URL=https://hjqdubdknptflpywuepo.supabase.co
VITE_SUPABASE_ANON_KEY=ваш-anon-ключ-сюда
```

## Шаг 3: Тестируйте локально

```bash
npm install
npm run dev
```

Откройте http://localhost:3000 - должна загрузиться страница (даже если говорит об ошибке Telegram - это нормально, т.к. открыто не через бота)

## Шаг 4: Деплой на Vercel

### Через Dashboard (проще):

1. Перейдите на [vercel.com](https://vercel.com)
2. **Add New** → **Project**
3. **Import** ваш GitHub репозиторий `BotForSotrudnik`
4. ⚠️ **ВАЖНО! Root Directory:** укажите `bot/webapp`
5. **Framework Preset:** Vite (должно определиться автоматически)
6. **Environment Variables** - добавьте 2 переменные:
   ```
   VITE_SUPABASE_URL = https://hjqdubdknptflpywuepo.supabase.co
   VITE_SUPABASE_ANON_KEY = ваш-anon-ключ
   ```
7. Нажмите **Deploy**

### Через CLI:

```bash
npm install -g vercel
vercel login
vercel --prod
```

## Шаг 5: Подключите URL к боту

После успешного деплоя:

1. **Скопируйте URL** с Vercel (например: `https://bot-for-sotrudnik.vercel.app`)
2. Откройте файл `bot/main.py` 
3. Найдите строку 349:
   ```python
   webapp_url = "https://your-app.vercel.app"
   ```
4. Замените на ваш URL:
   ```python
   webapp_url = "https://bot-for-sotrudnik.vercel.app"
   ```
5. **Перезапустите бота**:
   ```bash
   # Остановите бота (Ctrl+C)
   python main.py
   ```

## Шаг 6: Проверка

1. Откройте Telegram
2. Найдите вашего бота
3. Напишите `/start`
4. Нажмите кнопку **"📱 Открыть Web App"**
5. Должно открыться ваше приложение! 🎉

## 🐛 Troubleshooting

### Ошибка: "No Telegram user data"
✅ Нормально, если открываете напрямую в браузере  
✅ Открывайте только через кнопку в боте

### Ошибка при сборке на Vercel
- Проверьте Root Directory: `bot/webapp`
- Проверьте наличие `package.json` в `webapp/`

### Web App не открывается в боте
- Проверьте URL в `main.py` (без слэша в конце)
- Перезапустите бота после изменения URL
- Проверьте, что деплой успешен на Vercel

### Задачи не загружаются
- Проверьте переменные окружения на Vercel
- Убедитесь, что используете `anon` ключ, не `service_role`
- Проверьте консоль браузера (F12) на ошибки

## ✅ Итоговая архитектура

```
GitHub: BotForSotrudnik
├── bot/main.py + worker.py    → Запущен локально на ПК
└── bot/webapp/                → Задеплоен на Vercel

Supabase (облако)              → База данных
Telegram                       → Интерфейс бота
```

Бот работает на вашем ПК, Web App на Vercel, данные в Supabase!
