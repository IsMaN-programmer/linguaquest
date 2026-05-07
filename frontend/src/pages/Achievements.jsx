import { motion } from 'framer-motion'
import { useTranslation } from 'react-i18next'
import { Trophy, Star, Medal, Award } from 'lucide-react'

export default function Achievements({ user }) {
  const { t } = useTranslation()

  const LEVELS = [
    { id: 'novice', name: t('novice'), xp: 0, icon: '👶', color: 'text-gray-500' },
    { id: 'student', name: t('student'), xp: 100, icon: '📖', color: 'text-green-500' },
    { id: 'scholar', name: t('scholar'), xp: 500, icon: '🎓', color: 'text-blue-500' },
    { id: 'expert', name: t('expert'), xp: 1000, icon: '🧠', color: 'text-purple-500' },
    { id: 'master', name: t('master'), xp: 5000, icon: '🏆', color: 'text-yellow-500' },
  ]

  // Current level based on XP
  const currentLevelIndex = LEVELS.findIndex((l, i) => user.xp >= l.xp && (i === LEVELS.length - 1 || user.xp < LEVELS[i + 1].xp))
  const currentLevel = LEVELS[Math.max(0, currentLevelIndex)]
  const nextLevel = LEVELS[Math.min(LEVELS.length - 1, currentLevelIndex + 1)]
  const xpProgress = nextLevel ? ((user.xp - nextLevel.xp) / 1000) * 100 : 100

  // Sample leaderboard
  const leaderboard = [
    { id: 1, name: 'Анна', country: 'RU', xp: 5200, avatar: '👩🏻‍🎓' },
    { id: 2, name: 'Максим', country: 'RU', xp: 4850, avatar: '👨🏻‍🎓' },
    { id: 3, name: 'Елена', country: 'UA', xp: 4500, avatar: '👩🏻' },
    { id: 4, name: 'John', country: 'US', xp: 4200, avatar: '👨🏻' },
    { id: 5, name: 'Игорь', country: 'RU', xp: 3900, avatar: '👨🏻' },
  ]

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="max-w-7xl mx-auto">
      <h1 className="text-4xl font-bold text-gray-900 mb-8 flex items-center gap-3">
        <Award className="w-10 h-10 text-yellow-500" />
        {t('achievementsTitle')}
      </h1>

      {/* Progress Section */}
      <div className="grid md:grid-cols-3 gap-8 mb-12">
        {/* Level Card */}
        <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-3xl p-8 text-white shadow-xl">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            <Star className="w-6 h-6" />
            {t('levels')}
          </h2>
          <div className="text-6xl font-bold mb-4">{currentLevel.icon}</div>
          <div className="text-3xl font-bold">{currentLevel.name}</div>
          <div className="mt-4 text-blue-200">
            {user.xp} / {nextLevel ? nextLevel.xp : 5000} {t('xp')}
          </div>
          <div className="mt-6">
            <div className="flex justify-between text-sm mb-2 text-blue-200">
              <span>Прогресс</span>
              <span>{Math.min(100, Math.round(xpProgress))}%</span>
            </div>
            <div className="h-3 bg-blue-400/30 rounded-full overflow-hidden">
              <div className="h-full bg-white/80 rounded-full" style={{ width: `${xpProgress}%` }} />
            </div>
          </div>
        </div>

        {/* Medals Card */}
        <div className="bg-white rounded-3xl p-8 shadow-lg border border-gray-100">
          <h2 className="text-2xl font-bold mb-4 text-gray-900 flex items-center gap-2">
            <Medal className="w-6 h-6 text-yellow-500" />
            {t('medals')}
          </h2>
          {user.medals.length > 0 ? (
            <div className="grid grid-cols-4 gap-4">
              {user.medals.map((medal, index) => (
                <motion.div key={index} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: index * 0.1 }} className="flex flex-col items-center">
                  <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mb-2 shadow-sm">
                    <Medal className="w-8 h-8 text-yellow-600" />
                  </div>
                  <span className="text-sm text-gray-600">Бесплатно</span>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Trophy className="w-10 h-10" />
              </div>
              <p>Пока нет медалей</p>
              <p className="text-sm text-center mt-2 text-gray-500">Пройдите темы и получите баллы 8+, чтобы заработать медали!</p>
            </div>
          )}
        </div>

        {/* XP Summary */}
        <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl p-8 border border-green-100">
          <h2 className="text-2xl font-bold mb-4 text-green-900 flex items-center gap-2">
            <Star className="w-6 h-6 text-green-600" />
            {t('xp')}
          </h2>
          <div className="text-5xl font-bold text-green-600 mb-2">{user.xp}</div>
          <div className="text-green-800">Очки накоплены за выполнение заданий, достижения уровней и отличное произношение</div>
        </div>
      </div>

      {/* Leaderboard */}
      <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden">
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-8 py-6">
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <Trophy className="w-6 h-6" />
            {t('leaderboard')}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Место</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Игрок</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">XP</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-600">Страна</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {leaderboard.map((player, index) => (
                <tr key={player.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className={`font-bold ${index === 0 ? 'text-yellow-500' : index === 1 ? 'text-gray-400' : index === 2 ? 'text-orange-400' : 'text-gray-600'}`}>
                      #{player.id}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{player.avatar}</span>
                      <span className="font-medium text-gray-900">{player.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-900">{player.xp}</td>
                  <td className="px-6 py-4">
                    <span className="text-2xl">{player.country === 'RU' ? '🇷🇺' : player.country === 'UA' ? '🇺🇦' : '🇺🇸'}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </motion.div>
  )
}
