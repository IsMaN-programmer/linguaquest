const express = require('express')
const router = express.Router()
const { pool } = require('../config/database')

// Get user profile
router.get('/profile', async (req, res) => {
  try {
    const userId = req.user.id
    const result = await pool.query('SELECT * FROM user_profiles WHERE user_id = $1', [userId])
    res.json(result.rows[0] || {})
  } catch (error) {
    console.error('Error fetching profile:', error)
    res.status(500).json({ error: 'Ошибка при загрузке профиля' })
  }
})

// Update user profile
router.put('/profile', async (req, res) => {
  try {
    const userId = req.user.id
    const { xp, level, current_language } = req.body

    const result = await pool.query(
      `UPDATE user_profiles SET xp = COALESCE($1, xp), level = COALESCE($2, level), current_language = COALESCE($3, current_language), updated_at = CURRENT_TIMESTAMP WHERE user_id = $4 RETURNING *`,
      [xp, level, current_language, userId]
    )
    res.json(result.rows[0])
  } catch (error) {
    console.error('Error updating profile:', error)
    res.status(500).json({ error: 'Ошибка при обновлении профиля' })
  }
})

// Get user statistics
router.get('/stats', async (req, res) => {
  try {
    const userId = req.user.id
    const progressResult = await pool.query(`SELECT COUNT(DISTINCT theme_id) as themes_completed, AVG(score) as avg_score, MAX(score) as max_score FROM user_progress WHERE user_id = $1`, [userId])
    const achievementsResult = await pool.query(`SELECT COUNT(*) as achievements_count FROM user_achievements WHERE user_id = $1`, [userId])

    res.json({
      themesCompleted: progressResult.rows[0].themes_completed,
      averageScore: parseFloat(progressResult.rows[0].avg_score || 0),
      maxScore: progressResult.rows[0].max_score,
      achievements: achievementsResult.rows[0].achievements_count,
    })
  } catch (error) {
    console.error('Error fetching stats:', error)
    res.status(500).json({ error: 'Ошибка при загрузке статистики' })
  }
})

module.exports = router
