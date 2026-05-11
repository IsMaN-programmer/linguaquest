import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { motion, AnimatePresence } from 'framer-motion'

const THEMES_PREVIEW = [
  { id: 'travel', title: 'Путешествия', icon: '✈️', progress: 78 },
  { id: 'food', title: 'Еда', icon: '🍽️', progress: 65 },
  { id: 'work', title: 'Работа', icon: '💼', progress: 52 },
  { id: 'meetings', title: 'Знакомства', icon: '👋', progress: 88 },
  { id: 'shopping', title: 'Покупки', icon: '🛍️', progress: 43 },
  { id: 'health', title: 'Здоровье', icon: '🏥', progress: 71 },
]

const TABS = [
  { id: 'about', label: 'О тренажёре', icon: '🤖' },
  { id: 'languages', label: 'Языки', icon: '🌍' },
  { id: 'rating', label: 'Оценивание', icon: '📊' },
  { id: 'examples', label: 'Примеры', icon: '💬' },
]

function TabAbout() {
  const features = [
    { icon: '🎙️', title: 'Анализ произношения', desc: 'ИИ слушает вас и мгновенно оценивает каждый звук, интонацию и ритм речи с точностью до сотых балла.' },
    { icon: '📈', title: 'Прогресс в реальном времени', desc: 'Наблюдайте за своим ростом на интерактивных графиках. Система фиксирует каждую тренировку и строит кривую улучшений.' },
    { icon: '🏆', title: 'Геймификация', desc: 'Зарабатывайте медали, очки опыта и поднимайтесь в мировом рейтинге. Учёба превращается в увлекательную игру.' },
    { icon: '🗺️', title: '30 тематических категорий', desc: 'От аэропорта до деловых переговоров — сотни реальных диалогов охватывают все жизненные ситуации.' },
    { icon: '🔄', title: 'Адаптивная сложность', desc: 'Алгоритм автоматически подбирает задания под ваш уровень: начинающий, средний или продвинутый.' },
    { icon: '📱', title: 'Работает везде', desc: 'Тренируйтесь с телефона, планшета или компьютера. Прогресс синхронизируется между всеми устройствами.' },
  ]
  return (
    <div className="space-y-8">
      <div className="text-center space-y-3">
        <div className="text-5xl">🤖</div>
        <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">О тренажёре LinguaQuest</h3>
        <p className="text-gray-600 dark:text-gray-300 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
          LinguaQuest — это инновационная онлайн-платформа, использующая искусственный интеллект
          для тренировки навыков разговорной речи. Наш ИИ-модуль анализирует ваше произношение
          и даёт точную оценку в баллах от 0 до 10 по нескольким критериям.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.07 }}
            className="bg-white dark:bg-gray-800 rounded-2xl p-5 sm:p-6 shadow-md border border-blue-50 dark:border-gray-700 hover:shadow-lg hover:-translate-y-1 transition-all"
          >
            <div className="text-3xl mb-3">{f.icon}</div>
            <h4 className="font-bold text-gray-900 dark:text-white mb-2 text-base sm:text-lg">{f.title}</h4>
            <p className="text-gray-600 dark:text-gray-300 text-sm sm:text-base leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </div>
      <div className="bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl p-6 sm:p-8 text-white text-center space-y-2">
        <p className="text-lg sm:text-xl font-semibold">Более 10 000 пользователей уже тренируются на LinguaQuest</p>
        <p className="text-blue-100 text-sm sm:text-base">Присоединяйтесь и начните говорить уверенно уже сегодня!</p>
      </div>
    </div>
  )
}

