import { useState, useEffect, useMemo } from 'react'
import Home from './pages/Home'
import PlayPage from './pages/Play'
import Themes from './pages/Themes'
import Achievements from './pages/Achievements'
import Subscription from './pages/Subscription'
import About from './pages/About'
import FAQ from './pages/FAQ'
import Contacts from './pages/Contacts'
import Privacy from './pages/Privacy'
import MobileMenu from './components/MobileMenu'
import AuthModal from './components/AuthModal'
import ProfileMenu from './components/ProfileMenu'
import Footer from './components/Footer'
import {
  FREE_THEME_COUNT,
  ensureDeviceTrialLockLocal,
  applyDeviceTrialToSubscription,
  getOrCreateDeviceId,
  setDeviceTrialLockLocal,
  ensureSubscription,
  getSubscriptionStatus,
  getAccessibleThemeIds,
} from './utils/subscription'
import {
  lockDeviceTrial,
  syncAccountSubscription,
  createSubscriptionPayment,
  getSubscriptionPaymentStatus,
} from './utils/subscriptionApi'

// Navigation tabs
const NAV_ITEMS = [
  { id: 'home', label: 'Главная' },
  { id: 'play', label: 'Play' },
  { id: 'themes', label: 'Темы' },
  { id: 'achievements', label: 'Достижения' },
  { id: 'subscription', label: 'Подписка' },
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

const DEFAULT_UNLOCKED_THEME_IDS = THEMES_DATA.slice(0, FREE_THEME_COUNT).map(theme => theme.id)
const PENDING_PAYMENT_KEY = 'linguaquest_pending_payment'

const createInitialUser = () => {
  const trialLock = ensureDeviceTrialLockLocal()
  return {
    xp: 0,
    level: 1,
    medals: [],
    unlockedThemes: DEFAULT_UNLOCKED_THEME_IDS,
    progress: {},
    subscription: applyDeviceTrialToSubscription(undefined, trialLock),
  }
}

const areThemeListsEqual = (a = [], b = []) => (
  a.length === b.length && a.every((themeId, index) => themeId === b[index])
)

const normalizeUserData = (rawUser = {}) => {
  const trialLock = ensureDeviceTrialLockLocal()
  const subscription = applyDeviceTrialToSubscription(ensureSubscription(rawUser.subscription), trialLock)
  const status = getSubscriptionStatus(subscription)

  return {
    ...createInitialUser(),
    ...rawUser,
    medals: Array.isArray(rawUser.medals) ? rawUser.medals : [],
    progress: rawUser.progress && typeof rawUser.progress === 'object' ? rawUser.progress : {},
    subscription,
    unlockedThemes: getAccessibleThemeIds(THEMES_DATA, status),
  }
}

function App() {
  const [currentTab, setCurrentTab] = useState('home')
  const [user, setUser] = useState(createInitialUser)
  const [selectedTheme, setSelectedTheme] = useState(null)
  const [selectedLanguage, setSelectedLanguage] = useState('ru')
  const [selectedDifficulty, setSelectedDifficulty] = useState('words')
  const [score, setScore] = useState(null)
  const [isRecording, setIsRecording] = useState(false)
  const [audioUrl, setAudioUrl] = useState(null)
  const [userAudio, setUserAudio] = useState(null)
  const [authOpen, setAuthOpen] = useState(false)
  const [authDefaultTab, setAuthDefaultTab] = useState('login')
  const [isPaymentPending, setIsPaymentPending] = useState(false)
  const [subscriptionsApiUnavailable, setSubscriptionsApiUnavailable] = useState(false)
  const [userFromStorage, setUserFromStorage] = useState(null)
  const deviceId = useMemo(() => getOrCreateDeviceId(), [])
  const subscriptionStatus = useMemo(() => getSubscriptionStatus(user.subscription), [user.subscription])

  const openAuthModal = (tab = 'login') => {
    setAuthDefaultTab(tab)
    setAuthOpen(true)
  }

  const syncUserWithServer = async (rawUser = {}) => {
    const normalizedLocalUser = normalizeUserData(rawUser)
    if (!normalizedLocalUser.email || subscriptionsApiUnavailable) {
      return normalizedLocalUser
    }

    try {
      const response = await syncAccountSubscription({
        email: normalizedLocalUser.email,
        deviceId,
        subscription: normalizedLocalUser.subscription,
      })
      return normalizeUserData({
        ...normalizedLocalUser,
        subscription: response.subscription,
      })
    } catch (error) {
      if (error?.status === 404) {
        setSubscriptionsApiUnavailable(true)
        console.warn('API /api/subscriptions пока недоступен. Проверьте перезапуск backend.')
        return normalizedLocalUser
      }
      console.error('Ошибка синхронизации с сервером:', error)
      return normalizedLocalUser
    }
  }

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
    const loadUser = async () => {
      const savedUser = localStorage.getItem('linguaquest_user')
      if (savedUser) {
        try {
          const parsedUser = JSON.parse(savedUser)
          const normalizedUser = await syncUserWithServer(parsedUser)
          setUser(normalizedUser)
          setUserFromStorage(normalizedUser)
          localStorage.setItem('linguaquest_user', JSON.stringify(normalizedUser))
        } catch (error) {
          console.error('Ошибка загрузки данных пользователя:', error)
          setUser(createInitialUser())
          setUserFromStorage(null)
        }
      } else {
        const guestData = localStorage.getItem('linguaquest_guest_user')
        if (guestData) {
          try {
            const parsedGuest = JSON.parse(guestData)
            const normalizedGuest = normalizeUserData(parsedGuest)
            setUser(normalizedGuest)
            localStorage.setItem('linguaquest_guest_user', JSON.stringify(normalizedGuest))
          } catch (error) {
            console.error('Ошибка загрузки гостевого профиля:', error)
            setUser(createInitialUser())
          }
        } else {
          const initialGuest = createInitialUser()
          setUser(initialGuest)
          localStorage.setItem('linguaquest_guest_user', JSON.stringify(initialGuest))
        }
        setUserFromStorage(null)
      }
    }
    
    loadUser().catch((error) => {
      console.error('Ошибка загрузки пользователя:', error)
    })
    
    // Слушаем изменения в localStorage
    const handleStorageChange = (e) => {
      if (e.key === 'linguaquest_user') {
        loadUser().catch((error) => {
          console.error('Ошибка обновления данных пользователя:', error)
        })
      }
    }
    
    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [deviceId, subscriptionsApiUnavailable])

  // Синхронизация trial-статуса устройства с backend
  useEffect(() => {
    if (subscriptionsApiUnavailable) return

    let isCancelled = false

    const syncDeviceTrial = async () => {
      try {
        const trialLock = await lockDeviceTrial(deviceId)
        setDeviceTrialLockLocal(trialLock)
        if (!isCancelled) {
          setUser(prev => normalizeUserData(prev))
        }
      } catch (error) {
        if (error?.status === 404) {
          if (!isCancelled) {
            setSubscriptionsApiUnavailable(true)
            console.warn('API /api/subscriptions/trial-lock вернул 404. Перезапустите backend.')
          }
          return
        }
        console.error('Ошибка синхронизации trial устройства:', error)
      }
    }

    syncDeviceTrial()
    return () => {
      isCancelled = true
    }
  }, [deviceId, subscriptionsApiUnavailable])

  // Обработчик успешной авторизации
  const handleAuthSuccess = async (userData) => {
    const normalizedUser = await syncUserWithServer(userData)
    setUserFromStorage(normalizedUser)
    setUser(normalizedUser)
    localStorage.setItem('linguaquest_user', JSON.stringify(normalizedUser))
    localStorage.removeItem('linguaquest_guest_user')
    setAuthOpen(false)
  }

  // Обработчик выхода из аккаунта
  const handleLogout = () => {
    localStorage.removeItem('linguaquest_user')
    setUserFromStorage(null)
    const guestData = localStorage.getItem('linguaquest_guest_user')
    if (guestData) {
      try {
        setUser(normalizeUserData(JSON.parse(guestData)))
        return
      } catch (error) {
        console.error('Ошибка восстановления гостевого профиля:', error)
      }
    }
    const initialGuest = createInitialUser()
    setUser(initialGuest)
    localStorage.setItem('linguaquest_guest_user', JSON.stringify(initialGuest))
  }

  // Обработчик обновления данных пользователя
  const handleUpdateUser = (updatedUser) => {
    const normalizedUser = normalizeUserData(updatedUser)
    setUser(normalizedUser)
    if (normalizedUser.email) {
      setUserFromStorage(normalizedUser)
      localStorage.setItem('linguaquest_user', JSON.stringify(normalizedUser))
    } else {
      localStorage.setItem('linguaquest_guest_user', JSON.stringify(normalizedUser))
    }
    
    // Обновляем в массиве пользователей
    const usersData = localStorage.getItem('linguaquest_users')
    if (usersData && normalizedUser.email) {
      const users = JSON.parse(usersData)
      const userIndex = users.findIndex(u => String(u.email || '').toLowerCase() === normalizedUser.email)
      if (userIndex !== -1) {
        users[userIndex] = normalizedUser
        localStorage.setItem('linguaquest_users', JSON.stringify(users))
      }
    }
  }

  // Сохранение данных пользователя в localStorage — только для авторизованных
  useEffect(() => {
    if (user.email) {
      localStorage.setItem('linguaquest_user', JSON.stringify(user))
      const usersData = localStorage.getItem('linguaquest_users')
      if (usersData) {
        const users = JSON.parse(usersData)
        const userIndex = users.findIndex(u => String(u.email || '').toLowerCase() === user.email)
        if (userIndex !== -1) {
          users[userIndex] = user
          localStorage.setItem('linguaquest_users', JSON.stringify(users))
        }
      }
    } else {
      localStorage.setItem('linguaquest_guest_user', JSON.stringify(user))
    }
  }, [user])

  // Автоматическое повышение уровня: каждые 5000 XP = новый уровень
  useEffect(() => {
    const newLevel = Math.floor(user.xp / 5000) + 1
    if (newLevel !== user.level) {
      setUser(prev => ({ ...prev, level: newLevel }))
    }
  }, [user.xp, user.level])

  // Доступ к темам зависит от тарифа: Pro = все темы, демо/бесплатно = 3 темы
  useEffect(() => {
    const accessibleThemeIds = getAccessibleThemeIds(THEMES_DATA, subscriptionStatus)
    if (!areThemeListsEqual(accessibleThemeIds, user.unlockedThemes)) {
      setUser(prev => ({ ...prev, unlockedThemes: accessibleThemeIds }))
    }

    if (selectedTheme && !accessibleThemeIds.includes(selectedTheme.id)) {
      const fallbackTheme = THEMES_DATA.find(theme => accessibleThemeIds.includes(theme.id)) || null
      setSelectedTheme(fallbackTheme)
    }
  }, [subscriptionStatus.tier, subscriptionStatus.proEndsAt, user.unlockedThemes, selectedTheme])

  const handlePlayTheme = (theme) => {
    setSelectedTheme(theme)
    localStorage.setItem('linguaquest_last_theme', JSON.stringify(theme))
    setCurrentTab('play')
  }

  // XP за оценку: 9-10 → 50xp, 7-8 → 25xp, 5-6 → 10xp, <5 → 0xp
  const getXpForScore = (s) => {
    if (s >= 9) return 50
    if (s >= 7) return 25
    if (s >= 5) return 10
    return 0
  }

  const handleScore = (newScore, themeId, difficulty, lang, index) => {
    if (typeof newScore !== 'number' || Number.isNaN(newScore)) {
      setScore(null)
      return
    }

    setScore(newScore)
    
    if (themeId && difficulty && lang && index !== undefined) {
      const progressKey = `${themeId}_${difficulty}_lang_${lang}`
      
      setUser(prev => {
        const prevProgress = prev.progress || {}
        const themeProgress = prevProgress[progressKey] || { lastIndex: index, scores: {} }
        const prevScore = themeProgress.scores[index] || 0
        
        // Начисляем только разницу (если улучшили результат)
        let xpDelta = 0
        if (newScore > prevScore) {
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
          medals: newScore >= 9 && prevScore < 9 ? [...prev.medals, `gold_${Date.now()}`] : prev.medals,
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

  const navigate = (tab) => {
    setCurrentTab(tab)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubscribe = async (planId) => {
    if (!user.email) {
      navigate('subscription')
      openAuthModal('register')
      return
    }

    try {
      setIsPaymentPending(true)
      const payment = await createSubscriptionPayment({
        email: user.email,
        planId,
        deviceId,
        returnUrl: window.location.origin,
      })

      if (!payment.confirmationUrl) {
        throw new Error('Не удалось получить ссылку оплаты YooKassa')
      }

      localStorage.setItem(PENDING_PAYMENT_KEY, JSON.stringify({
        paymentId: payment.paymentId,
        email: user.email,
        deviceId,
      }))

      window.location.href = payment.confirmationUrl
    } catch (error) {
      console.error('Ошибка старта оплаты:', error)
      alert(error.message || 'Не удалось начать оплату подписки')
      setIsPaymentPending(false)
    }
  }

  // Проверяем статус платежа после возврата из YooKassa
  useEffect(() => {
    const pendingRaw = localStorage.getItem(PENDING_PAYMENT_KEY)
    if (!pendingRaw || !user.email) return

    let pendingPayment = null
    try {
      pendingPayment = JSON.parse(pendingRaw)
    } catch (error) {
      console.error('Ошибка чтения pending payment:', error)
      localStorage.removeItem(PENDING_PAYMENT_KEY)
      return
    }

    if (!pendingPayment?.paymentId || pendingPayment.email !== user.email) {
      return
    }

    let isCancelled = false
    const checkPayment = async () => {
      try {
        setIsPaymentPending(true)
        const paymentStatus = await getSubscriptionPaymentStatus({
          paymentId: pendingPayment.paymentId,
          email: user.email,
          deviceId,
        })

        if (isCancelled) return

        if (paymentStatus.status === 'succeeded' && paymentStatus.subscription) {
          localStorage.removeItem(PENDING_PAYMENT_KEY)
          handleUpdateUser({ ...user, subscription: paymentStatus.subscription })
          navigate('play')
          alert('Оплата прошла успешно. Подписка Pro активирована.')
        } else if (paymentStatus.status === 'canceled') {
          localStorage.removeItem(PENDING_PAYMENT_KEY)
          alert('Платеж отменен.')
        }
      } catch (error) {
        console.error('Ошибка проверки платежа:', error)
      } finally {
        if (!isCancelled) {
          setIsPaymentPending(false)
        }
      }
    }

    checkPayment()
    return () => {
      isCancelled = true
    }
  }, [user.email, deviceId])

  const renderContent = () => {
    switch (currentTab) {
      case 'home': return <Home onPlay={() => navigate('play')} />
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
        onChangeTheme={() => navigate('themes')}
        userProgress={user.progress || {}}
        onSaveProgress={handleSaveProgress}
        canUsePremiumVoices={subscriptionStatus.canUsePremiumVoices}
        canUseAIScoring={subscriptionStatus.canUseAIScoring}
        subscriptionStatus={subscriptionStatus}
        onOpenSubscription={() => navigate('subscription')}
      />
      case 'themes': return <Themes
        themes={THEMES_DATA}
        onPlay={handlePlayTheme}
        unlockedThemes={user.unlockedThemes}
        userProgress={user.progress || {}}
        subscriptionStatus={subscriptionStatus}
        onOpenSubscription={() => navigate('subscription')}
      />
      case 'achievements': return <Achievements user={user} />
      case 'subscription': return <Subscription
        subscriptionStatus={subscriptionStatus}
        onSubscribe={handleSubscribe}
        isAuthenticated={Boolean(user.email)}
        isPaymentPending={isPaymentPending}
      />
      case 'about': return <About onNavigate={navigate} />
      case 'faq': return <FAQ onNavigate={navigate} />
      case 'contacts': return <Contacts onNavigate={navigate} />
      case 'privacy': return <Privacy onNavigate={navigate} />
      default: return <Home onPlay={() => navigate('play')} />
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
                    onClick={() => openAuthModal('login')} 
                    className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors dark:bg-blue-500 dark:hover:bg-blue-600"
                  >
                    Вход
                  </button>
                  <button 
                    onClick={() => openAuthModal('register')} 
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
                onAuthClick={() => openAuthModal('login')}
                onUserClick={() => openAuthModal('login')}
                onLogout={handleLogout}
              />
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        {renderContent()}
      </main>

      <Footer onNavigate={navigate} />

              <AuthModal
                isOpen={authOpen}
                defaultTab={authDefaultTab}
                onClose={() => setAuthOpen(false)}
                onAuthSuccess={handleAuthSuccess}
              />
    </div>
  )
}

export default App
