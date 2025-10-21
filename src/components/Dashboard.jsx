import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { format, startOfWeek, addDays, isSameDay } from 'date-fns'
import { ru } from 'date-fns/locale'
import { ArrowLeft, Plus, Check, Clock } from 'lucide-react'

export default function Dashboard({ user, supabase, tg }) {
  const { id } = useParams()
  const navigate = useNavigate()
  const [workspace, setWorkspace] = useState(null)
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadWorkspace()
    loadTasks()
  }, [selectedDate])

  const loadWorkspace = async () => {
    try {
      const { data, error } = await supabase
        .from('workspaces')
        .select('*')
        .eq('id', id)
        .single()

      if (error) throw error
      setWorkspace(data)
      
      // Устанавливаем заголовок в Telegram
      tg?.MainButton.setText('+ Новая задача')
      tg?.MainButton.onClick(() => navigate('/task/new'))
      tg?.MainButton.show()
    } catch (error) {
      console.error('Error loading workspace:', error)
    }
  }

  const loadTasks = async () => {
    setLoading(true)
    try {
      // Получаем все задачи workspace
      const { data: allTasks, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('workspace_id', id)
        .eq('is_active', true)

      if (error) throw error

      // Фильтруем задачи по выбранной дате
      const weekday = selectedDate.getDay()
      const dateStr = format(selectedDate, 'yyyy-MM-dd')

      const relevantTasks = allTasks.filter(task => {
        // Проверяем тип задачи
        if (task.due_type === 'daily') return true
        if (task.due_type === 'weekly' && task.due_weekday === weekday) return true
        if (task.due_type === 'once' && task.due_date === dateStr) return true
        return false
      })

      // Загружаем статусы выполнения
      const tasksWithStatus = await Promise.all(
        relevantTasks.map(async (task) => {
          const { data } = await supabase
            .from('task_completions')
            .select('*')
            .eq('task_id', task.id)
            .eq('user_id', user.id)
            .eq('for_date', dateStr)
            .maybeSingle()

          return {
            ...task,
            completed: !!data
          }
        })
      )

      setTasks(tasksWithStatus)
    } catch (error) {
      console.error('Error loading tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const toggleTask = async (task) => {
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd')

      if (task.completed) {
        // Удаляем выполнение
        await supabase
          .from('task_completions')
          .delete()
          .eq('task_id', task.id)
          .eq('user_id', user.id)
          .eq('for_date', dateStr)
      } else {
        // Добавляем выполнение
        await supabase
          .from('task_completions')
          .insert({
            task_id: task.id,
            user_id: user.id,
            for_date: dateStr
          })
      }

      // Обновляем список
      await loadTasks()
      
      // Показываем feedback
      tg?.HapticFeedback.notificationOccurred('success')
    } catch (error) {
      console.error('Error toggling task:', error)
      tg?.showAlert('Ошибка при изменении статуса')
    }
  }

  // Генерируем календарь недели
  const weekStart = startOfWeek(selectedDate, { locale: ru })
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  if (!workspace) {
    return <div className="p-4">Загрузка...</div>
  }

  return (
    <div className="max-w-2xl mx-auto pb-20">
      {/* Заголовок */}
      <div className="sticky top-0 bg-white border-b border-gray-200 z-10">
        <div className="p-4">
          <button
            onClick={() => navigate('/')}
            className="flex items-center text-blue-600 mb-3"
          >
            <ArrowLeft className="w-5 h-5 mr-1" />
            Назад
          </button>
          <h1 className="text-xl font-bold text-gray-900">{workspace.name}</h1>
        </div>

        {/* Календарь недели */}
        <div className="px-4 pb-4">
          <div className="grid grid-cols-7 gap-2">
            {weekDays.map((day) => {
              const isSelected = isSameDay(day, selectedDate)
              const isToday = isSameDay(day, new Date())

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedDate(day)}
                  className={`
                    flex flex-col items-center py-2 rounded-lg transition-colors
                    ${isSelected
                      ? 'bg-blue-500 text-white'
                      : isToday
                      ? 'bg-blue-50 text-blue-600'
                      : 'text-gray-600 hover:bg-gray-100'
                    }
                  `}
                >
                  <span className="text-xs font-medium">
                    {format(day, 'EEE', { locale: ru })}
                  </span>
                  <span className="text-lg font-bold mt-1">
                    {format(day, 'd')}
                  </span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Список задач */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">
            Задачи на {format(selectedDate, 'd MMMM', { locale: ru })}
          </h2>
          <span className="text-sm text-gray-500">
            {tasks.filter(t => t.completed).length} / {tasks.length}
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          </div>
        ) : tasks.length === 0 ? (
          <div className="text-center py-12">
            <Clock className="w-12 h-12 mx-auto text-gray-400 mb-3" />
            <p className="text-gray-500">Нет задач на этот день</p>
          </div>
        ) : (
          <div className="space-y-3">
            {tasks.map((task) => (
              <div
                key={task.id}
                className={`
                  bg-white rounded-lg border p-4 transition-all
                  ${task.completed
                    ? 'border-green-200 bg-green-50'
                    : 'border-gray-200 hover:shadow-md'
                  }
                `}
              >
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => toggleTask(task)}
                    className={`
                      flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors
                      ${task.completed
                        ? 'bg-green-500 border-green-500'
                        : 'border-gray-300 hover:border-blue-500'
                      }
                    `}
                  >
                    {task.completed && <Check className="w-4 h-4 text-white" />}
                  </button>

                  <div className="flex-1">
                    <h3 className={`
                      font-medium mb-1
                      ${task.completed ? 'text-gray-500 line-through' : 'text-gray-900'}
                    `}>
                      {task.title}
                    </h3>
                    
                    {task.description && (
                      <p className="text-sm text-gray-600 mb-2">
                        {task.description}
                      </p>
                    )}

                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {task.due_time}
                      </span>
                      {task.due_type === 'daily' && (
                        <span className="px-2 py-0.5 bg-purple-100 text-purple-700 rounded-full">
                          Ежедневно
                        </span>
                      )}
                      {task.due_type === 'weekly' && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full">
                          Еженедельно
                        </span>
                      )}
                      {task.due_type === 'once' && (
                        <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded-full">
                          Разовая
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
