import { useState, useRef, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'
import { Mic, Volume2, CheckCircle, AlertCircle } from 'lucide-react'

const LEVELS = [
  { id: 'words', label: 'Слова', icon: '🔤' },
  { id: 'phrases', label: 'Словосочетания', icon: '💡' },
  { id: 'sentences', label: 'Предложения', icon: '📝' },
  { id: 'dialogues', label: 'Диалоги', icon: '💬' },
]

const LANGUAGES = [
  { id: 'ru', label: 'Русский', flag: '🇷🇺' },
  { id: 'en', label: 'Английский', flag: '🇬🇧' },
  { id: 'sah', label: 'Якутский', flag: '🇸äh' },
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
}) {
  const { t } = useTranslation()
  const [isPlaying, setIsPlaying] = useState(false)
  const [isRecording, setIsRecording] = useState(false)
  const [recordingTime, setRecordingTime] = useState(0)
  const [showFeedback, setShowFeedback] = useState(false)
  const [feedbackMessage, setFeedbackMessage] = useState('')

  const recognitionRef = useRef(null)

  // Simulated AI scoring
  const simulateScoring = () => {
    const baseScore = Math.random() * 10
    return Math.round(Math.min(10, Math.max(0, baseScore)))
  }

  const handleRecord = () => {
    setIsRecording(true)
    setIsRecordingParent(true)
    const startTime = Date.now()

    setTimeout(() => {
      setIsRecording(false)
      setIsRecordingParent(false)
      setRecordingTime((Date.now() - startTime) / 1000)
      setUserAudio(`https://example.com/audio/user_${Date.now()}.wav`)

      setTimeout(() => {
        const newScore = simulateScoring()
        onScore(newScore)
        setShowFeedback(true)

        if (newScore <= 5) {
          setFeedbackMessage(t('score0'))
        } else if (newScore <= 7) {
          setFeedbackMessage(t('score6'))
        } else {
          setFeedbackMessage(t('score8'))
        }
      }, 1500)
    }, 3000)
  }

  const handleAudioPlay = () => {
    setIsPlaying(true)
    setTimeout(() => setIsPlaying(false), 5000)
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
        <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-gray-800">{t('selectLanguage')}</h2>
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
                  : 'bg-white text-gray-600 hover:bg-blue-50 border-2 border-transparent hover:border-blue-200'
              }`}
            >
              <span className="text-xl sm:text-2xl">{lang.flag}</span>
              <span className="hidden sm:inline">{lang.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Theme Selection */}
      {theme && (
        <div className="mb-6 sm:mb-8 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-2xl sm:rounded-3xl p-6 sm:p-8 text-white shadow-xl">
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="text-4xl sm:text-5xl md:text-6xl">{theme.icon}</span>
            <div className="flex-1 min-w-0">
              <h2 className="text-xl sm:text-2xl md:text-3xl font-bold truncate">{theme.title}</h2>
              <p className="text-blue-100 text-sm sm:text-base md:text-lg line-clamp-2">{theme.description}</p>
            </div>
          </div>
        </div>
      )}

      {/* Difficulty Selection */}
      <div className="mb-6 sm:mb-8">
        <h2 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4 text-gray-800">{t('selectLevel')}</h2>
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
                  ? 'bg-blue-50 border-2 border-blue-600 shadow-lg'
                  : 'bg-white border border-gray-200 hover:border-blue-300 hover:shadow-md'
              }`}
            >
              <span className="text-3xl sm:text-4xl">{level.icon}</span>
              <span className="font-medium text-gray-900 text-sm sm:text-base text-center">{level.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Interaction Area */}
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl overflow-hidden">
        <div className="p-6 sm:p-8 border-b border-gray-100">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4 sm:mb-6 flex items-center gap-2">
            <Volume2 className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600" />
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
            <span className="text-gray-600 text-sm sm:text-base line-clamp-2">
              Эталонное аудио — {theme?.title} ({selectedDifficulty})
            </span>
          </div>
        </div>

        {/* Recording Section */}
        <div className="p-6 sm:p-8 bg-gray-50">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800 mb-4 sm:mb-6 flex items-center gap-2">
            <Mic className="w-4 h-4 sm:w-5 sm:h-5 text-green-600" />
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

          {recordingTime > 0 && <div className="text-center text-gray-600 mb-4 text-sm sm:text-base">Запись: {recordingTime.toFixed(1)} сек.</div>}

          {/* Score Feedback */}
          <AnimatePresence>
            {showFeedback && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-white rounded-xl sm:rounded-2xl p-4 sm:p-6 border-2 text-center" style={{ borderColor: score >= 8 ? '#22c55e' : score >= 6 ? '#f59e0b' : '#ef4444' }}>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mb-4">
                  <div className={`text-5xl sm:text-6xl ${score >= 8 ? 'text-green-500' : score >= 6 ? 'text-yellow-500' : 'text-red-500'}`}>
                    {score >= 8 ? '🏆' : score >= 6 ? '👍' : '🔄'}
                  </div>
                  <div>
                    <span className="text-3xl sm:text-4xl font-bold block" style={{ color: score >= 8 ? '#22c55e' : score >= 6 ? '#f59e0b' : '#ef4444' }}>
                      {score}/10
                    </span>
                    <span className="text-gray-600 text-xs sm:text-sm block mt-1">{feedbackMessage}</span>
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
