import React from 'react'

export default function Footer({ links }) {
  return (
    <footer className="bg-gray-900 text-white mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">LinguaQuest</h3>
            <p className="text-gray-400">ИИ-тренажёр для тренировки разговорной речи на русском, английском и китайском языках.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Меню</h4>
            <ul className="space-y-2 text-gray-400">
              <li><a href="#" className="hover:text-white">Главная</a></li>
              <li><a href="#" className="hover:text-white">Play</a></li>
              <li><a href="#" className="hover:text-white">Темы</a></li>
              <li><a href="#" className="hover:text-white">Достижения</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Поддержка</h4>
            <ul className="space-y-2 text-gray-400">
              <li><a href="#" className="hover:text-white">О проекте</a></li>
              <li><a href="#" className="hover:text-white">FAQ</a></li>
              <li><a href="#" className="hover:text-white">Контакты</a></li>
              <li><a href="#" className="hover:text-white">Политика конфидициальности</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Контакты</h4>
            <ul className="space-y-2 text-gray-400">
              <li>support@linguaquest.ru</li>
              <li>+7 (999) 123-45-67</li>
              <li>Москва, Россия</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-12 pt-8 text-center text-gray-500">
          <p>© 2026 LinguaQuest. Все права защищены.</p>
        </div>
      </div>
    </footer>
  )
}