function TabLanguages() {
  const langs = [
    {
      flag: '🇷🇺', name: 'Русский', level: 'Родной / B1–C2',
      color: 'from-red-500 to-red-400',
      desc: 'Богатая коллекция диалогов для носителей и изучающих. Охватывает разговорную, деловую и литературную речь.',
      stats: [{ label: 'Диалогов', val: '500+' }, { label: 'Категорий', val: '30' }, { label: 'Уровней', val: '5' }],
    },
    {
      flag: '🇬🇧', name: 'Английский', level: 'A1–C2',
      color: 'from-blue-600 to-blue-500',
      desc: 'Британский и американский варианты. Тренируйте акцент, интонацию и беглость по стандартам IELTS/TOEFL.',
      stats: [{ label: 'Диалогов', val: '800+' }, { label: 'Категорий', val: '30' }, { label: 'Уровней', val: '6' }],
    },
    {
      flag: '🇨🇳', name: 'Китайский', level: 'Носитель / Изучающий',
      color: 'from-emerald-600 to-emerald-500',
      desc: 'Уникальный модуль с записями профессиональных дикторов-носителей китайского языка для эталонного произношения.',
      stats: [{ label: 'Диалогов', val: '200+' }, { label: 'Категорий', val: '15' }, { label: 'Уровней', val: '3' }],
    },
  ]
  return (
    <div className="space-y-8">
      <div className="text-center space-y-3">
        <div className="text-5xl">🌍</div>
        <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Доступные языки</h3>
        <p className="text-gray-600 dark:text-gray-300 text-base sm:text-lg max-w-2xl mx-auto">
          Три языка с профессиональными записями, адаптивными уровнями и сотнями реальных диалогов.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6">
        {langs.map((lang, i) => (
          <motion.div
            key={lang.name}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.1 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all"
          >
            <div className={`bg-gradient-to-r ${lang.color} p-5 text-white`}>
              <div className="text-4xl mb-2">{lang.flag}</div>
              <h4 className="text-xl font-bold">{lang.name}</h4>
              <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full">{lang.level}</span>
            </div>
            <div className="p-5 space-y-4">
              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed">{lang.desc}</p>
              <div className="grid grid-cols-3 gap-2">
                {lang.stats.map(s => (
                  <div key={s.label} className="text-center">
                    <div className="font-bold text-gray-900 dark:text-white text-lg">{s.val}</div>
                    <div className="text-gray-500 dark:text-gray-400 text-xs">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/50 rounded-2xl p-5 sm:p-6 flex gap-4 items-start">
        <span className="text-2xl">🔮</span>
        <div>
          <p className="font-semibold text-amber-800 dark:text-amber-400 mb-1">Скоро: новые языки</p>
          <p className="text-amber-700 dark:text-amber-300 text-sm sm:text-base">В разработке — якутский, немецкий, французский и испанский. Следите за обновлениями!</p>
        </div>
      </div>
    </div>
  )
}

function TabRating() {
  const grades = [
    { range: '0 – 4', label: 'Нужно повторить', color: 'bg-red-100 text-red-700 border-red-200', bar: 'bg-red-400', width: '40%', icon: '🔴', tip: 'Не расстраивайтесь — послушайте эталон ещё раз и попробуйте снова.' },
    { range: '5 – 6', label: 'Почти хорошо', color: 'bg-yellow-100 text-yellow-700 border-yellow-200', bar: 'bg-yellow-400', width: '60%', icon: '🟡', tip: 'Хорошее начало! Обратите внимание на интонацию и ударение.' },
    { range: '7 – 8', label: 'Хорошо', color: 'bg-blue-100 text-blue-700 border-blue-200', bar: 'bg-blue-400', width: '78%', icon: '🔵', tip: 'Отличный результат! Продолжайте в том же духе.' },
    { range: '9 – 10', label: 'Отлично!', color: 'bg-green-100 text-green-700 border-green-200', bar: 'bg-green-500', width: '100%', icon: '🟢', tip: 'Превосходно! Вы получаете медаль и бонусные очки опыта.' },
  ]
  const criteria = [
    { icon: '🎯', name: 'Точность фонем', desc: 'Насколько правильно вы произносите каждый звук.' },
    { icon: '🎵', name: 'Интонация', desc: 'Правильные подъёмы и спуски голоса в предложении.' },
    { icon: '⏱️', name: 'Темп речи', desc: 'Соответствие скорости речи эталонному диктору.' },
    { icon: '🔗', name: 'Беглость', desc: 'Плавность соединения слов и отсутствие пауз.' },
  ]
  return (
    <div className="space-y-8">
      <div className="text-center space-y-3">
        <div className="text-5xl">📊</div>
        <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Система оценивания</h3>
        <p className="text-gray-600 dark:text-gray-300 text-base sm:text-lg max-w-2xl mx-auto">
          Баллы от 0 до 10 выставляются мгновенно по четырём критериям. Чем выше балл — тем больше наград!
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {grades.map((g, i) => (
          <motion.div
            key={g.range}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.08 }}
            className={`rounded-2xl border p-5 ${g.color.replace('bg-', 'bg-opacity-90 bg-')} dark:bg-opacity-20`}
          >
            <div className="flex items-center gap-3 mb-3">
              <span className="text-2xl">{g.icon}</span>
              <div>
                <span className="font-bold text-lg">{g.range}</span>
                <span className="ml-2 font-medium">{g.label}</span>
              </div>
            </div>
            <div className="h-2 bg-white/60 dark:bg-gray-800/50 rounded-full mb-3 overflow-hidden">
              <div className={`h-full rounded-full ${g.bar}`} style={{ width: g.width }} />
            </div>
            <p className="text-sm opacity-80">{g.tip}</p>
          </motion.div>
        ))}
      </div>
      <div>
        <h4 className="font-bold text-gray-800 dark:text-white text-lg mb-4 text-center">Критерии оценивания</h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {criteria.map((c, i) => (
            <motion.div
              key={c.name}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.07 }}
              className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-md border border-gray-100 dark:border-gray-700 text-center"
            >
              <div className="text-3xl mb-2">{c.icon}</div>
              <h5 className="font-semibold text-gray-900 dark:text-white mb-1 text-sm sm:text-base">{c.name}</h5>
              <p className="text-gray-500 dark:text-gray-400 text-xs sm:text-sm">{c.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
      <div className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20 border border-purple-100 dark:border-purple-800/50 rounded-2xl p-5 sm:p-6">
        <h4 className="font-bold text-purple-800 dark:text-purple-300 mb-3 flex items-center gap-2"><span>🏅</span> Награды за высокий балл</h4>
        <div className="grid grid-cols-3 gap-4 text-center">
          <div><div className="text-3xl">🥉</div><div className="text-sm font-medium text-gray-700 dark:text-gray-300">Балл 7–8</div><div className="text-xs text-gray-500">+10 XP</div></div>
          <div><div className="text-3xl">🥈</div><div className="text-sm font-medium text-gray-700 dark:text-gray-300">Балл 8–9</div><div className="text-xs text-gray-500">+25 XP</div></div>
          <div><div className="text-3xl">🥇</div><div className="text-sm font-medium text-gray-700 dark:text-gray-300">Балл 9–10</div><div className="text-xs text-gray-500">+50 XP</div></div>
        </div>
      </div>
    </div>
  )
}

function TabExamples() {
  const dialogs = [
    {
      icon: '✈️', title: 'Аэропорт',
      lines: [
        { who: 'Вы', text: 'Excuse me, where is the check-in counter?' },
        { who: 'Агент', text: 'It\'s on the second floor, gate B.' },
        { who: 'Вы', text: 'How much does extra baggage cost?' },
        { who: 'Агент', text: 'It\'s $50 per additional bag.' },
      ],
    },
    {
      icon: '🍽️', title: 'Ресторан',
      lines: [
        { who: 'Вы', text: 'What do you recommend today?' },
        { who: 'Официант', text: 'Our chef\'s special is grilled salmon.' },
        { who: 'Вы', text: 'Does it contain any nuts?' },
        { who: 'Официант', text: 'No, it\'s completely nut-free.' },
      ],
    },
    {
      icon: '🛍️', title: 'Магазин',
      lines: [
        { who: 'Вы', text: 'Do you have this jacket in size M?' },
        { who: 'Продавец', text: 'Let me check in the back for you.' },
        { who: 'Вы', text: 'Can I try it on?' },
        { who: 'Продавец', text: 'Of course, the fitting room is on the left.' },
      ],
    },
    {
      icon: '💼', title: 'Работа',
      lines: [
        { who: 'Вы', text: 'I\'d like to schedule a meeting for Thursday.' },
        { who: 'Коллега', text: 'Thursday afternoon works for me.' },
        { who: 'Вы', text: 'Great, I\'ll send a calendar invite.' },
        { who: 'Коллега', text: 'Perfect, see you then.' },
      ],
    },
  ]
  return (
    <div className="space-y-8">
      <div className="text-center space-y-3">
        <div className="text-5xl">💬</div>
        <h3 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white">Примеры диалогов</h3>
        <p className="text-gray-600 dark:text-gray-300 text-base sm:text-lg max-w-2xl mx-auto">
          Тренируйтесь в реальных ситуациях. Сотни диалогов по 30 категориям помогут вам говорить уверенно в любых условиях.
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        {dialogs.map((d, i) => (
          <motion.div
            key={d.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 overflow-hidden"
          >
            <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-gray-700 dark:to-gray-700 px-5 py-4 flex items-center gap-3 border-b border-gray-100 dark:border-gray-700">
              <span className="text-2xl">{d.icon}</span>
              <h4 className="font-bold text-gray-800 dark:text-white text-base sm:text-lg">{d.title}</h4>
            </div>
            <div className="p-5 space-y-3">
              {d.lines.map((line, j) => (
                <div key={j} className={`flex gap-3 ${line.who === 'Вы' ? 'flex-row-reverse' : ''}`}>
                  <div className={`text-xs font-semibold shrink-0 mt-1 ${line.who === 'Вы' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400'}`}>{line.who}</div>
                  <div className={`rounded-xl px-3 py-2 text-sm max-w-[80%] ${line.who === 'Вы' ? 'bg-blue-600 text-white ml-auto' : 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200'}`}>
                    {line.text}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ))}
      </div>
      <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 border border-green-100 dark:border-green-800/50 rounded-2xl p-5 sm:p-6 text-center space-y-3">
        <p className="text-lg font-semibold text-gray-800 dark:text-gray-200">Более 500 диалогов в 30 тематических категориях</p>
        <div className="flex flex-wrap justify-center gap-2">
          {['✈️ Аэропорт','🍽️ Ресторан','🛍️ Магазин','💼 Работа','🏥 Больница','🏨 Отель','🚌 Транспорт','🎓 Учёба'].map(tag => (
            <span key={tag} className="bg-white dark:bg-gray-700 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 text-sm px-3 py-1 rounded-full">{tag}</span>
          ))}
        </div>
      </div>
    </div>
  )
}

const TAB_CONTENT = { about: TabAbout, languages: TabLanguages, rating: TabRating, examples: TabExamples }

export default function Home({ onPlay }) {
  const { t } = useTranslation()
  const [activeTab, setActiveTab] = useState('about')
  const ActiveContent = TAB_CONTENT[activeTab]

  const [textIndex, setTextIndex] = useState(0)
  const suggestions = [
    "Нажмите кнопку ниже, чтобы начать первое занятие! 👇",
    "Погрузитесь в мир реальных диалогов прямо сейчас! 🚀",
    "Выбирайте тему и оттачивайте произношение с ИИ! 🎯"
  ]

  useEffect(() => {
    const timer = setInterval(() => {
      setTextIndex((prev) => (prev + 1) % suggestions.length)
    }, 3500)
    return () => clearInterval(timer)
  }, [])

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="space-y-8 sm:space-y-12 lg:space-y-16">
      {/* Hero */}
      <div className="text-center space-y-4 sm:space-y-6 pt-2 pb-8 sm:pt-4 sm:pb-12 w-full flex flex-col items-center">
        <motion.h1 initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="w-full text-center text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 dark:text-white px-4">
          {t('welcome')}
        </motion.h1>
        <motion.div 
          initial={{ opacity: 0, y: 10 }} 
          animate={{ opacity: 1, y: 0 }} 
          transition={{ delay: 0.1 }} 
          className="max-w-4xl mx-auto px-4 grid grid-cols-1 sm:grid-cols-3 gap-4 my-6 sm:my-10"
        >
          {[
            { icon: '🎙️', title: 'Живая речь', desc: 'Тренируйтесь в реальных диалогах из повседневной жизни' },
            { icon: '⚡', title: 'Умный анализ', desc: 'Искусственный интеллект проверит каждую вашу интонацию' },
            { icon: '🏆', title: 'Очки и награды', desc: 'Копите опыт (XP) и прокачивайте свой игровой уровень' },
          ].map((item, i) => (
            <div key={i} className="bg-gradient-to-b from-white to-blue-50/30 dark:from-gray-800 dark:to-gray-800/50 p-4 sm:p-5 rounded-2xl shadow-sm border border-blue-100/50 dark:border-gray-700 text-center sm:text-left flex sm:flex-col items-center sm:items-start gap-3 sm:gap-2 group hover:shadow-md transition-shadow duration-300">
              <div className="w-10 h-10 shrink-0 rounded-xl bg-blue-600/10 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                {item.icon}
              </div>
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white text-base">{item.title}</h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm leading-snug mt-0.5">{item.desc}</p>
              </div>
            </div>
          ))}
        </motion.div>

        <div className="relative h-12 w-full max-w-xl mx-auto mb-4 overflow-hidden flex items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p 
              key={textIndex}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.4 }}
              className="absolute inset-0 flex items-center justify-center text-base sm:text-lg font-semibold bg-gradient-to-r from-blue-600 to-cyan-600 bg-clip-text text-transparent px-4 text-center"
            >
              {suggestions[textIndex]}
            </motion.p>
          </AnimatePresence>
        </div>

        <motion.button initial={{ y: 10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }} onClick={onPlay} className="px-8 sm:px-10 py-3.5 sm:py-4 bg-blue-600 text-white rounded-xl font-bold text-lg shadow-lg hover:bg-blue-700 hover:shadow-xl transition-all transform hover:-translate-y-1 active:scale-95 relative overflow-hidden group">
          <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]"/>
          {t('playButton')} 🎮
        </motion.button>
      </div>

      {/* Карта мира языков */}
      <section className="py-6 sm:py-12">
        <h2 className="text-xl sm:text-2xl font-bold text-center mb-6 sm:mb-8 text-gray-800 dark:text-white px-4">Карта мира языков</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
          {THEMES_PREVIEW.map((theme, index) => (
            <motion.div key={theme.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.05 }} className="bg-white dark:bg-gray-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 shadow-lg hover:shadow-xl cursor-pointer transform hover:-translate-y-2 transition-all border border-blue-100 dark:border-gray-700">
              <div className="text-3xl sm:text-4xl mb-2 sm:mb-3">{theme.icon}</div>
              <h3 className="font-semibold text-gray-900 dark:text-white text-center text-sm sm:text-base">{theme.title}</h3>
              <div className="mt-2 h-1.5 w-full bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-cyan-400" style={{ width: `${theme.progress}%` }} />
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* О тренажёре — вкладки */}
      <section className="max-w-5xl mx-auto w-full">
        <h2 className="text-xl sm:text-2xl font-bold text-center mb-6 sm:mb-8 text-gray-800 dark:text-white px-4">{t('aboutTrainer')}</h2>
        {/* Tab buttons */}
        <div className="flex flex-wrap justify-center gap-2 mb-6 sm:mb-8 px-4">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 sm:px-6 py-2 sm:py-3 rounded-full font-medium transition-all text-sm sm:text-base ${
                activeTab === tab.id ? 'bg-blue-600 text-white shadow-md' : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-blue-50 dark:hover:bg-gray-700'
              }`}
            >
              <span className="hidden sm:inline">{tab.icon} </span>{tab.label}
            </button>
          ))}
        </div>
        {/* Tab content */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.25 }}
            className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-gray-800 dark:to-gray-900 rounded-2xl sm:rounded-3xl p-6 sm:p-8 md:p-10 shadow-lg border border-white/20"
          >
            <ActiveContent />
          </motion.div>
        </AnimatePresence>
      </section>
    </motion.div>
  )
}
