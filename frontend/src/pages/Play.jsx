import { useState, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, Volume2, CheckCircle, AlertCircle } from 'lucide-react'
import { themesContent } from '../data/themesContent'

const LEVELS = [
  { id: 'words', label: 'Слова', icon: '🔤' },
  { id: 'phrases', label: 'Словосочетания', icon: '💡' },
  { id: 'sentences', label: 'Предложения', icon: '📝' },
  { id: 'dialogues', label: 'Диалоги', icon: '💬' },
]

const LANGUAGES = [
  { id: 'ru', label: 'Русский', flag: '/flags/russia.webp' },
  { id: 'en', label: 'Английский', flag: '/flags/uk.webp' },
  { id: 'sah', label: 'Якутский', flag: '/flags/yakutia.png' },
]

// Темы для выбора
const THEMES_LIST = [
  { id: 'travel', title: 'Путешествия', icon: '✈️' },
  { id: 'food', title: 'Еда и Рестораны', icon: '🍽️' },
  { id: 'work', title: 'Работа', icon: '💼' },
  { id: 'meetings', title: 'Знакомства', icon: '👋' },
  { id: 'shopping', title: 'Покупки', icon: '🛍️' },
]

export default function PlayPage({
  languages,
  selectedLanguage,
  onSelectLanguage,
  selectedDifficulty,
  onSelectDifficulty,
  theme,
  onScore,
  score,
  audioUrl,
  userAudio,
  setUserAudio,
  setIsRecordingParent,
  onChangeTheme,
  userProgress,
  onSaveProgress,
}) {
  const { t } = useTranslation()
  const [isPlaying, setIsPlaying] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [showFeedback, setShowFeedback] = useState(false)
  const [feedbackMessage, setFeedbackMessage] = useState('')
  const [currentTheme, setCurrentTheme] = useState(theme || THEMES_LIST[0])
  const [currentContent, setCurrentContent] = useState(null)
  const [currentIndex, setCurrentIndex] = useState(0)

  const recognitionRef = useRef(null)
  const audioRef = useRef(null)

  // Обновляем тему при изменении prop theme
  useEffect(() => {
    if (theme) {
      setCurrentTheme(theme)
    }
  }, [theme])

  // Загружаем контент при изменении темы, языка или уровня
  useEffect(() => {
    if (currentTheme && selectedLanguage && selectedDifficulty) {
      const themeData = themesContent[currentTheme.id]
      if (themeData && themeData[selectedDifficulty]) {
        const content = themeData[selectedDifficulty][selectedLanguage]
        setCurrentContent(content)
        
        const progressKey = `${currentTheme.id}_${selectedDifficulty}_lang_${selectedLanguage}`
        const savedProgress = userProgress?.[progressKey]
        const lastIdx = savedProgress?.lastIndex || 0
        setCurrentIndex(Math.min(lastIdx, content.length - 1))
      }
    }
  }, [currentTheme?.id, selectedLanguage, selectedDifficulty])

  const handleIndexChange = (newIndex) => {
    setCurrentIndex(newIndex)
    if (onSaveProgress) {
      onSaveProgress(currentTheme.id, selectedDifficulty, selectedLanguage, newIndex)
    }
  }

  // Функция для воспроизведения текста через Web Speech API
  const speakText = (text) => {
    if ('speechSynthesis' in window) {
      // Останавливаем предыдущее воспроизведение
      window.speechSynthesis.cancel()
      
      const utterance = new SpeechSynthesisUtterance(text)
      
      // Устанавливаем язык в зависимости от выбранного
      const langMap = {
        'ru': 'ru-RU',
        'en': 'en-US',
        'sah': 'ru-RU' // Для якутского используем русский голос
      }
      utterance.lang = langMap[selectedLanguage] || 'ru-RU'
      utterance.rate = 0.9 // Немного медленнее для лучшего понимания
      
      utterance.onstart = () => setIsPlaying(true)
      utterance.onend = () => setIsPlaying(false)
      utterance.onerror = () => setIsPlaying(false)
      
      window.speechSynthesis.speak(utterance)
    } else {
      alert('Ваш браузер не поддерживает синтез речи')
    }
  }

  // Обновляем handleAudioPlay для воспроизведения текущего контента
  const handleAudioPlay = () => {
    if (!currentContent || currentContent.length === 0) {
      alert('Нет контента для воспроизведения')
      return
    }

    let textToSpeak = ''
    
    if (selectedDifficulty === 'dialogues') {
      // Для диалогов озвучиваем все реплики
      const dialogue = currentContent[currentIndex]
      if (dialogue && dialogue.lines) {
        textToSpeak = dialogue.lines.map(line => `${line.speaker}: ${line.text}`).join('. ')
      }
    } else {
      // Для слов, фраз и предложений
      textToSpeak = currentContent[currentIndex]
    }

    if (textToSpeak) {
      speakText(textToSpeak)
    }
  }

  // Simulated AI scoring
  const simulateScoring = () => {
    const baseScore = Math.random() * 10
    return Math.round(Math.min(10, Math.max(0, baseScore)))
  }

  const handleRecord = () => {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      alert('Ваш браузер не поддерживает распознавание речи. Используйте Chrome или Edge.')
      return
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    const recognition = new SpeechRecognition()

    // Устанавливаем язык распознавания
    const langMap = {
      'ru': 'ru-RU',
      'en': 'en-US',
      'sah': 'ru-RU' // Для якутского используем русский
    }
    recognition.lang = langMap[selectedLanguage] || 'ru-RU'
    recognition.continuous = false
    recognition.interimResults = false

    setIsRecording(true)
    setIsRecordingParent(true)
    const startTime = Date.now()

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript
      const confidence = event.results[0][0].confidence
      
      setIsRecording(false)
      setIsRecordingParent(false)
      setRecordingTime((Date.now() - startTime) / 1000)
      setUserAudio(transcript)

      // Получаем эталонный текст
      let referenceText = ''
      if (selectedDifficulty === 'dialogues') {
        const dialogue = currentContent[currentIndex]
        if (dialogue && dialogue.lines) {
          referenceText = dialogue.lines.map(line => line.text).join(' ')
        }
      } else {
        referenceText = currentContent[currentIndex]
      }

      // Простое сравнение текстов для оценки
      const similarity = calculateSimilarity(transcript, referenceText)
      const newScore = Math.round(similarity * 10)
      
      setTimeout(() => {
        onScore(newScore, currentTheme.id, selectedDifficulty, selectedLanguage, currentIndex)
        setShowFeedback(true)

        if (newScore <= 5) {
          setFeedbackMessage(t('score0'))
        } else if (newScore <= 7) {
          setFeedbackMessage(t('score6'))
        } else {
          setFeedbackMessage(t('score8'))
        }
      }, 500)
    }

    recognition.onerror = (event) => {
      console.error('Ошибка распознавания:', event.error)
      setIsRecording(false)
      setIsRecordingParent(false)
      alert('Ошибка распознавания речи: ' + event.error)
    }

    recognition.onend = () => {
      setIsRecording(false)
      setIsRecordingParent(false)
    }

    recognition.start()
  }

  // Функция для вычисления схожести двух строк со штрафами
  const calculateSimilarity = (str1, str2) => {
    const clean1 = str1.replace(/[.,?!]/g, '').trim().toLowerCase()
    const clean2 = str2.replace(/[.,?!]/g, '').trim().toLowerCase()
    
    if (clean1 === clean2) return 1.0;

    const longer = clean1.length > clean2.length ? clean1 : clean2
    const shorter = clean1.length > clean2.length ? clean2 : clean1
    
    if (longer.length === 0) return 1.0
    
    const editDistance = levenshteinDistance(longer, shorter)
    const rawSimilarity = (longer.length - editDistance) / longer.length
    
    // Penalize short words heavily if not exact match (e.g. water vs waiter)
    if (longer.length <= 6 && editDistance > 0) {
      return Math.max(0, rawSimilarity - 0.3)
    }
    
    // For longer words/phrases, square it to make it stricter
    return Math.pow(rawSimilarity, 1.5)
  }

  // Алгоритм Левенштейна для вычисления расстояния между строками
  const levenshteinDistance = (str1, str2) => {
    const matrix = []

    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i]
    }

    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j
    }

    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1]
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          )
        }
      }
    }

    return matrix[str2.length][str1.length]
  }

  const PlayIcon = () => (
    <svg className="w-8 h-8 fill-current" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M8 5V19L19 12L8 5Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  )

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-4xl mx-auto">
      {/* Language Selection */}
      <div className="mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-gray-800 dark:text-white">{t('selectLanguage')}</h2>
        <div className="flex flex-wrap gap-2 sm:gap-3">
          {LANGUAGES.map(lang => (
            <button
              key={lang.id}
              onClick={() => {
                onSelectLanguage(lang.id)
                setShowFeedback(false)
              }}
              className={`flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-3 rounded-lg sm:rounded-xl font-medium transition-all text-sm sm:text-base ${
                selectedLanguage === lang.id
                  ? 'bg-blue-600 text-white shadow-lg transform scale-105'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-700 border-2 border-transparent hover:border-blue-200 dark:hover:border-blue-500'
              }`}
            >
              <img src={lang.flag} alt={lang.label} className="w-6 h-6 sm:w-8 sm:h-8 object-cover rounded" />
              <span>{lang.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Theme Selection */}
      {currentTheme && (
        <div className="mb-6 sm:mb-8 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-white shadow-xl">
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="text-4xl sm:text-5xl md:text-6xl">{currentTheme.icon}</span>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold truncate">{currentTheme.title}</h2>
              <p className="text-blue-100 text-sm sm:text-base md:text-lg line-clamp-2">{currentTheme.description}</p>
            </div>
            <button
              onClick={onChangeTheme}
              className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
            >
              Сменить тему
            </button>
          </div>
        </div>
      )}

      {/* Difficulty Selection */}
      <div className="mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-gray-800 dark:text-white">{t('selectLevel')}</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
          {LEVELS.map(level => (
            <button
              key={level.id}
              onClick={() => {
                onSelectDifficulty(level.id)
                setShowFeedback(false)
              }}
              className={`p-4 sm:p-6 rounded-xl sm:rounded-2xl flex flex-col items-center gap-2 sm:gap-3 transition-all ${
                selectedDifficulty === level.id
                  ? 'bg-blue-50 dark:bg-blue-900/30 border-2 border-blue-600 shadow-lg'
                  : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-500 hover:shadow-md'
              }`}
            >
              <span className="text-3xl sm:text-4xl">{level.icon}</span>
              <span className="font-medium text-gray-900 dark:text-white text-sm sm:text-base text-center">{level.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Interaction Area */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl sm:rounded-3xl shadow-xl overflow-hidden relative">
        {(() => {
          const progressKey = `${currentTheme?.id}_${selectedDifficulty}_lang_${selectedLanguage}`
          const currentScores = userProgress?.[progressKey]?.scores || {}
          const isCompleted = currentScores[currentIndex] >= 6
          
          if (isCompleted) {
            return (
              <div className="absolute top-4 right-4 bg-green-100 dark:bg-green-900/30 text-green-800 dark:text-green-400 text-xs sm:text-sm px-3 py-1.5 rounded-full flex items-center gap-1.5 font-medium border border-green-200 dark:border-green-800 shadow-sm z-10">
                <CheckCircle className="w-3.5 h-3.5 sm:w-4 sm:h-4" /> Пройдено
              </div>
            )
          }
          return null
        })()}

        <div className="p-6 sm:p-8 border-b border-gray-100 dark:border-gray-700">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-white mb-4 sm:mb-6 flex items-center gap-2">
            <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400" />
            {t('playAudio')}
          </h2>
          <div className="flex items-center gap-3 sm:gap-4">
            <button onClick={handleAudioPlay} className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-blue-600 flex items-center justify-center text-white shadow-lg hover:bg-blue-700 transition-all hover:scale-110 flex-shrink-0">
              {isPlaying ? (
                <div className="flex gap-1">
                  <div className="w-1 h-4 sm:h-6 bg-white rounded-full animate-pulse" />
                  <div className="w-1 h-6 sm:h-8 bg-white rounded-full animate-pulse delay-75" />
                  <div className="w-1 h-4 sm:h-6 bg-white rounded-full animate-pulse delay-150" />
                </div>
              ) : (
                <PlayIcon />
              )}
            </button>
            <div className="flex-1">
              {currentContent && currentContent.length > 0 ? (
                selectedDifficulty === 'dialogues' ? (
                  <div className="space-y-2">
                    {currentContent[currentIndex]?.lines?.map((line, idx) => (
                      <div key={idx} className="text-gray-800 dark:text-gray-200">
                        <span className="font-semibold">{line.speaker}:</span> {line.text}
                      </div>
                    )) || <span className="text-gray-600 dark:text-gray-300">Нет данных</span>}
                  </div>
                ) : (
                  <span className="text-gray-800 dark:text-gray-200 text-lg sm:text-xl font-medium">
                    {typeof currentContent[currentIndex] === 'string' 
                      ? currentContent[currentIndex] 
                      : 'Нет данных'}
                  </span>
                )
              ) : (
                <span className="text-gray-600 dark:text-gray-300 text-sm sm:text-base">
                  {currentTheme?.title} — {LEVELS.find(l => l.id === selectedDifficulty)?.label}
                </span>
              )}
            </div>
            {currentContent && currentContent.length > 0 && (
              <div className="flex gap-2">
                <button
                  onClick={() => handleIndexChange(Math.max(0, currentIndex - 1))}
                  disabled={currentIndex === 0}
                  className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm disabled:opacity-50"
                >
                  ←
                </button>
                <span className="text-gray-600 dark:text-gray-400 text-sm self-center">
                  {currentIndex + 1} / {currentContent.length}
                </span>
                <button
                  onClick={() => handleIndexChange(Math.min(currentContent.length - 1, currentIndex + 1))}
                  disabled={currentIndex === currentContent.length - 1}
                  className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm disabled:opacity-50"
                >
                  →
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Recording Section */}
        <div className="p-6 sm:p-8 bg-gray-50 dark:bg-gray-900">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-white mb-4 sm:mb-6 flex items-center gap-2">
            <Mic className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 dark:text-green-400" />
            {isRecording ? t('recording') : t('record')}
          </h2>

          <div className="flex items-center justify-center py-6 sm:py-8">
            <button onClick={handleRecord} disabled={isRecording} className={`relative group ${isRecording ? 'animate-pulse' : 'hover:scale-105'}`}>
              <div className={`absolute inset-0 rounded-full ${isRecording ? 'bg-red-500/20' : 'bg-green-500/20'} animate-ping`} />
              <div className={`relative w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center shadow-lg ${isRecording ? 'bg-red-600' : 'bg-green-600'}`}>
                <Mic className="w-8 h-8 sm:w-10 sm:h-10 text-white" />
              </div>
            </button>
          </div>

          {recordingTime > 0 && <div className="text-center text-gray-600 dark:text-gray-400 mb-4 text-sm sm:text-base">Запись: {recordingTime.toFixed(1)} сек.</div>}

          {/* Распознанный текст */}
          {userAudio && typeof userAudio === 'string' && (
            <div className="mb-4 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg">
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Вы сказали:</p>
              <p className="text-lg font-medium text-gray-900 dark:text-white">{userAudio}</p>
            </div>
          )}

          {/* Score Feedback */}
          <AnimatePresence>
            {showFeedback && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 border-2 text-center" style={{ borderColor: score >= 8 ? '#22c55e' : score >= 6 ? '#f59e0b' : '#ef4444' }}>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-4">
                  <div className={`text-5xl sm:text-6xl ${score >= 8 ? 'text-green-500' : score >= 6 ? 'text-yellow-500' : 'text-red-500'}`}>
                    {score >= 8 ? '🏆' : score >= 6 ? '👍' : '🔄'}
                  </div>
                  <div>
                    <span className="text-3xl sm:text-4xl font-bold block" style={{ color: score >= 8 ? '#22c55e' : score >= 6 ? '#f59e0b' : '#ef4444' }}>
                      {score}/10
                    </span>
                    <span className="text-gray-600 dark:text-gray-400 text-xs sm:text-sm block mt-1">{feedbackMessage}</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sample Content */}
        <div className="p-6 sm:p-8">
          <h3 className="font-semibold text-gray-900 mb-3 sm:mb-4 text-sm sm:text-base">Примеры для уровня: {selectedDifficulty}</h3>
          <div className="space-y-2 sm:space-y-3">
            {theme && (
              <>
                <div className="bg-blue-50 rounded-lg p-3 sm:p-4 flex items-start gap-2 sm:gap-3">
                  <span className="text-lg sm:text-xl flex-shrink-0">🗣️</span>
                  <p className="text-gray-700 text-sm sm:text-base">
                    <span className="font-medium text-blue-900">Эталон:</span>
                    {theme.id === 'travel'
                      ? ' Аэропорт, билет, посадка'
                      : ' Заказать еду, счёт, блюдо'}
                  </p>
                </div>
                <div className="bg-gray-50 rounded-lg p-3 sm:p-4 flex items-start gap-2 sm:gap-3">
                  <span className="text-lg sm:text-xl flex-shrink-0">📝</span>
                  <p className="text-gray-700 text-sm sm:text-base">Слушайте, повторите и сравните с эталоном</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
