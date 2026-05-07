import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { motion } from 'framer-motion'

const HOME_SECTIONS = [
  {
    id: 'about',
    title: 'О тренажёре',
    icon: '🤖',
    content: 'LinguaQuest — это инновационная онлайн-платформа, использующая искусственный интеллект для тренировки навыков разговорной речи. Наш ИИ-модуль анализирует ваше произношение и дает точную оценку в баллах от 0 до 10.',
  },
  {
    id: 'languages',
    title: 'Доступные языки',
    icon: '🌍',
    content: 'Наши пользователи могут тренироваться на трех языках: русский, английский и якутский. Для якутского языка используются записи профессиональных дикторов для эталонного произношения.',
  },
  {
    id: 'rating',
    title: 'Система оценивания',
    icon: '📊',
    content: 'Наша система выставляет баллы: 0-5 — повтори снова, 6-7 — почти хорошо, 8-10 — отлично! При достижении высокого балла вы получаете медали и очки опыта.',
  },
  {
    id: 'examples',
    title: 'Примеры диалогов',
    icon: '💬',
    content: 'Тренируйтесь в реальных ситуациях: аэропорт, ресторан, магазин, работа. Сотни предложений и диалогов по 30 тематическим категориям помогут вам говорить уверенно.',
  },
]

const THEMES_PREVIEW = [
  { id: 'travel', title: 'Путешествия', icon: '✈️' },
  { id: 'food', title: 'Еда', icon: '🍽️' },
  { id: 'work', title: 'Работа', icon: '💼' },
  { id: 'meetings', title: 'Знакомства', icon: '👋' },
  { id: 'shopping', title: 'Покупки', icon: '🛍️' },
  { id: 'health', title: 'Здоровье', icon: '🏥' },
]

export default function Home({ onPlay }) {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState('about')

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-16">
      {/* Hero Section */}
      <div className="text-center space-y-6 py-12">
        <motion.h1 initial={{ y: 20 }} animate={{ y: 0 }} className="text-4xl md:text-6xl font-bold text-gray-900">
          {t('welcome')}
        </motion.h1>
        <motion.p initial={{ y: 20 }} animate={{ y: 0 }} transition={{ delay: 0.1 }} className="text-xl text-gray-600 max-w-2xl mx-auto">
          {t('description')}
        </motion.p>
        <motion.button initial={{ y: 20 }} animate={{ y: 0 }} transition={{ delay: 0.2 }} onClick={onPlay} className="px-8 py-4 bg-blue-600 text-white rounded-xl font-semibold text-lg shadow-lg hover:bg-blue-700 hover:shadow-xl transition-all transform hover:-translate-y-1">
          {t('playButton')} 🎮
        </motion.button>
      </div>

      {/* Map World Section */}
      <section className="py-12">
        <h2 className="text-2xl font-bold text-center mb-8 text-gray-800">Карта мира языков</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {THEMES_PREVIEW.map((theme, index) => (
            <motion.div key={theme.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.05 }} className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl cursor-pointer transform hover:-translate-y-2 transition-all border border-blue-100">
              <div className="text-4xl mb-3">{theme.icon}</div>
              <h3 className="font-semibold text-gray-900 text-center">{theme.title}</h3>
              <div className="mt-2 h-1.5 w-full bg-gray-100 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400" style={{ width: `${Math.random() * 100}%` }} />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features Tabs */}
      <section className="max-w-4xl mx-auto">
        <h2 className="text-2xl font-bold text-center mb-8 text-gray-800">{t('aboutTrainer')}</h2>
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {HOME_SECTIONS.map(section => (
            <button key={section.id} onClick={() => setActiveTab(section.id)} className={`px-6 py-3 rounded-full font-medium transition-all ${activeTab === section.id ? 'bg-blue-600 text-white shadow-md' : 'bg-white text-gray-600 hover:bg-blue-50'}`}>
              {section.icon} {t(section.id)}
            </button>
          ))}
        </div>

        <motion.div key={activeTab} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-3xl p-8 md:p-12 shadow-lg">
          <div className="text-5xl mb-6">{HOME_SECTIONS.find(s => s.id === activeTab)?.icon}</div>
          <h3 className="text-2xl font-bold mb-4 text-gray-900">{HOME_SECTIONS.find(s => s.id === activeTab)?.title}</h3>
          <p className="text-gray-700 text-lg leading-relaxed">{HOME_SECTIONS.find(s => s.id === activeTab)?.content}</p>
        </motion.div>
      </section>

      {/* Examples Section */}
      <section className="py-12">
        <h2 className="text-2xl font-bold text-center mb-8 text-gray-800">{t('examples')}</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl p-8 shadow-md border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">✈️</span>
              <h3 className="font-semibold text-gray-900">Аэропорт</h3>
            </div>
            <div className="space-y-3 text-gray-700">
              <p><strong>Регистрация:</strong> "Где находится регистрация?"</p>
              <p><strong>Багаж:</strong> "Сколько весит мое багажное место?"</p>
              <p><strong>Посадка:</strong> "Куда мне идти для посадки?"</p>
            </div>
          </div>
          <div className="bg-white rounded-2xl p-8 shadow-md border border-gray-100">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">🍽️</span>
              <h3 className="font-semibold text-gray-900">Ресторан</h3>
            </div>
            <div className="space-y-3 text-gray-700">
              <p><strong>Заказ:</strong> "Что вы можете посоветовать?"</p>
              <p><strong>Состав:</strong> "В этом блюде есть орехи?"</p>
              <p><strong>Счет:</strong> "Можно, пожалуйста, счет?"</p>
            </div>
          </div>
        </div>
      </section>
    </motion.div>
  )
}
