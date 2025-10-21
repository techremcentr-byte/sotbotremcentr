import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Users, ChevronRight, Plus } from 'lucide-react'

export default function WorkspaceList({ user, supabase, tg }) {
  const [workspaces, setWorkspaces] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    loadWorkspaces()
  }, [])

  const loadWorkspaces = async () => {
    try {
      const { data, error } = await supabase
        .from('workspace_members')
        .select(`
          role,
          workspaces (
            id,
            name,
            invite_code,
            created_at
          )
        `)
        .eq('user_id', user.id)

      if (error) throw error
      setWorkspaces(data || [])
    } catch (error) {
      console.error('Error loading workspaces:', error)
      tg?.showAlert('Ошибка загрузки workspace')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Мои Workspace</h1>
        <p className="text-gray-600 mt-1">Выберите workspace для работы</p>
      </div>

      {workspaces.length === 0 ? (
        <div className="text-center py-12">
          <Users className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Нет workspace
          </h3>
          <p className="text-gray-500 mb-6">
            Создайте workspace в боте командой /newworkspace
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {workspaces.map((item) => {
            const ws = item.workspaces
            const isAdmin = item.role === 'admin'

            return (
              <button
                key={ws.id}
                onClick={() => navigate(`/workspace/${ws.id}`)}
                className="w-full bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow text-left"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {ws.name}
                      </h3>
                      {isAdmin && (
                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded-full">
                          Admin
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-500">
                      Код: {ws.invite_code}
                    </p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400" />
                </div>
              </button>
            )
          })}
        </div>
      )}

      <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h4 className="font-medium text-blue-900 mb-2">💡 Совет</h4>
        <p className="text-sm text-blue-700">
          Создать новый workspace или задачу можно через команды бота в Telegram
        </p>
      </div>
    </div>
  )
}
