import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function TaskForm({ user, supabase, tg }) {
  const navigate = useNavigate()
  const [workspaces, setWorkspaces] = useState([])
  const [formData, setFormData] = useState({
    workspace_id: '',
    title: '',
    description: '',
    due_type: 'once',
    due_time: '09:00',
    due_date: new Date().toISOString().split('T')[0],
    due_weekday: 1
  })
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    loadWorkspaces()
  }, [])

  const loadWorkspaces = async () => {
    try {
      const { data } = await supabase
        .from('workspace_members')
        .select('workspaces(id, name)')
        .eq('user_id', user.id)

      setWorkspaces(data?.map(d => d.workspaces) || [])
      if (data?.length > 0) {
        setFormData(prev => ({ ...prev, workspace_id: data[0].workspaces.id }))
      }
    } catch (error) {
      console.error('Error loading workspaces:', error)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    try {
      const taskData = {
        workspace_id: formData.workspace_id,
        title: formData.title,
        description: formData.description || null,
        created_by: user.id,
        due_type: formData.due_type,
        due_time: formData.due_time,
        is_recurring: formData.due_type !== 'once',
        assigned_to: null // всем
      }

      if (formData.due_type === 'once') {
        taskData.due_date = formData.due_date
      } else if (formData.due_type === 'weekly') {
        taskData.due_weekday = parseInt(formData.due_weekday)
      }

      const { error } = await supabase
        .from('tasks')
        .insert(taskData)

      if (error) throw error

      tg?.showAlert('✅ Задача создана!')
      tg?.HapticFeedback.notificationOccurred('success')
      navigate(`/workspace/${formData.workspace_id}`)
    } catch (error) {
      console.error('Error creating task:', error)
      tg?.showAlert('Ошибка создания задачи')
    } finally {
      setLoading(false)
    }
  }

  const weekdays = [
    { value: 0, label: 'Понедельник' },
    { value: 1, label: 'Вторник' },
    { value: 2, label: 'Среда' },
    { value: 3, label: 'Четверг' },
    { value: 4, label: 'Пятница' },
    { value: 5, label: 'Суббота' },
    { value: 6, label: 'Воскресенье' }
  ]

  return (
    <div className="max-w-2xl mx-auto p-4">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center text-blue-600 mb-4"
      >
        <ArrowLeft className="w-5 h-5 mr-1" />
        Назад
      </button>

      <h1 className="text-2xl font-bold text-gray-900 mb-6">Новая задача</h1>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Workspace */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Workspace
          </label>
          <select
            value={formData.workspace_id}
            onChange={(e) => setFormData({ ...formData, workspace_id: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          >
            {workspaces.map(ws => (
              <option key={ws.id} value={ws.id}>{ws.name}</option>
            ))}
          </select>
        </div>

        {/* Название */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Название задачи
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Например: Обзвонить клиентов"
            required
            minLength={3}
          />
        </div>

        {/* Описание */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Описание (необязательно)
          </label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows={3}
            placeholder="Дополнительная информация..."
          />
        </div>

        {/* Тип задачи */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Тип задачи
          </label>
          <div className="grid grid-cols-3 gap-3">
            {[
              { value: 'once', label: 'Разовая' },
              { value: 'daily', label: 'Ежедневная' },
              { value: 'weekly', label: 'Еженедельная' }
            ].map(type => (
              <button
                key={type.value}
                type="button"
                onClick={() => setFormData({ ...formData, due_type: type.value })}
                className={`
                  px-4 py-3 rounded-lg border-2 font-medium transition-colors
                  ${formData.due_type === type.value
                    ? 'border-blue-500 bg-blue-50 text-blue-700'
                    : 'border-gray-200 text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Время */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Время выполнения
          </label>
          <input
            type="time"
            value={formData.due_time}
            onChange={(e) => setFormData({ ...formData, due_time: e.target.value })}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>

        {/* Дата (для разовой) */}
        {formData.due_type === 'once' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Дата выполнения
            </label>
            <input
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>
        )}

        {/* День недели (для еженедельной) */}
        {formData.due_type === 'weekly' && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              День недели
            </label>
            <select
              value={formData.due_weekday}
              onChange={(e) => setFormData({ ...formData, due_weekday: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              {weekdays.map(day => (
                <option key={day.value} value={day.value}>{day.label}</option>
              ))}
            </select>
          </div>
        )}

        {/* Кнопка отправки */}
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-500 text-white py-3 rounded-lg font-medium hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? 'Создание...' : '✅ Создать задачу'}
        </button>
      </form>
    </div>
  )
}
