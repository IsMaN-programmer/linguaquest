import { useState, useEffect, useRef } from 'react'
import { User, Settings, TrendingUp, LogOut, Bell, Globe, Mail, Edit2, Camera } from 'lucide-react'
import { useTranslation } from 'react-i18next'

export default function ProfileMenu({ user, onLogout, onUpdateUser }) {
  const { i18n } = useTranslation()
  const [isOpen, setIsOpen] = useState(false)
  const [activeTab, setActiveTab] = useState('profile')
  const [editMode, setEditMode] = useState(false)
  const [formData, setFormData] = useState({
    name: user.name || '',
    email: user.email || '',
    avatar: user.avatar || ''
  })
  const [settings, setSettings] = useState({
    language: i18n.language || 'ru',
    notifications: true,
    theme: 'light'
  })
  const menuRef = useRef(null)
  const fileInputRef = useRef(null)

  // Закрытие меню при клике вне его
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Загрузка настроек из localStorage
  useEffect(() => {
    const savedSettings = localStorage.getItem('linguaquest_settings')
    if (savedSettings) {
      const parsed = JSON.parse(savedSettings)
      setSettings(parsed)
      // Применяем язык
      if (parsed.language) {
        i18n.changeLanguage(parsed.language)
      }
      // Применяем тему
      if (parsed.theme === 'dark') {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    }
  }, [i18n])

  const handleSaveProfile = () => {
    const updatedUser = { ...user, name: formData.name, email: formData.email, avatar: formData.avatar }
    onUpdateUser(updatedUser)
    setEditMode(false)
  }

  const handleAvatarChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setFormData({ ...formData, avatar: reader.result })
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSettingsChange = (key, value) => {
    const newSettings = { ...settings, [key]: value }
    setSettings(newSettings)
    localStorage.setItem('linguaquest_settings', JSON.stringify(newSettings))
    
    // Применяем изменения
    if (key === 'language') {
      i18n.changeLanguage(value)
    }
    if (key === 'theme') {
      if (value === 'dark') {
        document.documentElement.classList.add('dark')
      } else {
        document.documentElement.classList.remove('dark')
      }
    }
  }

  const currentLevelXp = Math.pow(user.level - 1, 2) * 100;
  const xpForNextLevel = Math.pow(user.level, 2) * 100;
  const xpProgress = Math.max(0, Math.min(100, ((user.xp - currentLevelXp) / (xpForNextLevel - currentLevelXp)) * 100));

  return (
    <div className="relative" ref={menuRef}>
      {/* Profile Avatar Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center space-x-2 px-3 py-2 rounded-full hover:bg-blue-50 transition-colors"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white font-semibold overflow-hidden">
          {user.avatar ? (
            <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
          ) : (
            user.name ? user.name[0].toUpperCase() : 'U'
          )}
        </div>
        <span className="text-sm font-medium text-gray-700 hidden md:block">{user.name}</span>
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="fixed inset-x-4 top-16 sm:absolute sm:inset-auto sm:right-0 sm:mt-2 sm:w-80 bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-100 dark:border-gray-700 z-[100] overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
            <button
              onClick={() => setActiveTab('profile')}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                activeTab === 'profile' ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400' : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              <User className="w-4 h-4 mx-auto mb-1" />
              Профиль
            </button>
            <button
              onClick={() => setActiveTab('settings')}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                activeTab === 'settings' ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400' : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              <Settings className="w-4 h-4 mx-auto mb-1" />
              Настройки
            </button>
            <button
              onClick={() => setActiveTab('progress')}
              className={`flex-1 py-3 text-sm font-medium transition-colors ${
                activeTab === 'progress' ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400' : 'text-gray-500 dark:text-gray-400'
              }`}
            >
              <TrendingUp className="w-4 h-4 mx-auto mb-1" />
              Прогресс
            </button>
          </div>

          {/* Content */}
          <div className="p-4 max-h-96 overflow-y-auto dark:bg-gray-800">
            {/* Profile Tab */}
            {activeTab === 'profile' && (
              <div className="space-y-4">
                {/* Avatar */}
                <div className="flex flex-col items-center">
                  <div className="relative">
                    <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white text-3xl font-bold mb-3 overflow-hidden">
                      {formData.avatar ? (
                        <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        user.name ? user.name[0].toUpperCase() : 'U'
                      )}
                    </div>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute bottom-2 right-0 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white hover:bg-blue-700 transition-colors"
                    >
                      <Camera className="w-4 h-4" />
                    </button>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarChange}
                      className="hidden"
                    />
                  </div>
                  {!editMode ? (
                    <>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">{user.name}</h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{user.email}</p>
                      <button
                        onClick={() => {
                          setEditMode(true)
                          setFormData({ name: user.name, email: user.email, avatar: user.avatar || '' })
                        }}
                        className="mt-2 text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 flex items-center space-x-1"
                      >
                        <Edit2 className="w-3 h-3" />
                        <span>Редактировать</span>
                      </button>
                    </>
                  ) : (
                    <div className="w-full space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Имя</label>
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                        <input
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={handleSaveProfile}
                          className="flex-1 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg text-sm font-medium hover:bg-blue-700 dark:hover:bg-blue-600"
                        >
                          Сохранить
                        </button>
                        <button
                          onClick={() => setEditMode(false)}
                          className="flex-1 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-200 dark:hover:bg-gray-600"
                        >
                          Отмена
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="space-y-4">
                {/* Language */}
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <Globe className="w-4 h-4 mr-2" />
                    Язык
                  </label>
                  <select
                    value={settings.language}
                    onChange={(e) => handleSettingsChange('language', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="ru">Русский 🇷🇺</option>
                    <option value="en">English 🇬🇧</option>
                    <option value="zh">Китайский 🇨🇳</option>
                  </select>
                </div>

                {/* Notifications */}
                <div>
                  <label className="flex items-center justify-between text-sm font-medium text-gray-700 dark:text-gray-300">
                    <span className="flex items-center">
                      <Bell className="w-4 h-4 mr-2" />
                      Уведомления
                    </span>
                    <button
                      onClick={() => handleSettingsChange('notifications', !settings.notifications)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        settings.notifications ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                          settings.notifications ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  </label>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Получать уведомления о достижениях и новых темах</p>
                </div>

                {/* Theme */}
                <div>
                  <label className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Тема оформления
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => handleSettingsChange('theme', 'light')}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        settings.theme === 'light'
                          ? 'border-2 border-blue-600 text-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400'
                          : 'border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                    >
                      ☀️ Светлая
                    </button>
                    <button
                      onClick={() => handleSettingsChange('theme', 'dark')}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        settings.theme === 'dark'
                          ? 'border-2 border-blue-600 text-blue-600 bg-blue-50 dark:bg-blue-900/30 dark:text-blue-400'
                          : 'border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                    >
                      🌙 Темная
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Progress Tab */}
            {activeTab === 'progress' && (
              <div className="space-y-4">
                {/* Level */}
                <div className="text-center">
                  <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-white text-2xl font-bold mb-2">
                    {user.level}
                  </div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">Уровень {user.level}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">До следующего уровня: {xpForNextLevel - user.xp} XP</p>
                </div>

                {/* XP Progress Bar */}
                <div>
                  <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
                    <span>XP: {user.xp}</span>
                    <span>{xpForNextLevel} XP</span>
                  </div>
                  <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all duration-500"
                      style={{ width: `${xpProgress}%` }}
                    />
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-blue-50 dark:bg-blue-900/30 rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{user.unlockedThemes?.length || 0}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Открыто тем</p>
                  </div>
                  <div className="bg-cyan-50 dark:bg-cyan-900/30 rounded-lg p-3 text-center">
                    <p className="text-2xl font-bold text-cyan-600 dark:text-cyan-400">{user.medals?.length || 0}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">Медалей</p>
                  </div>
                </div>

                {/* Achievements Preview */}
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">Последние достижения</h4>
                  <div className="space-y-2">
                    {user.medals && user.medals.length > 0 ? (
                      user.medals.slice(-3).map((medal, idx) => (
                        <div key={idx} className="flex items-center space-x-2 text-xs text-gray-600 dark:text-gray-400">
                          <span className="text-lg">🏅</span>
                          <span>Достижение #{idx + 1}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-gray-500 dark:text-gray-400 text-center py-2">Пока нет достижений</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Logout Button */}
          <div className="border-t border-gray-200 dark:border-gray-700 p-3">
            <button
              onClick={() => {
                onLogout()
                setIsOpen(false)
              }}
              className="w-full py-2 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg text-sm font-medium hover:bg-red-100 dark:hover:bg-red-900/50 transition-colors flex items-center justify-center space-x-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Выйти</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
