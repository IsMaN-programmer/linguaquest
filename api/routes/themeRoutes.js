const express = require('express')
const router = express.Router()
const { pool } = require('../config/database')

// Get all themes
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM themes ORDER BY order_num')
    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching themes:', error)
    res.status(500).json({ error: 'Ошибка при загрузке тем' })
  }
})

// Get theme by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params
    const result = await pool.query('SELECT * FROM themes WHERE id = $1', [id])
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Тема не найдена' })
    }
    res.json(result.rows[0])
  } catch (error) {
    console.error('Error fetching theme:', error)
    res.status(500).json({ error: 'Ошибка при загрузке темы' })
  }
})

// Get user progress for all themes
router.get('/progress/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const result = await pool.query(`SELECT t.*, up.current_level, up.score, up.completed_at FROM themes t LEFT JOIN user_progress up ON t.id = up.theme_id AND up.user_id = $1 ORDER BY t.order_num`, [userId])
    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching theme progress:', error)
    res.status(500).json({ error: 'Ошибка при загрузке прогресса' })
  }
})

// Update user progress in theme
router.post('/progress', async (req, res) => {
  try {
    const { userId, themeId, currentLevel, score } = req.body

    const result = await pool.query(`INSERT INTO user_progress (user_id, theme_id, current_level, score) VALUES ($1, $2, $3, $4) ON CONFLICT (user_id, theme_id) DO UPDATE SET current_level = $3, score = GREATEST(COALESCE(user_progress.score, 0), $4), updated_at = CURRENT_TIMESTAMP RETURNING *`, [userId, themeId, currentLevel, score])
    res.json(result.rows[0])
  } catch (error) {
    console.error('Error updating progress:', error)
    res.status(500).json({ error: 'Ошибка при сохранении прогресса' })
  }
})

module.exports = router
