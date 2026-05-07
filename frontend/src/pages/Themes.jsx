import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Lock, Unlock, Check } from 'lucide-react'

export default function Themes({ themes, onPlay }) {
  const { t } = useTranslation()

  // Simulate unlocked themes (first 10 unlocked, rest locked)
  const unlockedCount = 10

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-7xl mx-auto">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">{t('themeTitle')}</h1>
        <p className="text-xl text-gray-600">{t('themePlaceholder')}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
        {themes.map((theme, index) => {
          const isUnlocked = index < unlockedCount

          return (
            <motion.div key={theme.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }}>
              <div onClick={() => isUnlocked && onPlay(theme)} className={`relative group cursor-pointer ${isUnlocked ? 'bg-white hover:shadow-xl transform hover:-translate-y-2' : 'opacity-70 bg-gray-100 cursor-not-allowed'} rounded-2xl p-6 shadow-lg border transition-all`}>
                {/* Progress bar on unlocked themes */}
                {isUnlocked && <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-t-2xl" />}

                <div className="text-5xl mb-4">{theme.icon}</div>
                <h3 className="text-lg font-bold text-gray-900 mb-2">{theme.title}</h3>
                <p className="text-sm text-gray-600 mb-4">{theme.description}</p>

                {/* Unlock icon for locked themes */}
                {!isUnlocked && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-2xl">
                    <Lock className="w-10 h-10 text-gray-400" />
                  </div>
                )}

                {/* Progress indicator */}
                {isUnlocked && (
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-gray-500 mb-2">
                      <span>Прогресс</span>
                      <span>{Math.floor(Math.random() * 100)}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full" style={{ width: `${Math.floor(Math.random() * 100)}%` }} />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Locked themes info */}
      {unlockedCount < themes.length && (
        <div className="mt-12 text-center">
          <p className="text-gray-500 mb-4">Доступно {unlockedCount} из {themes.length} тем. Продолжайте тренироваться, чтобы открыть новые категории!</p>
          <div className="grid grid-cols-3 md:grid-cols-6 gap-4 max-w-2xl mx-auto">
            {themes.slice(unlockedCount, unlockedCount + 6).map(theme => (
              <div key={theme.id} className="bg-gray-50 rounded-xl p-4">
                <Lock className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                <p className="text-sm text-gray-600">{theme.title}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </motion.div>
  )
}
