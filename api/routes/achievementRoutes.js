const express = require('express')
const router = express.Router()
const { pool } = require('../config/database')

// Get all achievements
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM achievements ORDER BY required_xp')
    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching achievements:', error)
    res.status(500).json({ error: 'Ошибка при загрузке достижений' })
  }
})

// Get user achievements
router.get('/user/:userId', async (req, res) => {
  try {
    const { userId } = req.params
    const result = await pool.query(`SELECT a.*, ua.earned_at FROM achievements a JOIN user_achievements ua ON a.id = ua.achievement_id WHERE ua.user_id = $1 ORDER BY a.required_xp`, [userId])
    res.json(result.rows)
  } catch (error) {
    console.error('Error fetching user achievements:', error)
    res.status(500).json({ error: 'Ошибка при загрузке достижений' })
  }
})

// Check if user can unlock new achievement
router.post('/check', async (req, res) => {
  try {
    const { userId, xp } = req.body

    const achievementsResult = await pool.query('SELECT * FROM achievements WHERE required_xp <= $1 ORDER BY required_xp', [xp])
    const userAchievementsResult = await pool.query('SELECT achievement_id FROM user_achievements WHERE user_id = $1', [userId])

    const userAchievementIds = userAchievementsResult.rows.map(r => r.achievement_id)
    const newAchievements = achievementsResult.rows.filter(a => !userAchievementIds.includes(a.id))

    res.json({ newAchievements })
  } catch (error) {
    console.error('Error checking achievements:', error)
    res.status(500).json({ error: 'Ошибка при проверке достижений' })
  }
})

module.exports = router
