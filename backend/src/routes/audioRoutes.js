const express = require('express')
const router = express.Router()
const { pool } = require('../config/database')

// Save audio record
router.post('/', async (req, res) => {
  try {
    const { userId, themeId, text, language, score, duration, audioUrl } = req.body

    const result = await pool.query(`INSERT INTO audio_records (user_id, theme_id, text, language, score, duration, audio_url) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`, [userId, themeId, text, language, score, duration, audioUrl])
    res.json(result.rows[0])
  } catch (error) {
    console.error('Error saving audio record:', error)
    res.status(500).json({ error: 'Ошибка при сохранении записи' })
  }
})

// Get user's audio records
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const { limit = 20, offset = 0 } = req.query

    const result = await pool.query(`SELECT ar.*, t.title_ru, t.icon FROM audio_records ar JOIN themes t ON ar.theme_id = t.id WHERE ar.user_id = $1 ORDER BY ar.created_at DESC LIMIT $2 OFFSET $3`, [userId, limit, offset])
    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching audio records:', error)
    res.status(500).json({ error: 'Ошибка при загрузке записей' })
  }
})

module.exports = router
