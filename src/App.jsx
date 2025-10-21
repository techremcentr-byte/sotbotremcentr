import { useState, useEffect } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { createClient } from '@supabase/supabase-js'
import WorkspaceList from './components/WorkspaceList'
import Dashboard from './components/Dashboard'
import TaskForm from './components/TaskForm'

// Инициализация Telegram Web App
const tg = window.Telegram?.WebApp

// Supabase client
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY
const supabase = createClient(supabaseUrl, supabaseKey)

function App() {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Расширяем Web App на весь экран
    tg?.expand()
    
    // Настраиваем тему
    tg?.setHeaderColor('#2481cc')
    tg?.setBackgroundColor('#ffffff')
    
    // Получаем пользователя из Telegram
    initUser()
  }, [])

  const initUser = async () => {
    try {
      if (!tg?.initDataUnsafe?.user) {
        console.warn('No Telegram user data')
        setLoading(false)
        return
      }

      const telegramUser = tg.initDataUnsafe.user
      
      // Получаем пользователя из БД или создаём
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('telegram_id', telegramUser.id)
        .single()

      if (data) {
        setUser(data)
      } else {
        // Создаём нового пользователя
        const { data: newUser } = await supabase
          .from('users')
          .insert({
            telegram_id: telegramUser.id,
            username: telegramUser.username,
            first_name: telegramUser.first_name
          })
          .select()
          .single()
        
        setUser(newUser)
      }
    } catch (error) {
      console.error('Error initializing user:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Загрузка...</p>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">⚠️ Ошибка</h1>
          <p className="text-gray-600">
            Откройте это приложение из Telegram бота
          </p>
        </div>
      </div>
    )
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={<WorkspaceList user={user} supabase={supabase} tg={tg} />} />
          <Route path="/workspace/:id" element={<Dashboard user={user} supabase={supabase} tg={tg} />} />
          <Route path="/task/new" element={<TaskForm user={user} supabase={supabase} tg={tg} />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
