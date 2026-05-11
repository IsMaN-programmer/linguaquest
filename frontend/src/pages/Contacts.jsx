import React, { useState } from 'react'

export default function Contacts({ onNavigate }) {
  const [sent, setSent] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })

  const handleSubmit = (e) => {
    e.preventDefault()
    setSent(true)
  }

  return (
    <div className="info-page">
      <div className="info-page-hero">
        <span className="info-page-emoji">📬</span>
        <h1>Контакты</h1>
        <p className="info-page-subtitle">Мы всегда рады обратной связи, вопросам и предложениям</p>
      </div>

      <div className="info-page-body">
        {/* Contact cards */}
        <div className="info-cards-grid info-cards-grid--4">
          <div className="info-card info-card--center">
            <span className="info-card-icon">📧</span>
            <h3>Email</h3>
            <a href="mailto:support@linguaquest.ru" className="info-contact-link">
              support@linguaquest.ru
            </a>
            <p>Ответим в течение 24 часов</p>
          </div>
          <div className="info-card info-card--center">
            <span className="info-card-icon">💬</span>
            <h3>Telegram</h3>
            <a href="#" className="info-contact-link">@linguaquest_bot</a>
            <p>Быстрая поддержка в мессенджере</p>
          </div>
          <div className="info-card info-card--center">
            <span className="info-card-icon">🐙</span>
            <h3>GitHub</h3>
            <a href="#" className="info-contact-link">github.com/linguaquest</a>
            <p>Открытый исходный код проекта</p>
          </div>
          <div className="info-card info-card--center">
            <span className="info-card-icon">📍</span>
            <h3>Местоположение</h3>
            <span className="info-contact-link">Москва, Россия 🇷🇺</span>
            <p>Работаем удалённо по всему миру</p>
          </div>
        </div>

        {/* Support topics */}
        <section className="info-section">
          <h2 className="info-section-title">💡 По каким вопросам писать?</h2>
          <div className="info-cards-grid">
            <div className="info-card">
              <span className="info-card-icon">🐛</span>
              <h3>Сообщить об ошибке</h3>
              <p>Нашли баг или что-то работает неправильно? Опишите проблему, и мы исправим её в ближайшем обновлении.</p>
            </div>
            <div className="info-card">
              <span className="info-card-icon">💡</span>
              <h3>Предложить идею</h3>
              <p>Есть идея для новой функции или улучшения? Мы внимательно читаем все предложения и берём лучшие в работу.</p>
            </div>
            <div className="info-card">
              <span className="info-card-icon">🤝</span>
              <h3>Сотрудничество</h3>
              <p>Хотите стать партнёром, добавить свой контент или интегрировать LinguaQuest? Напишите нам!</p>
            </div>
          </div>
        </section>

        {/* Contact form */}
        <section className="info-section">
          <h2 className="info-section-title">✉️ Написать нам</h2>
          {sent ? (
            <div className="info-form-success">
              <span>🎉</span>
              <h3>Сообщение отправлено!</h3>
              <p>Спасибо, мы ответим в течение 24 часов на указанный email.</p>
              <button className="info-cta-btn" onClick={() => setSent(false)}>Отправить ещё одно</button>
            </div>
          ) : (
            <form className="info-form" onSubmit={handleSubmit}>
              <div className="info-form-row">
                <div className="info-form-field">
                  <label>Ваше имя *</label>
                  <input
                    type="text"
                    placeholder="Иван Иванов"
                    value={form.name}
                    onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                    required
                    className="info-form-input"
                  />
                </div>
                <div className="info-form-field">
                  <label>Email *</label>
                  <input
                    type="email"
                    placeholder="ivan@example.com"
                    value={form.email}
                    onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                    required
                    className="info-form-input"
                  />
                </div>
              </div>
              <div className="info-form-field">
                <label>Тема</label>
                <input
                  type="text"
                  placeholder="Вопрос, предложение или сообщение об ошибке"
                  value={form.subject}
                  onChange={e => setForm(f => ({ ...f, subject: e.target.value }))}
                  className="info-form-input"
                />
              </div>
              <div className="info-form-field">
                <label>Сообщение *</label>
                <textarea
                  placeholder="Напишите ваше сообщение здесь..."
                  value={form.message}
                  onChange={e => setForm(f => ({ ...f, message: e.target.value }))}
                  required
                  rows={6}
                  className="info-form-textarea"
                />
              </div>
              <button type="submit" className="info-cta-btn">
                Отправить сообщение ✉️
              </button>
            </form>
          )}
        </section>
      </div>
    </div>
  )
}
