import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import Home from './pages/Home'
import PlayPage from './pages/Play'
import Themes from './pages/Themes'
import Achievements from './pages/Achievements'
import MobileMenu from './components/MobileMenu'
import AuthModal from './components/AuthModal'
import ProfileMenu from './components/ProfileMenu'

// Navigation tabs
const NAV_ITEMS = [
  { id: 'home', label: 'Главная' },
  { id: 'play', label: 'Play' },
  { id: 'themes', label: 'Темы' },
  { id: 'achievements', label: 'Достижения' },
]

// Themes data (30 categories)
const THEMES_DATA = [
  { id: 'travel', title: 'Путешествия', icon: '✈️', description: 'Аэропорты, транспорт, экскурсии' },
  { id: 'food', title: 'Еда и Рестораны', icon: '🍽️', description: 'Заказ еды, вкусы, диета' },
  { id: 'work', title: 'Работа', icon: '💼', description: 'Резюме, собеседования, офис' },
  { id: 'meetings', title: 'Знакомства', icon: '👋', description: 'Представление, беседа' },
  { id: 'shopping', title: 'Покупки', icon: '🛍️', description: 'Магазины, цены, возврат' },
  { id: 'weather', title: 'Погода', icon: '☀️', description: 'Прогноз, сезоны, одежда' },
  { id: 'health', title: 'Здоровье', icon: '🏥', description: 'Болезни, лекарства, врачи' },
  { id: 'family', title: 'Семья', icon: '👨‍👩‍👧', description: 'Близкие, праздники' },
  { id: 'hobbies', title: 'Хобби', icon: '🎨', description: 'Рисование, музыка, спорт' },
  { id: 'technology', title: 'Технологии', icon: '💻', description: 'Компьютеры, интернет' },
  { id: 'education', title: 'Образование', icon: '📚', description: 'Школа, университет' },
  { id: 'time', title: 'Время и Даты', icon: '📅', description: 'Часы, календарь' },
  { id: 'money', title: 'Деньги', icon: '💰', description: 'Банки, покупки' },
  { id: 'nature', title: 'Природа', icon: '🌲', description: 'Животные, растения' },
  { id: 'colors', title: 'Цвета', icon: '🌈', description: 'Окраска, визуал' },
  { id: 'directions', title: 'Направления', icon: '🧭', description: 'Куда, откуда, как' },
  { id: 'body', title: 'Тело', icon: '🦴', description: 'Части тела, чувства' },
  { id: 'emotions', title: 'Эмоции', icon: '😊', description: 'Настроение, чувства' },
  { id: 'clothing', title: 'Одежда', icon: '👕', description: 'Фасоны, размеры' },
  { id: 'transport', title: 'Транспорт', icon: '🚌', description: 'Машины, поезда' },
  { id: 'house', title: 'Дом', icon: '🏠', description: 'Комнаты, мебель' },
  { id: 'pets', title: 'Домашние животные', icon: '🐶', description: 'Кошки, собаки' },
  { id: 'business', title: 'Бизнес', icon: '📈', description: 'Компании, финансы' },
  { id: 'events', title: 'Мероприятия', icon: '🎉', description: 'Праздники, выступления' },
  { id: 'communication', title: 'Связь', icon: '📱', description: 'Телефон, почта' },
  { id: 'internet', title: 'Интернет', icon: '🌐', description: 'Соцсети, онлайн' },
  { id: 'security', title: 'Безопасность', icon: '🛡️', description: 'Правила, риск' },
  { id: 'environment', title: 'Экология', icon: '♻️', description: 'Окружающая среда' },
  { id: 'languages', title: 'Языки', icon: '🗣️', description: 'Перевод, грамматика' },
  { id: 'culture', title: 'Культура', icon: '🎭', description: 'Традиции, искусство' },
]

// User state (без гостевого аккаунта — анонимный пользователь)
const INITIAL_USER = {
  xp: 0,
  level: 1,
  medals: [],
  unlockedThemes: ['travel', 'food', 'work'], // Первые 3 темы открыты по умолчанию
  progress: {}, // { [themeId_diff_lang_lang]: { lastIndex: 0, scores: { [index]: score } } }
}

