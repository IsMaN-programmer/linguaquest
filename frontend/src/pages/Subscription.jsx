import { motion } from 'framer-motion'
import { Crown, Clock3, Sparkles, Mic2, Brain, Lock } from 'lucide-react'
import { PRO_PLANS } from '../utils/subscription'

const PLAN_ORDER = ['month', 'halfYear', 'year']

const formatDate = (isoDate) => {
  if (!isoDate) return '—'
  return new Date(isoDate).toLocaleDateString('ru-RU')
}

export default function Subscription({ subscriptionStatus, onSubscribe, isAuthenticated, isPaymentPending }) {
  const statusLabel = subscriptionStatus?.isProActive
    ? 'Pro активен'
    : subscriptionStatus?.isTrialActive
      ? 'Демо 7 дней'
      : 'Демо завершено'

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-7xl mx-auto pb-16 sm:pb-24">
      <div className="text-center mb-8 sm:mb-10 px-4">
        <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3">Подписка</h1>
        <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300">
          7 дней демо с 3 темами и расширенными голосами, затем только базовый режим.
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl sm:rounded-3xl shadow-lg border border-gray-100 dark:border-gray-700 p-5 sm:p-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm font-semibold mb-3">
              <Sparkles className="w-4 h-4" />
              {statusLabel}
            </div>
            {subscriptionStatus?.isProActive ? (
              <p className="text-gray-700 dark:text-gray-300">
                Pro действует до <span className="font-semibold">{formatDate(subscriptionStatus.proEndsAt)}</span>.
              </p>
            ) : subscriptionStatus?.isTrialActive ? (
              <p className="text-gray-700 dark:text-gray-300">
                Демо доступно ещё <span className="font-semibold">{subscriptionStatus.daysLeft} дн.</span>
              </p>
            ) : (
              <p className="text-gray-700 dark:text-gray-300">
                Без подписки остаются только 3 темы, механический голос и без оценки ИИ.
              </p>
            )}
          </div>
          <div className="text-sm text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/20 px-4 py-3 rounded-xl border border-amber-200 dark:border-amber-800">
            {!isAuthenticated
              ? 'Покупка доступна только после входа в аккаунт. При нажатии откроется регистрация.'
              : !subscriptionStatus?.isProActive
                ? 'Демо-безлимит закончится автоматически через 7 дней.'
                : 'Pro уже активен. Можно продлить заранее.'}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-5 sm:p-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
            <Clock3 className="w-5 h-5 text-blue-600" />
            Демо (7 дней)
          </h2>
          <ul className="space-y-3 text-sm text-gray-700 dark:text-gray-300">
            <li className="flex items-center gap-2"><Mic2 className="w-4 h-4 text-green-600" /> 3 темы без ограничений по тренировкам</li>
            <li className="flex items-center gap-2"><Mic2 className="w-4 h-4 text-green-600" /> Расширенный выбор голосов (реалистичные голоса подключим позже)</li>
            <li className="flex items-center gap-2"><Brain className="w-4 h-4 text-green-600" /> Оценка ИИ включена</li>
            <li className="flex items-center gap-2"><Lock className="w-4 h-4 text-amber-600" /> После 7 дней: только механический голос и без оценки ИИ</li>
          </ul>
        </div>

        <div className="bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl shadow-md p-5 sm:p-6 text-white">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Crown className="w-5 h-5" />
            Pro
          </h2>
          <ul className="space-y-3 text-sm text-blue-50">
            <li className="flex items-center gap-2"><Sparkles className="w-4 h-4" /> Все темы без ограничений</li>
            <li className="flex items-center gap-2"><Mic2 className="w-4 h-4" /> Выбор всех дикторов</li>
            <li className="flex items-center gap-2"><Brain className="w-4 h-4" /> Полная оценка от ИИ</li>
          </ul>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
        {PLAN_ORDER.map((planId) => {
          const plan = PRO_PLANS[planId]
          return (
            <div key={plan.id} className="bg-white dark:bg-gray-800 rounded-2xl shadow-md border border-gray-100 dark:border-gray-700 p-5 sm:p-6">
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">Тариф Pro</p>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{plan.label}</h3>
              <p className="text-3xl font-black text-blue-600 dark:text-blue-400 mb-4">{plan.price} ₽</p>
              <button
                onClick={() => onSubscribe(plan.id)}
                disabled={isPaymentPending}
                className="w-full py-3 rounded-xl font-semibold bg-blue-600 hover:bg-blue-700 text-white transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isPaymentPending
                  ? 'Переход к оплате...'
                  : !isAuthenticated
                    ? 'Создать аккаунт для покупки'
                  : subscriptionStatus?.isProActive
                    ? 'Продлить Pro'
                    : 'Оформить Pro'}
              </button>
            </div>
          )
        })}
      </div>
    </motion.div>
  )
}
