import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import Home from './pages/Home'
import PlayPage from './pages/Play'
import Themes from './pages/Themes'
import Achievements from './pages/Achievements'
import MobileMenu from './components/MobileMenu'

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

// User state
const INITIAL_USER = {
  xp: 0,
  level: 1,
  medals: [],
  themes: {},
  name: 'Гость',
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

  const handlePlayTheme = (theme) => {
    setSelectedTheme(theme)
    setCurrentTab('play')
  }

  const handleScore = (newScore) => {
    setScore(newScore)
    if (newScore >= 6) {
      const xpGain = newScore * 10
      setUser(prev => ({
        ...prev,
        xp: prev.xp + xpGain,
        medals: newScore >= 8 ? [...prev.medals, `gold_${Date.now()}`] : prev.medals,
      }))
    }
  }

  const renderContent = () => {
    switch (currentTab) {
      case 'home': return <Home onPlay={() => setCurrentTab('play')} />
      case 'play': return <PlayPage
        languages={['ru', 'en', 'sah']}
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
        setIsRecording={setIsRecording}
      />
      case 'themes': return <Themes themes={THEMES_DATA} onPlay={handlePlayTheme} />
      case 'achievements': return <Achievements user={user} />
      default: return <Home onPlay={() => setCurrentTab('play')} />
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      <nav className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-blue-100 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center cursor-pointer" onClick={() => setCurrentTab('home')}>
              <span className="text-xl sm:text-2xl font-bold text-blue-600">LinguaQuest</span>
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
                      ? 'text-blue-600 bg-blue-50'
                      : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
              <div className="flex items-center space-x-2 ml-4">
                <span className="text-sm font-medium text-gray-600">XP: {user.xp}</span>
                <span className="text-sm font-medium text-gray-600">Уровень: {user.level}</span>
              </div>
            </div>

            {/* Mobile menu */}
            <MobileMenu 
              currentTab={currentTab}
              setCurrentTab={setCurrentTab}
              user={user}
              navItems={NAV_ITEMS}
            />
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
                <li>Якутский 🇸ах</li>
              </ul>
            </div>
            <div>
              <p className="text-gray-500 text-xs sm:text-sm">© 2026 LinguaQuest. AI-powered language trainer.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
