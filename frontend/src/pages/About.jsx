import React from 'react'

export default function About({ onNavigate }) {
  return (
    <div className="info-page">
      <div className="info-page-hero">
        <span className="info-page-emoji">🌍</span>
        <h1>О проекте</h1>
        <p className="info-page-subtitle">LinguaQuest — ИИ-тренажёр разговорной речи нового поколения</p>
      </div>

      <div className="info-page-body">
        {/* Mission */}
        <section className="info-section">
          <h2 className="info-section-title">🎯 Наша миссия</h2>
          <p className="info-section-lead">
            Мы верим, что языковой барьер — это временное препятствие, которое можно преодолеть с правильными инструментами.
            LinguaQuest создан, чтобы каждый мог освоить разговорную речь на иностранном языке — без скуки, без зубрёжки, 
            с реальными диалогами и мгновенной обратной связью от ИИ.
          </p>
        </section>

        {/* Cards */}
        <div className="info-cards-grid">
          <div className="info-card">
            <span className="info-card-icon">🤖</span>
            <h3>Технологии</h3>
            <p>В основе — современные языковые модели, синтез речи и распознавание произношения. Система адаптируется под уровень каждого пользователя и подбирает подходящие диалоги.</p>
          </div>
          <div className="info-card">
            <span className="info-card-icon">🏆</span>
            <h3>Геймификация</h3>
            <p>Очки опыта, уровни, медали и разблокируемые темы — всё это мотивирует заниматься каждый день. Прогресс сохраняется автоматически в вашем профиле.</p>
          </div>
          <div className="info-card">
            <span className="info-card-icon">🗺️</span>
            <h3>30+ тем</h3>
            <p>Путешествия, работа, еда, здоровье, технологии и многое другое. Каждая тема содержит десятки диалогов на разных уровнях сложности.</p>
          </div>
          <div className="info-card">
            <span className="info-card-icon">🌐</span>
            <h3>3 языка</h3>
            <p>Русский, английский и китайский языки доступны уже сейчас. В планах — расширение на испанский, немецкий, французский и другие языки.</p>
          </div>
          <div className="info-card">
            <span className="info-card-icon">📱</span>
            <h3>Мобильность</h3>
            <p>Полностью адаптивный дизайн. Тренируйтесь в любом месте — дома, в дороге, в кафе. Доступно на любом устройстве прямо в браузере.</p>
          </div>
          <div className="info-card">
            <span className="info-card-icon">💸</span>
            <h3>Бесплатно</h3>
            <p>Базовый функционал полностью бесплатен. Регистрируйтесь и начинайте практику прямо сейчас — без подписок и скрытых платежей.</p>
          </div>
          <div className="info-card">
            <span className="info-card-icon">⚡</span>
            <h3>Скорость</h3>
            <p>Заметные результаты уже после первой недели регулярных занятий по 15-20 минут в день благодаря высокой интенсивности практики.</p>
          </div>
          <div className="info-card">
            <span className="info-card-icon">🔒</span>
            <h3>Безопасность</h3>
            <p>Ваши персональные данные, прогресс и результаты тестов надежно защищены современными методами шифрования.</p>
          </div>
        </div>

        {/* Stats */}
        <section className="info-stats-row">
          <div className="info-stat">
            <span className="info-stat-num">30+</span>
            <span className="info-stat-label">тем для практики</span>
          </div>
          <div className="info-stat">
            <span className="info-stat-num">3</span>
            <span className="info-stat-label">языка</span>
          </div>
          <div className="info-stat">
            <span className="info-stat-num">100%</span>
            <span className="info-stat-label">бесплатно</span>
          </div>
          <div className="info-stat">
            <span className="info-stat-num">ИИ</span>
            <span className="info-stat-label">оценка речи</span>
          </div>
        </section>

        {/* History */}
        <section className="info-section">
          <h2 className="info-section-title">📖 История проекта</h2>
          <div className="info-timeline">
            <div className="info-timeline-item">
              <div className="info-timeline-dot" />
              <div>
                <strong>2025 — Запуск</strong>
                <p>Проект запущен командой энтузиастов с целью создать доступный ИИ-тренажёр разговорной речи.</p>
              </div>
            </div>
            <div className="info-timeline-item">
              <div className="info-timeline-dot" />
              <div>
                <strong>2025 — Первые языки</strong>
                <p>Добавлены русский и английский языки, запущена система геймификации с уровнями и медалями.</p>
              </div>
            </div>
            <div className="info-timeline-item">
              <div className="info-timeline-dot" />
              <div>
                <strong>2026 — Китайский и расширение</strong>
                <p>Добавлен китайский язык, расширен до 30+ тем, улучшена система оценки произношения.</p>
              </div>
            </div>
            <div className="info-timeline-item">
              <div className="info-timeline-dot info-timeline-dot--future" />
              <div>
                <strong>Будущее — Больше языков</strong>
                <p>Планируется добавление испанского, немецкого, французского и других языков.</p>
              </div>
            </div>
          </div>
        </section>

        {/* CTA */}
        <div className="info-cta">
          <h2>Готов начать?</h2>
          <p>Выбери тему, нажми Play и начни говорить уже сейчас!</p>
          <button className="info-cta-btn" onClick={() => onNavigate('play')}>
            ▶ Начать практику
          </button>
        </div>
      </div>
    </div>
  )
}
