import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Lock, Unlock, Check } from 'lucide-react'
import { themesContent } from '../data/themesContent'

export default function Themes({ themes, onPlay, unlockedThemes = [], userProgress = {} }) {
  const { t } = useTranslation()

  const getThemeProgress = (themeId) => {
    if (!themesContent[themeId]) return 0;
    
    let totalItems = 0;
    let completedItems = 0;
    
    ['words', 'phrases', 'sentences', 'dialogues'].forEach(diff => {
      ['ru', 'en', 'zh'].forEach(lang => {
        const items = themesContent[themeId]?.[diff]?.[lang];
        if (items) {
          totalItems += items.length;
          
          const progressKey = `${themeId}_${diff}_lang_${lang}`;
          const scores = userProgress[progressKey]?.scores || {};
          
          for (let i = 0; i < items.length; i++) {
            if (scores[i] >= 6) completedItems++;
          }
        }
      });
    });
    
    if (totalItems === 0) return 0;
    return Math.round((completedItems / totalItems) * 100);
  }

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-7xl mx-auto">
      <div className="text-center mb-8 sm:mb-12 px-4">
        <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3 sm:mb-4">{t('themeTitle')}</h1>
        <p className="text-base sm:text-lg md:text-xl text-gray-600 dark:text-gray-300">{t('themePlaceholder')}</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4 md:gap-6">
        {themes.map((theme, index) => {
          const isUnlocked = unlockedThemes.includes(theme.id)
          const requiredLevel = Math.floor(index / 2) + 1
          const progressPercentage = isUnlocked ? getThemeProgress(theme.id) : 0

          return (
            <motion.div key={theme.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.03 }}>
              <div onClick={() => isUnlocked && onPlay(theme)} className={`relative group cursor-pointer h-full flex flex-col ${isUnlocked ? 'bg-white dark:bg-gray-800 hover:shadow-xl transform hover:-translate-y-2' : 'opacity-70 bg-gray-100 dark:bg-gray-700 cursor-not-allowed'} rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg border dark:border-gray-600 transition-all`}>
                {/* Progress bar on unlocked themes */}
                {isUnlocked && <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-t-xl sm:rounded-t-2xl" />}

                <div className="text-3xl sm:text-4xl md:text-5xl mb-3 sm:mb-4 text-center">{theme.icon}</div>
                <h3 className="text-sm sm:text-base md:text-lg font-bold text-gray-900 dark:text-white mb-1 sm:mb-2 text-center min-h-[2.5rem] flex items-center justify-center">{theme.title}</h3>
                <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 mb-3 sm:mb-4 text-center min-h-[2.5rem] flex items-center justify-center">{theme.description}</p>

                {/* Unlock icon for locked themes */}
                {!isUnlocked && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/90 dark:bg-gray-800/90 rounded-xl sm:rounded-2xl">
                    <Lock className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400 mb-2" />
                    <span className="text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-300">Уровень {requiredLevel}</span>
                  </div>
                )}

                {/* Progress indicator - показываем только если есть прогресс */}
                {isUnlocked && (
                  <div className="mt-auto pt-3 sm:pt-4">
                    <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mb-1 sm:mb-2">
                      <span>Прогресс</span>
                      <span>{progressPercentage}%</span>
                    </div>
                    <div className="h-1.5 sm:h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400 rounded-full transition-all duration-500" style={{ width: `${progressPercentage}%` }} />
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>

      {/* Locked themes info */}
      {unlockedThemes.length < themes.length && (
        <div className="mt-8 sm:mt-12 text-center px-4">
          <p className="text-sm sm:text-base text-gray-500 dark:text-gray-400 mb-4">Доступно {unlockedThemes.length} из {themes.length} тем. Продолжайте тренироваться, чтобы открыть новые категории!</p>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-3 sm:gap-4 max-w-2xl mx-auto">
            {themes.filter(t => !unlockedThemes.includes(t.id)).slice(0, 6).map((theme, idx) => {
              const themeIndex = themes.findIndex(t => t.id === theme.id)
              const requiredLevel = Math.floor(themeIndex / 2) + 1
              return (
                <div key={theme.id} className="bg-gray-50 dark:bg-gray-800 rounded-lg sm:rounded-xl p-3 sm:p-4">
                  <Lock className="w-6 h-6 sm:w-8 sm:h-8 mx-auto text-gray-400 mb-2" />
                  <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-1">{theme.title}</p>
                  <p className="text-xs text-gray-400">Уровень {requiredLevel}</p>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </motion.div>
  )
}
