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
  { id: 'zh', label: 'Китайский', flag: '/flags/china.svg' },
]

// Темы для выбора
const THEMES_LIST = [
  { id: 'travel', title: 'Путешествия', icon: '✈️' },
  { id: 'food', title: 'Еда и Рестораны', icon: '🍽️' },
  { id: 'work', title: 'Работа', icon: '💼' },
  { id: 'meetings', title: 'Знакомства', icon: '👋' },
  { id: 'shopping', title: 'Покупки', icon: '🛍️' },
]

// Маппинг id языка → BCP-47 (вынесен на уровень модуля)
const LANG_CODE_MAP = {
  'ru': 'ru-RU',
  'en': 'en-US',
  'zh': 'zh-CN',
}

// Извлечь языковой префикс из BCP-47 кода (обрабатывает en-US, en_US, en, и т.д.)
const getLangPrefix = (langCode) => {
  return (langCode || '').toLowerCase().split(/[-_]/)[0]
}

// Известные женские имена голосов (Microsoft, Google, Apple)
const FEMALE_NAMES = [
  // Русские
  'irina', 'milena', 'maria', 'ирина', 'милена', 'мария', 'svetlana', 'светлана', 'dariya', 'дария',
  // Английские
  'zira', 'jenny', 'aria', 'sara', 'susan', 'linda', 'catherine', 'hazel',
  'samantha', 'karen', 'moira', 'tessa', 'fiona', 'victoria', 'kate', 'serena',
  'emily', 'salli', 'joanna', 'kendra', 'kimberly', 'ivy', 'ruth', 'danielle',
  // Китайские
  'huihui', 'yaoyao', 'xiaoxiao', 'xiaoyi', 'xiaochen', 'xiaomo',
  'xiaoxuan', 'xiaorui', 'xiaohan', 'xiaoqiu', 'xiaomeng', 'xiaoshuang',
  'lili', 'tingting', 'meijia', 'sin-ji', 'sinji',
  // Общие ключевые слова
  'female', 'girl', 'woman',
]

// Известные мужские имена голосов
const MALE_NAMES = [
  // Русские
  'pavel', 'dmitri', 'dmitry', 'павел', 'дмитрий', 'filipp', 'филипп',
  // Английские
  'david', 'mark', 'james', 'john', 'richard', 'george', 'daniel', 'alex',
  'guy', 'eric', 'fred', 'brian', 'sean', 'ryan', 'matthew', 'stephen',
  'tom', 'rishi', 'aaron', 'christopher', 'gregory', 'steffan',
  // Китайские
  'kangkang', 'yunxi', 'yunyang', 'yunjian', 'yunze', 'yundeng', 'yunfeng', 'yunhao',
  // Общие ключевые слова
  'male', 'boy', 'man',
]

// Определить пол голоса по имени
const getVoiceGender = (voiceName) => {
  const lower = voiceName.toLowerCase()
  // Сначала проверяем по базе известных имён
  if (FEMALE_NAMES.some(n => lower.includes(n))) return 'female'
  if (MALE_NAMES.some(n => lower.includes(n))) return 'male'
  // Google-голоса без имени (напр. "Google русский") — обычно женские
  if (lower.startsWith('google ')) return 'female'
  return 'unknown'
}

