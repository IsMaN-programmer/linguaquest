import { useState, useEffect } from 'react'
import { X, User, LockKeyhole } from 'lucide-react'
import {
  createTrialSubscription,
  ensureSubscription,
  ensureDeviceTrialLockLocal,
  applyDeviceTrialToSubscription,
} from '../utils/subscription'

const TRIAL_THEME_IDS = ['travel', 'food', 'work']
const GMAIL_REGEX = /^[a-z0-9._%+-]+@gmail\.com$/i

export default function AuthModal({ isOpen, onClose, onAuthSuccess, defaultTab = 'login' }) {
  const [activeTab, setActiveTab] = useState('login')
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    username: ''
  })
  const [error, setError] = useState('')

  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleEsc)
    return () => window.removeEventListener('keydown', handleEsc)
  }, [onClose])

  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab === 'register' ? 'register' : 'login')
      setError('')
    }
  }, [isOpen, defaultTab])

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')
    const normalizedEmail = formData.email.trim().toLowerCase()
    const normalizedUsername = formData.username.trim()
    const deviceTrialLock = ensureDeviceTrialLockLocal()
    
    if (activeTab === 'register' && formData.username && formData.email && formData.password) {
      if (!normalizedUsername) {
        setError('Введите имя пользователя')
        return
      }

      if (!GMAIL_REGEX.test(normalizedEmail)) {
        setError('Для регистрации используйте Gmail: пример@gmail.com')
        return
      }

      // Получаем всех пользователей
      const usersData = localStorage.getItem('linguaquest_users')
      const users = usersData ? JSON.parse(usersData) : []
      
      // Проверяем, не существует ли уже пользователь с таким email
      const existingUser = users.find(u => String(u.email || '').toLowerCase() === normalizedEmail)
      if (existingUser) {
        setError('Пользователь с таким email уже существует')
        return
      }
      
      const newUser = {
        email: normalizedEmail,
        username: normalizedUsername,
        password: formData.password, // Сохраняем пароль (в реальном приложении нужно хешировать!)
        xp: 0,
        level: 1,
        medals: [],
        unlockedThemes: TRIAL_THEME_IDS,
        progress: {},
        subscription: applyDeviceTrialToSubscription(createTrialSubscription(), deviceTrialLock),
        name: normalizedUsername,
        createdAt: new Date().toISOString()
      }
      
      // Добавляем нового пользователя в массив
      users.push(newUser)
      localStorage.setItem('linguaquest_users', JSON.stringify(users))
      
      // Устанавливаем текущего пользователя
      localStorage.setItem('linguaquest_user', JSON.stringify(newUser))
      if (onAuthSuccess) onAuthSuccess(newUser)
      onClose()
      
    } else if (activeTab === 'login' && formData.email && formData.password) {
      if (!GMAIL_REGEX.test(normalizedEmail)) {
        setError('Введите Gmail-адрес, который использовали при регистрации')
        return
      }

      // Получаем всех пользователей
      const usersData = localStorage.getItem('linguaquest_users')
      const users = usersData ? JSON.parse(usersData) : []
      
      // Ищем пользователя с таким email и паролем
      const user = users.find(u => String(u.email || '').toLowerCase() === normalizedEmail && u.password === formData.password)
      
      if (user) {
        const normalizedUser = {
          ...user,
          email: normalizedEmail,
          progress: user.progress && typeof user.progress === 'object' ? user.progress : {},
          medals: Array.isArray(user.medals) ? user.medals : [],
          subscription: applyDeviceTrialToSubscription(ensureSubscription(user.subscription), deviceTrialLock),
          unlockedThemes: Array.isArray(user.unlockedThemes) && user.unlockedThemes.length > 0
            ? user.unlockedThemes
            : TRIAL_THEME_IDS,
        }

        // Обновляем время последнего входа
        normalizedUser.lastLogin = new Date().toISOString()
        
        // Обновляем пользователя в массиве
        const userIndex = users.findIndex(u => String(u.email || '').toLowerCase() === normalizedEmail)
        if (userIndex !== -1) {
          users[userIndex] = normalizedUser
          localStorage.setItem('linguaquest_users', JSON.stringify(users))
        }
        
        // Устанавливаем текущего пользователя
        localStorage.setItem('linguaquest_user', JSON.stringify(normalizedUser))
        if (onAuthSuccess) onAuthSuccess(normalizedUser)
        onClose()
      } else {
        setError('Неверный email или пароль')
      }
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-black/60"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">
            {activeTab === 'login' ? 'Вход' : 'Регистрация'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 rounded-md text-gray-400 hover:text-gray-600 hover:bg-gray-100"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600">{error}</p>
            </div>
          )}
          {/* Tabs */}
          <div className="flex mb-6">
            <button
              onClick={() => setActiveTab('login')}
              className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${
                activeTab === 'login'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Вход
            </button>
            <button
              onClick={() => setActiveTab('register')}
              className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${
                activeTab === 'register'
                  ? 'border-blue-600 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              Регистрация
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {activeTab === 'register' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Имя пользователя
                </label>
                <div className="relative">
                  <User className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Имя пользователя"
                    required
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="your@email.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Пароль
              </label>
              <div className="relative">
                <LockKeyhole className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
                <input
                  type="password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            {activeTab === 'login' && (
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center text-gray-600">
                  <input type="checkbox" className="mr-2 rounded text-blue-600" />
                  Запомнить меня
                </label>
                <a href="#" className="text-blue-600 hover:text-blue-700">
                  Забыли пароль?
                </a>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              {activeTab === 'login' ? 'Войти в аккаунт' : 'Создать аккаунт'}
            </button>
          </form>

          {/* Info */}
          <p className="mt-6 text-center text-xs text-gray-400">
            {activeTab === 'login' 
              ? 'Нет аккаунта? Зарегистрируйтесь!' 
              : 'Уже есть аккаунт? Войдите!'}
          </p>
        </div>
      </div>
    </div>
  )
}
