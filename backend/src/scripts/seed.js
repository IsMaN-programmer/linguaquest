const { pool } = require('../config/database')

const seedThemes = async () => {
  const client = await pool.connect()
  try {
    const checkResult = await client.query('SELECT COUNT(*) FROM themes')
    if (parseInt(checkResult.rows[0].count) > 0) {
      console.log('Themes already exist in database')
      return
    }

    const themes = [
      { title_ru: 'Путешествия', title_en: 'Travel', title_zh: '旅行', icon: '✈️', category: 'travel', order_num: 1 },
      { title_ru: 'Еда и Рестораны', title_en: 'Food and Restaurants', title_zh: '食物和餐厅', icon: '🍽️', category: 'food', order_num: 2 },
      { title_ru: 'Работа', title_en: 'Work', title_zh: '工作', icon: '💼', category: 'work', order_num: 3 },
      { title_ru: 'Знакомства', title_en: 'Meetings', title_zh: '会议', icon: '👋', category: 'meetings', order_num: 4 },
      { title_ru: 'Покупки', title_en: 'Shopping', title_zh: '购物', icon: '🛍️', category: 'shopping', order_num: 5 },
      { title_ru: 'Погода', title_en: 'Weather', title_zh: '天气', icon: '☀️', category: 'weather', order_num: 6 },
      { title_ru: 'Здоровье', title_en: 'Health', title_zh: '健康', icon: '🏥', category: 'health', order_num: 7 },
      { title_ru: 'Семья', title_en: 'Family', title_zh: '家庭', icon: '👨‍👩‍👧', category: 'family', order_num: 8 },
      { title_ru: 'Хобби', title_en: 'Hobbies', title_zh: '爱好', icon: '🎨', category: 'hobbies', order_num: 9 },
      { title_ru: 'Технологии', title_en: 'Technology', title_zh: '技术', icon: '💻', category: 'technology', order_num: 10 },
      { title_ru: 'Образование', title_en: 'Education', title_zh: '教育', icon: '📚', category: 'education', order_num: 11 },
      { title_ru: 'Время и Даты', title_en: 'Time and Dates', title_zh: '时间和日期', icon: '📅', category: 'time', order_num: 12 },
      { title_ru: 'Деньги', title_en: 'Money', title_zh: '金钱', icon: '💰', category: 'money', order_num: 13 },
      { title_ru: 'Природа', title_en: 'Nature', title_zh: '自然', icon: '🌲', category: 'nature', order_num: 14 },
      { title_ru: 'Цвета', title_en: 'Colors', title_zh: '颜色', icon: '🌈', category: 'colors', order_num: 15 },
      { title_ru: 'Направления', title_en: 'Directions', title_zh: '方向', icon: '🧭', category: 'directions', order_num: 16 },
      { title_ru: 'Тело', title_en: 'Body', title_zh: '身体', icon: '🦴', category: 'body', order_num: 17 },
      { title_ru: 'Эмоции', title_en: 'Emotions', title_zh: '情绪', icon: '😊', category: 'emotions', order_num: 18 },
      { title_ru: 'Одежда', title_en: 'Clothing', title_zh: '服装', icon: '👕', category: 'clothing', order_num: 19 },
      { title_ru: 'Транспорт', title_en: 'Transport', title_zh: '交通', icon: '🚌', category: 'transport', order_num: 20 },
      { title_ru: 'Дом', title_en: 'House', title_zh: '房子', icon: '🏠', category: 'house', order_num: 21 },
      { title_ru: 'Домашние животные', title_en: 'Pets', title_zh: '宠物', icon: '🐶', category: 'pets', order_num: 22 },
      { title_ru: 'Бизнес', title_en: 'Business', title_zh: '商业', icon: '📈', category: 'work', order_num: 23 },
      { title_ru: 'Мероприятия', title_en: 'Events', title_zh: '事件', icon: '🎉', category: 'events', order_num: 24 },
      { title_ru: 'Связь', title_en: 'Communication', title_zh: '沟通', icon: '📱', category: 'communication', order_num: 25 },
      { title_ru: 'Интернет', title_en: 'Internet', title_zh: '互联网', icon: '🌐', category: 'internet', order_num: 26 },
      { title_ru: 'Безопасность', title_en: 'Security', title_zh: '安全', icon: '🛡️', category: 'security', order_num: 27 },
      { title_ru: 'Экология', title_en: 'Ecology', title_zh: '生态', icon: '♻️', category: 'environment', order_num: 28 },
      { title_ru: 'Языки', title_en: 'Languages', title_zh: '语言', icon: '🗣️', category: 'languages', order_num: 29 },
      { title_ru: 'Культура', title_en: 'Culture', title_zh: '文化', icon: '🎭', category: 'culture', order_num: 30 },
    ]

    for (const theme of themes) {
      await client.query(`INSERT INTO themes (title_ru, title_en, title_zh, icon, category, order_num) VALUES ($1, $2, $3, $4, $5, $6)`, [theme.title_ru, theme.title_en, theme.title_zh, theme.icon, theme.category, theme.order_num])
    }

    console.log('Successfully seeded 30 themes')
  } catch (error) {
    console.error('Error seeding themes:', error)
    throw error
  } finally {
    client.release()
  }
}

module.exports = { seedThemes }