function App() {
  const { t } = useTranslation()
  const [currentTab, setCurrentTab] = useState('home')
  const [user, setUser] = useState(INITIAL_USER)
  const [selectedTheme, setSelectedTheme] = useState(null)
  const [selectedLanguage, setSelectedLanguage] = useState('ru')
  const [selectedDifficulty, setSelectedDifficulty] = useState('words')
  const [score, setScore] = useState(null)
  const [isRecording, setIsRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState(null)
  const [userAudio, setUserAudio] = useState(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [userFromStorage, setUserFromStorage] = useState(null)

  // Загрузка последней выбранной темы из localStorage
  useEffect(() => {
    const savedTheme = localStorage.getItem('linguaquest_last_theme')
    if (savedTheme && !selectedTheme) {
      try {
        const parsedTheme = JSON.parse(savedTheme)
        setSelectedTheme(parsedTheme)
      } catch (error) {
        console.error('Ошибка загрузки темы:', error)
      }
    }
  }, [])

  // Загрузка данных пользователя из localStorage при запуске и изменениях
  useEffect(() => {
    const loadUser = () => {
      const savedUser = localStorage.getItem('linguaquest_user')
      if (savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser)
          setUser(parsedUser)
          setUserFromStorage(parsedUser)
        } catch (error) {
          console.error('Ошибка загрузки данных пользователя:', error)
        }
      } else {
        setUserFromStorage(null)
      }
    }
    
    loadUser()
    
    // Слушаем изменения в localStorage
    const handleStorageChange = (e) => {
      if (e.key === 'linguaquest_user') {
        loadUser()
      }
    }
    
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  // Обработчик успешной авторизации
  const handleAuthSuccess = (userData) => {
    setUserFromStorage(userData)
    setUser(prev => ({ ...prev, ...userData }))
    setAuthOpen(false)
  }

  // Обработчик выхода из аккаунта
  const handleLogout = () => {
    localStorage.removeItem('linguaquest_user')
    setUserFromStorage(null)
    setUser(INITIAL_USER)
  }

  // Обработчик обновления данных пользователя
  const handleUpdateUser = (updatedUser) => {
    setUser(updatedUser)
    setUserFromStorage(updatedUser)
    localStorage.setItem('linguaquest_user', JSON.stringify(updatedUser))
    
    // Обновляем в массиве пользователей
    const usersData = localStorage.getItem('linguaquest_users')
    if (usersData) {
      const users = JSON.parse(usersData)
      const userIndex = users.findIndex(u => u.email === updatedUser.email)
      if (userIndex !== -1) {
        users[userIndex] = updatedUser
        localStorage.setItem('linguaquest_users', JSON.stringify(users))
      }
    }
  }

  // Сохранение данных пользователя в localStorage — только для авторизованных
  useEffect(() => {
    if (user.email) {
      // Сохраняем текущую сессию
      localStorage.setItem('linguaquest_user', JSON.stringify(user))
      // Обновляем в "базе" пользователей
      const usersData = localStorage.getItem('linguaquest_users')
      if (usersData) {
        const users = JSON.parse(usersData)
        const userIndex = users.findIndex(u => u.email === user.email)
        if (userIndex !== -1) {
          users[userIndex] = user
          localStorage.setItem('linguaquest_users', JSON.stringify(users))
        }
      }
    }
    // Гость: не сохраняем автоматически, прогресс хранится только в памяти
  }, [user])

  // Автоматическое повышение уровня при накоплении XP
  useEffect(() => {
    const newLevel = Math.floor(Math.sqrt(user.xp / 100)) + 1
    if (newLevel !== user.level) {
      setUser(prev => ({ ...prev, level: newLevel }))
    }
  }, [user.xp, user.level])

  // Разблокировка новых тем при достижении уровня
  useEffect(() => {
    const themesToUnlock = Math.min(3 + Math.floor((user.level - 1) / 2), THEMES_DATA.length)
    const unlockedThemeIds = THEMES_DATA.slice(0, themesToUnlock).map(t => t.id)
    
    if (unlockedThemeIds.length > user.unlockedThemes.length) {
      setUser(prev => ({ ...prev, unlockedThemes: unlockedThemeIds }))
    }
  }, [user.level, user.unlockedThemes.length])

  const handlePlayTheme = (theme) => {
    setSelectedTheme(theme)
    localStorage.setItem('linguaquest_last_theme', JSON.stringify(theme))
    setCurrentTab('play')
  }

  const handleScore = (newScore, themeId, difficulty, lang, index) => {
    setScore(newScore)
    
    if (themeId && difficulty && lang && index !== undefined) {
      const progressKey = `${themeId}_${difficulty}_lang_${lang}`
      
      setUser(prev => {
        const prevProgress = prev.progress || {}
        const themeProgress = prevProgress[progressKey] || { lastIndex: index, scores: {} }
        const prevScore = themeProgress.scores[index] || 0
        
        let xpDelta = 0
        if (newScore > prevScore) {
          const getXpForScore = (s) => s >= 8 ? s * 10 : s >= 6 ? s * 5 : 0;
          xpDelta = getXpForScore(newScore) - getXpForScore(prevScore)
        }
        
        const newThemeProgress = {
          ...themeProgress,
          scores: {
            ...themeProgress.scores,
            [index]: Math.max(prevScore, newScore)
          }
        }
        
        return {
          ...prev,
          xp: prev.xp + Math.max(0, xpDelta),
          medals: newScore >= 8 && prevScore < 8 ? [...prev.medals, `gold_${Date.now()}`] : prev.medals,
          progress: {
            ...prevProgress,
            [progressKey]: newThemeProgress
          }
        }
      })
    }
  }

  const handleSaveProgress = (themeId, difficulty, lang, lastIndex) => {
    const progressKey = `${themeId}_${difficulty}_lang_${lang}`
    setUser(prev => {
      const prevProgress = prev.progress || {}
      const themeProgress = prevProgress[progressKey] || { lastIndex: 0, scores: {} }
      
      if (themeProgress.lastIndex === lastIndex) return prev; // no change
      
      return {
        ...prev,
        progress: {
          ...prevProgress,
          [progressKey]: {
            ...themeProgress,
            lastIndex
          }
        }
      }
    })
  }

  const renderContent = () => {
    switch (currentTab) {
      case 'home': return <Home onPlay={() => setCurrentTab('play')} />
      case 'play': return <PlayPage
        languages={['ru', 'en', 'zh']}
        selectedLanguage={selectedLanguage}
        onSelectLanguage={setSelectedLanguage}
        selectedDifficulty={selectedDifficulty}
        onSelectDifficulty={setSelectedDifficulty}
        theme={selectedTheme}
        onScore={handleScore}
        score={score}
        audioUrl={audioUrl}
        userAudio={userAudio}
        setUserAudio={setUserAudio}
        setIsRecordingParent={setIsRecording}
        onChangeTheme={() => setCurrentTab('themes')}
        userProgress={user.progress || {}}
        onSaveProgress={handleSaveProgress}
      />
      case 'themes': return <Themes themes={THEMES_DATA} onPlay={handlePlayTheme} unlockedThemes={user.unlockedThemes} userProgress={user.progress || {}} />
      case 'achievements': return <Achievements user={user} />
      default: return <Home onPlay={() => setCurrentTab('play')} />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
      <nav className="sticky top-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-blue-100 dark:border-gray-700 z-30 transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center cursor-pointer" onClick={() => setCurrentTab('home')}>
              <span className="text-xl sm:text-2xl font-bold text-blue-600 dark:text-blue-400">LinguaQuest</span>
              <span className="ml-2 text-xl sm:text-2xl">🌍</span>
            </div>

            {/* Desktop navigation */}
            <div className="hidden md:flex items-center space-x-4">
              {NAV_ITEMS.map(item => (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    currentTab === item.id
                      ? 'text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/30'
                      : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50 dark:text-gray-300 dark:hover:text-blue-400 dark:hover:bg-blue-900/30'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              {userFromStorage ? (
                <div className="flex items-center space-x-2 ml-4">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-300">XP: {user.xp}</span>
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Уровень: {user.level}</span>
                  <ProfileMenu user={user} onLogout={handleLogout} onUpdateUser={handleUpdateUser} />
                </div>
              ) : (
                <div className="flex items-center space-x-2 ml-4">
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-300">XP: {user.xp}</span>
                  <span className="text-sm font-medium text-gray-600 dark:text-gray-300">Уровень: {user.level}</span>
                  <button 
                    onClick={() => setAuthOpen(true)} 
                    className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors dark:bg-blue-500 dark:hover:bg-blue-600"
                  >
                    Вход
                  </button>
                  <button 
                    onClick={() => setAuthOpen(true)} 
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-md text-sm font-medium hover:bg-gray-200 transition-colors dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
                  >
                    Регистрация
                  </button>
                </div>
              )}
            </div>

            {/* Mobile menu area */}
            <div className="md:hidden flex items-center gap-2">
              {userFromStorage && (
                <ProfileMenu user={user} onLogout={handleLogout} onUpdateUser={handleUpdateUser} />
              )}
              <MobileMenu 
                currentTab={currentTab}
                setCurrentTab={setCurrentTab}
                user={user}
                navItems={NAV_ITEMS}
                onAuthClick={() => setAuthOpen(true)}
                onUserClick={() => setAuthOpen(true)}
                onLogout={handleLogout}
              />
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {renderContent()}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">О проекте</h3>
              <ul className="space-y-2">
                <li><a href="#about" className="text-gray-600 hover:text-blue-600 text-sm">О проекте</a></li>
                <li><a href="#faq" className="text-gray-600 hover:text-blue-600 text-sm">FAQ</a></li>
                <li><a href="#contacts" className="text-gray-600 hover:text-blue-600 text-sm">Контакты</a></li>
                <li><a href="#support" className="text-gray-600 hover:text-blue-600 text-sm">Поддержка</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Настройки</h3>
              <ul className="space-y-2 text-gray-600">
                <li><a href="#settings" className="hover:text-blue-600 text-sm">Настройки профиля</a></li>
                <li><a href="#shop" className="hover:text-blue-600 text-sm">Магазин</a></li>
                <li><a href="#privacy" className="hover:text-blue-600 text-sm">Политика конфидициальности</a></li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Языки</h3>
              <ul className="space-y-2 text-gray-600 text-sm">
                <li>Русский 🇷🇺</li>
                <li>Английский 🇬🇧</li>
                <li>Китайский 🇨🇳</li>
              </ul>
            </div>
            <div>
              <p className="text-gray-500 text-xs sm:text-sm">© 2026 LinguaQuest. AI-powered language trainer.</p>
            </div>
          </div>
        </div>
      </footer>

              <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} onAuthSuccess={handleAuthSuccess} />
    </div>
  )
}

export default App