// Фильтр голосов по языку с дедупликацией и фолбэком
const filterVoicesByLang = (allVoices, langId) => {
  const prefix = getLangPrefix(LANG_CODE_MAP[langId] || langId)
  let filtered = allVoices.filter(v => getLangPrefix(v.lang) === prefix)
  if (filtered.length === 0) filtered = allVoices
  
  // Дедупликация по очищенному имени (убираем одинаковые голоса)
  const seen = new Set()
  return filtered.filter(v => {
    const key = v.name.replace(/Microsoft |Google |Apple /gi, '').trim().toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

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
  canUsePremiumVoices,
  canUseAIScoring,
  subscriptionStatus,
  onOpenSubscription,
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
  const [dialogLineIndex, setDialogLineIndex] = useState(0)
  const [dialogLineScores, setDialogLineScores] = useState({})
  const [voices, setVoices] = useState([])
  const [selectedVoiceName, setSelectedVoiceName] = useState('')
  const selectedVoiceNameRef = useRef('')

  useEffect(() => {
    const loadVoices = () => {
      const raw = window.speechSynthesis.getVoices()
      if (raw.length > 0) {
        // Дедупликация по voiceURI
        const unique = Array.from(new Map(raw.map(v => [v.voiceURI, v])).values())
        setVoices(unique)
      }
    }

    loadVoices()
    window.speechSynthesis.onvoiceschanged = loadVoices

    // Мобильные браузеры: голоса могут загрузиться с задержкой, повторяем попытку
    let retries = 0
    const maxRetries = 15 // 15 x 200ms = 3 сек
    const retryInterval = setInterval(() => {
      retries++
      const raw = window.speechSynthesis.getVoices()
      if (raw.length > 0) {
        const unique = Array.from(new Map(raw.map(v => [v.voiceURI, v])).values())
        setVoices(unique)
        clearInterval(retryInterval)
      } else if (retries >= maxRetries) {
        clearInterval(retryInterval)
      }
    }, 200)

    return () => clearInterval(retryInterval)
  }, [])

  // Сбрасываем выбранный голос при смене языка
  useEffect(() => {
    setSelectedVoiceName('')
    selectedVoiceNameRef.current = ''
  }, [selectedLanguage])

  // В демо после окончания триала оставляем только механический голос
  useEffect(() => {
    if (!canUsePremiumVoices && selectedVoiceName) {
      setSelectedVoiceName('')
      selectedVoiceNameRef.current = ''
    }
  }, [canUsePremiumVoices, selectedVoiceName])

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
        setDialogLineIndex(0)
        setDialogLineScores({})
        const progressKey = `${currentTheme.id}_${selectedDifficulty}_lang_${selectedLanguage}`
        const savedProgress = userProgress?.[progressKey]
        const lastIdx = savedProgress?.lastIndex || 0
        setCurrentIndex(Math.min(lastIdx, content.length - 1))
      }
    }
  }, [currentTheme?.id, selectedLanguage, selectedDifficulty])

  const handleIndexChange = (newIndex) => {
    setCurrentIndex(newIndex)
    setDialogLineIndex(0)
    setDialogLineScores({})
    setShowFeedback(false)
    setUserAudio(null)
    if (onSaveProgress) {
      onSaveProgress(currentTheme.id, selectedDifficulty, selectedLanguage, newIndex)
    }
  }

  // Функция для воспроизведения текста через Web Speech API
  const speakText = (text) => {
    if (!('speechSynthesis' in window)) {
      alert('Ваш браузер не поддерживает синтез речи')
      return
    }

    window.speechSynthesis.cancel()

    // Задержка после cancel() — мобильным браузерам нужно время
    setTimeout(() => {
      const utterance = new SpeechSynthesisUtterance(text)
      
      // Читаем актуальное имя голоса из ref
      const voiceName = selectedVoiceNameRef.current
      
      if (voiceName) {
        const allVoices = window.speechSynthesis.getVoices()
        // Ищем по name (основной) и по voiceURI (запасной)
        const voice = allVoices.find(v => v.name === voiceName) ||
                      allVoices.find(v => v.voiceURI === voiceName)
        if (voice) {
          // voice ПЕРВЫМ, lang из самого голоса
          utterance.voice = voice
          utterance.lang = voice.lang
        } else {
          utterance.lang = LANG_CODE_MAP[selectedLanguage] || 'ru-RU'
        }
      } else {
        utterance.lang = LANG_CODE_MAP[selectedLanguage] || 'ru-RU'
      }

      utterance.rate = 0.9
      utterance.onstart = () => setIsPlaying(true)
      utterance.onend = () => setIsPlaying(false)
      utterance.onerror = () => setIsPlaying(false)

      window.speechSynthesis.speak(utterance)
    }, 100)
  }

  // Воспроизведение текущего контента
  const handleAudioPlay = () => {
    if (!currentContent || currentContent.length === 0) return
    let textToSpeak = ''
    if (selectedDifficulty === 'dialogues') {
      const dialogue = currentContent[currentIndex]
      if (dialogue?.lines) {
        // Озвучиваем только текущую строку диалога
        textToSpeak = dialogue.lines[dialogLineIndex]?.text || ''
      }
    } else {
      textToSpeak = currentContent[currentIndex]
    }
    if (textToSpeak) speakText(textToSpeak)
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
      'zh': 'zh-CN' // Для китайского используем китайский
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
        referenceText = dialogue?.lines?.[dialogLineIndex]?.text || ''
      } else {
        referenceText = currentContent[currentIndex]
      }

      const similarity = calculateSimilarity(transcript, referenceText)
      const newScore = Math.round(similarity * 10)
      
      if (!canUseAIScoring) {
        setTimeout(() => {
          onScore(null)
          setShowFeedback(true)
          setFeedbackMessage('Демо безлимит закончился. Оценка ИИ доступна в Pro.')
        }, 500)
        return
      }

      setTimeout(() => {
        onScore(newScore, currentTheme.id, selectedDifficulty, selectedLanguage, currentIndex)
        setShowFeedback(true)
        if (newScore <= 5) setFeedbackMessage(t('score0'))
        else if (newScore <= 7) setFeedbackMessage(t('score6'))
        else setFeedbackMessage(t('score8'))

        // Сохраняем оценку текущей строки диалога
        if (selectedDifficulty === 'dialogues') {
          setDialogLineScores(prev => ({ ...prev, [dialogLineIndex]: newScore }))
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
      {subscriptionStatus?.isTrialExpired && !subscriptionStatus?.isProActive && (
        <div className="mb-5 rounded-xl border border-amber-200 bg-amber-50 dark:bg-amber-900/20 dark:border-amber-700 px-4 py-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <p className="text-sm sm:text-base text-amber-800 dark:text-amber-200">
              Демо безлимит закончился: доступен только механический голос и отключена оценка ИИ.
            </p>
            <button
              onClick={onOpenSubscription}
              className="px-4 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition-colors"
            >
              Оформить Pro
            </button>
          </div>
        </div>
      )}

      {/* Language Selection */}
      <div className="mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-gray-800 dark:text-white">{t('selectLanguage')}</h2>
        <div className="grid grid-cols-3 sm:flex sm:flex-wrap gap-2 sm:gap-3">
          {LANGUAGES.map(lang => (
            <button
              key={lang.id}
              onClick={() => {
                onSelectLanguage(lang.id)
                setShowFeedback(false)
              }}
              className={`flex flex-col sm:flex-row items-center justify-center gap-1.5 sm:gap-2 p-2 sm:px-5 sm:py-3 rounded-xl font-medium transition-all duration-300 text-[11px] sm:text-base leading-tight ${
                selectedLanguage === lang.id
                  ? 'bg-blue-600 text-white shadow-lg transform scale-105'
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-700 border-2 border-transparent hover:border-blue-200 dark:hover:border-blue-500 hover:shadow-md'
              }`}
            >
              <img src={lang.flag} alt={lang.label} className="w-7 h-7 sm:w-8 sm:h-8 object-cover rounded shadow-sm" />
              <span className="text-center truncate w-full">{lang.label}</span>
            </button>
          ))}
        </div>

        {(() => {
          const filteredVoices = canUsePremiumVoices ? filterVoicesByLang(voices, selectedLanguage) : []
          const isLoading = voices.length === 0
          
          return (
            <div className="mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
              <div className="flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                    <svg className="w-5 h-5 text-blue-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                    </svg>
                    <span className="text-sm font-semibold tracking-wide uppercase text-gray-500 dark:text-gray-400">
                      Голос диктора
                    </span>
                  </div>

                  <div className="relative flex-1 w-full max-w-sm group">
                    <div className="absolute -inset-0.5 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-xl blur opacity-20 group-hover:opacity-40 transition duration-300"></div>
                    <div className="relative flex items-center bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-500 transition-colors shadow-sm overflow-hidden">
                      <div className="px-4 py-2 bg-gray-50 dark:bg-gray-900/50 border-r border-gray-200 dark:border-gray-700 flex items-center justify-center">
                        <span className="text-lg">🗣️</span>
                      </div>
                      <select
                        value={selectedVoiceName}
                        disabled={!canUsePremiumVoices}
                        onChange={(e) => {
                          const name = e.target.value
                          setSelectedVoiceName(name)
                          selectedVoiceNameRef.current = name
                        }}
                        className={`appearance-none w-full bg-transparent px-4 py-2.5 text-sm font-medium outline-none focus:ring-0 ${
                          canUsePremiumVoices
                            ? 'text-gray-700 dark:text-gray-200 cursor-pointer'
                            : 'text-gray-400 dark:text-gray-500 cursor-not-allowed'
                        }`}
                      >
                        <option value="">
                          {!canUsePremiumVoices
                            ? '🔒 Только механический голос (демо)'
                            : isLoading
                              ? '⏳ Загрузка голосов...'
                              : '✨ Автоматический голос'}
                        </option>
                        {filteredVoices.map(v => {
                          const gender = getVoiceGender(v.name)
                          const icon = gender === 'female' ? '👩' : gender === 'male' ? '👨' : '🎤'
                          const cleanName = v.name.replace(/Microsoft |Google |Apple /gi, '').trim()
                          return (
                            <option key={v.name} value={v.name}>
                              {icon} {cleanName}
                            </option>
                          )
                        })}
                      </select>
                      <div className="absolute right-3 pointer-events-none text-gray-400 group-hover:text-blue-500 transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })()}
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

        <div className="p-4 sm:p-8 border-b border-gray-100 dark:border-gray-700">
          {selectedDifficulty === 'dialogues' && currentContent?.length > 0 ? (
            // ===== ДИАЛОГ: пошаговый режим =====
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                  <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400" />
                  Диалог
                </h2>
              </div>

              {/* Все строки диалога */}
              <div className="space-y-2 mb-4">
                {currentContent[currentIndex]?.lines?.map((line, idx) => {
                  const isCurrentLine = idx === dialogLineIndex
                  const isDone = idx < dialogLineIndex
                  const lineScore = dialogLineScores[idx]
                  return (
                    <div key={idx} className={`p-3 rounded-xl border-2 transition-all ${
                      isCurrentLine
                        ? 'bg-blue-50 dark:bg-blue-900/40 border-blue-400 dark:border-blue-500 shadow-sm'
                        : isDone
                          ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800 opacity-80'
                          : 'bg-gray-50 dark:bg-gray-800/60 border-transparent opacity-50'
                    }`}>
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-gray-900 dark:text-white">{line.speaker}</span>
                          {isCurrentLine && (
                            <span className="text-[10px] px-2 py-0.5 bg-blue-600 text-white rounded-full font-bold uppercase tracking-wider animate-pulse">
                              Сейчас
                            </span>
                          )}
                          {isDone && (
                            <span className="text-[10px] px-2 py-0.5 bg-green-500 text-white rounded-full font-bold">
                              ✓
                            </span>
                          )}
                        </div>
                        {isDone && lineScore !== undefined && (
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                            lineScore >= 8 ? 'bg-green-100 text-green-700' : lineScore >= 6 ? 'bg-yellow-100 text-yellow-700' : 'bg-red-100 text-red-700'
                          }`}>{lineScore}/10</span>
                        )}
                      </div>
                      <p className={`text-sm sm:text-base mt-1 ${
                        isCurrentLine ? 'text-blue-900 dark:text-blue-100 font-medium' :
                        isDone ? 'text-gray-500 dark:text-gray-400' : 'text-gray-400 dark:text-gray-600'
                      }`}>{line.text}</p>
                      {selectedLanguage !== 'ru' && (
                        <p className={`text-xs sm:text-sm italic mt-0.5 ${
                          isCurrentLine ? 'text-blue-700/80 dark:text-blue-300/80 font-medium' :
                          isDone ? 'text-gray-400 dark:text-gray-500' : 'text-gray-400/60 dark:text-gray-600/60'
                        }`}>
                          {themesContent[currentTheme?.id]?.[selectedDifficulty]?.['ru']?.[currentIndex]?.lines?.[idx]?.text}
                        </p>
                      )}
                      {/* Кнопка прослушать — только для текущей строки */}
                      {isCurrentLine && (
                        <button onClick={handleAudioPlay} className="mt-2 flex items-center gap-1.5 text-xs text-blue-600 dark:text-blue-400 hover:underline">
                          {isPlaying ? (
                            <span className="flex gap-0.5">
                              <span className="w-0.5 h-3 bg-blue-500 rounded animate-pulse"/>
                              <span className="w-0.5 h-4 bg-blue-500 rounded animate-pulse delay-75"/>
                              <span className="w-0.5 h-3 bg-blue-500 rounded animate-pulse delay-150"/>
                            </span>
                          ) : (
                            <Volume2 className="w-3.5 h-3.5" />
                          )}
                          Прослушать
                        </button>
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Кнопка следующей строки после оценки */}
              {showFeedback && selectedDifficulty === 'dialogues' && (() => {
                const lines = currentContent[currentIndex]?.lines || []
                const hasNext = dialogLineIndex < lines.length - 1
                return hasNext ? (
                  <button
                    onClick={() => { setDialogLineIndex(i => i + 1); setShowFeedback(false); setUserAudio(null) }}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors mb-3"
                  >
                    Следующая реплика →
                  </button>
                ) : null
              })()}

              {/* Навигация по диалогам — снизу */}
              <div className="flex items-center justify-center gap-3 pt-2 border-t border-gray-100 dark:border-gray-700">
                <button
                  onClick={() => handleIndexChange(Math.max(0, currentIndex - 1))}
                  disabled={currentIndex === 0}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-medium disabled:opacity-40 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >← Назад</button>
                <span className="text-gray-500 dark:text-gray-400 text-sm font-medium">
                  {currentIndex + 1} / {currentContent.length}
                </span>
                <button
                  onClick={() => handleIndexChange(Math.min(currentContent.length - 1, currentIndex + 1))}
                  disabled={currentIndex === currentContent.length - 1}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl text-sm font-medium disabled:opacity-40 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >Вперёд →</button>
              </div>
            </div>
          ) : (
            // ===== ОБЫЧНЫЙ РЕЖИМ (слова / фразы / предложения) =====
            <div>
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
                 <div className="flex-1 flex flex-col gap-0.5">
                  {currentContent && currentContent.length > 0 ? (
                    <>
                      <span className="text-gray-800 dark:text-gray-200 text-lg sm:text-xl font-semibold leading-tight">
                        {typeof currentContent[currentIndex] === 'string' ? currentContent[currentIndex] : 'Нет данных'}
                      </span>
                      {selectedLanguage !== 'ru' && (
                        <span className="text-gray-500 dark:text-gray-400 text-sm sm:text-base italic font-medium leading-tight">
                          {themesContent[currentTheme?.id]?.[selectedDifficulty]?.['ru']?.[currentIndex]}
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-gray-600 dark:text-gray-300 text-sm sm:text-base">
                      {currentTheme?.title} — {LEVELS.find(l => l.id === selectedDifficulty)?.label}
                    </span>
                  )}
                </div>
                {currentContent && currentContent.length > 0 && (
                  <div className="flex gap-2">
                    <button onClick={() => handleIndexChange(Math.max(0, currentIndex - 1))} disabled={currentIndex === 0} className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm disabled:opacity-50">←</button>
                    <span className="text-gray-600 dark:text-gray-400 text-sm self-center">{currentIndex + 1} / {currentContent.length}</span>
                    <button onClick={() => handleIndexChange(Math.min(currentContent.length - 1, currentIndex + 1))} disabled={currentIndex === currentContent.length - 1} className="px-3 py-1 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm disabled:opacity-50">→</button>
                  </div>
                )}
              </div>
            </div>
          )}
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
              canUseAIScoring && typeof score === 'number' ? (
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
              ) : (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 border-2 border-amber-300 text-center">
                  <div className="flex items-center justify-center gap-2 text-amber-700 dark:text-amber-300 mb-2">
                    <AlertCircle className="w-5 h-5" />
                    <span className="font-semibold">Оценка ИИ недоступна</span>
                  </div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">{feedbackMessage}</p>
                </motion.div>
              )
            )}
          </AnimatePresence>
        </div>

        {/* Sample Content */}
        <div className="p-6 sm:p-8 dark:border-t dark:border-gray-700">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-3 sm:mb-4 text-sm sm:text-base">Примеры для уровня: {selectedDifficulty}</h3>
          <div className="space-y-2 sm:space-y-3">
            {theme && (
              <>
                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-3 sm:p-4 flex items-start gap-2 sm:gap-3">
                  <span className="text-lg sm:text-xl flex-shrink-0">🗣️</span>
                  <p className="text-gray-700 dark:text-gray-300 text-sm sm:text-base">
                    <span className="font-medium text-blue-900 dark:text-blue-300">Эталон:</span>
                    {theme.id === 'travel'
                      ? ' Аэропорт, билет, посадка'
                      : ' Заказать еду, счёт, блюдо'}
                  </p>
                </div>
                <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 sm:p-4 flex items-start gap-2 sm:gap-3 border dark:border-gray-700">
                  <span className="text-lg sm:text-xl flex-shrink-0">📝</span>
                  <p className="text-gray-700 dark:text-gray-300 text-sm sm:text-base">Слушайте, повторите и сравните с эталоном</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  )
}
