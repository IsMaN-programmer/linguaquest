import React from 'react'

export default function Footer({ onNavigate }) {
  return (
    <footer className="footer-root">
      {/* TOP SECTION */}
      <div className="footer-top">
        <div className="footer-inner">
          {/* BRAND */}
          <div className="footer-brand">
            <div className="footer-logo">
              <span className="footer-logo-globe">🌍</span>
              <span className="footer-logo-text">LinguaQuest</span>
            </div>
            <p className="footer-tagline">
              ИИ-тренажёр разговорной речи.<br />
              Говори уверенно — на любом языке.
            </p>
            <div className="footer-langs">
              <span className="footer-lang-badge">🇷🇺 Русский</span>
              <span className="footer-lang-badge">🇬🇧 English</span>
              <span className="footer-lang-badge">🇨🇳 中文</span>
            </div>
          </div>

          {/* NAV COLUMNS */}
          <div className="footer-nav-cols">
            <div className="footer-col">
              <h4 className="footer-col-title">Навигация</h4>
              <ul>
                {[
                  { label: 'Главная', tab: 'home' },
                  { label: '▶ Play', tab: 'play' },
                  { label: 'Темы', tab: 'themes' },
                  { label: 'Достижения', tab: 'achievements' },
                ].map(item => (
                  <li key={item.tab}>
                    <button
                      className="footer-nav-link"
                      onClick={() => onNavigate && onNavigate(item.tab)}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-col-title">О нас</h4>
              <ul>
                {[
                  { label: '🌍 О проекте', tab: 'about' },
                  { label: '❓ FAQ', tab: 'faq' },
                  { label: '📬 Контакты', tab: 'contacts' },
                  { label: '🔒 Конфиденциальность', tab: 'privacy' },
                ].map(item => (
                  <li key={item.tab}>
                    <button
                      className="footer-nav-link"
                      onClick={() => onNavigate && onNavigate(item.tab)}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="footer-col">
              <h4 className="footer-col-title">Контакты</h4>
              <ul className="footer-contacts-list">
                <li>
                  <span>📧</span>
                  <a href="mailto:support@linguaquest.ru">support@linguaquest.ru</a>
                </li>
                <li>
                  <span>💬</span>
                  <a href="#">@linguaquest_bot</a>
                </li>
                <li>
                  <span>🐙</span>
                  <a href="#">GitHub</a>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* BOTTOM BAR */}
      <div className="footer-bottom">
        <div className="footer-inner footer-bottom-inner">
          <p>© 2026 LinguaQuest. Все права защищены.</p>
          <div className="footer-bottom-links">
            <button className="footer-bottom-link" onClick={() => onNavigate && onNavigate('privacy')}>Конфиденциальность</button>
            <span className="footer-dot">·</span>
            <button className="footer-bottom-link" onClick={() => onNavigate && onNavigate('faq')}>FAQ</button>
            <span className="footer-dot">·</span>
            <button className="footer-bottom-link" onClick={() => onNavigate && onNavigate('contacts')}>Контакты</button>
          </div>
        </div>
      </div>
    </footer>
  )
}
