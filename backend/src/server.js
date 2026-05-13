require('dotenv').config()
const express = require('express')
const cors = require('cors')
const path = require('path')

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Static files for frontend
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../../frontend/dist')))
}

// Routes
const userRoutes = require('./routes/userRoutes')
const themeRoutes = require('./routes/themeRoutes')
const audioRoutes = require('./routes/audioRoutes')
const achievementRoutes = require('./routes/achievementRoutes')
const subscriptionRoutes = require('./routes/subscriptionRoutes')

app.use('/api/users', userRoutes)
app.use('/api/themes', themeRoutes)
app.use('/api/audio', audioRoutes)
app.use('/api/achievements', achievementRoutes)
app.use('/api/subscriptions', subscriptionRoutes)

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// AI Scoring endpoint
app.post('/api/score', async (req, res) => {
  try {
    const { audioUrl, language, text } = req.body

    // TODO: Replace with actual AI API call
    // In production, would call Gemini API with audio analysis
    // const geminiResponse = await axios.post('https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent', ...)

    // Simulated AI scoring logic
    const baseScore = Math.random() * 10
    const score = Math.round(Math.min(10, Math.max(0, baseScore)))

    // Generate recommendations based on score
    let feedback = ''
    if (score <= 5) {
      feedback = 'Попробуйте еще раз. Обратите внимание на интонацию и произношение.'
    } else if (score <= 7) {
      feedback = 'Хорошо, но можно улучшить произношение отдельных слов.'
    } else {
      feedback = 'Отлично! Уровень произношения превосходит ожидания.'
    }

    res.json({
      score,
      feedback,
      language,
      timestamp: new Date().toISOString(),
    })
  } catch (error) {
    console.error('Scoring error:', error)
    res.status(500).json({ error: 'Ошибка при оценке произношения' })
  }
})

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Error:', err)
  res.status(500).json({ error: 'Внутренняя ошибка сервера' })
})

// React app fallback (for React Router)
if (process.env.NODE_ENV === 'production') {
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../../frontend/dist', 'index.html'))
  })
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
  console.log(`Health check: http://localhost:${PORT}/api/health`)
})

module.exports = app
