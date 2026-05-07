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
      { title_ru: 'Путешествия', title_en: 'Travel', title_sah: 'Саabal', icon: '✈️', category: 'travel', order_num: 1 },
      { title_ru: 'Еда и Рестораны', title_en: 'Food and Restaurants', title_sah: 'Ааса и араазыыла', icon: '🍽️', category: 'food', order_num: 2 },
      { title_ru: 'Работа', title_en: 'Work', title_sah: 'Баҕа', icon: '💼', category: 'work', order_num: 3 },
      { title_ru: 'Знакомства', title_en: 'Meetings', title_sah: 'Киҥэстээ', icon: '👋', category: 'meetings', order_num: 4 },
      { title_ru: 'Покупки', title_en: 'Shopping', title_sah: 'Сатыы', icon: '🛍️', category: 'shopping', order_num: 5 },
      { title_ru: 'Погода', title_en: 'Weather', title_sah: 'Хаалыспа', icon: '☀️', category: 'weather', order_num: 6 },
      { title_ru: 'Здоровье', title_en: 'Health', title_sah: 'Саамдыы', icon: '🏥', category: 'health', order_num: 7 },
      { title_ru: 'Семья', title_en: 'Family', title_sah: 'Хоҕо', icon: '👨‍👩‍👧', category: 'family', order_num: 8 },
      { title_ru: 'Хобби', title_en: 'Hobbies', title_sah: 'Бырааҕыы', icon: '🎨', category: 'hobbies', order_num: 9 },
      { title_ru: 'Технологии', title_en: 'Technology', title_sah: 'Тиоҕолоҕыа', icon: '💻', category: 'technology', order_num: 10 },
      { title_ru: 'Образование', title_en: 'Education', title_sah: 'Сылаахха', icon: '📚', category: 'education', order_num: 11 },
      { title_ru: 'Время и Даты', title_en: 'Time and Dates', title_sah: 'Бахсааҕа', icon: '📅', category: 'time', order_num: 12 },
      { title_ru: 'Деньги', title_en: 'Money', title_sah: 'Пүтүт', icon: '💰', category: 'money', order_num: 13 },
      { title_ru: 'Природа', title_en: 'Nature', title_sah: 'Сиилик', icon: '🌲', category: 'nature', order_num: 14 },
      { title_ru: 'Цвета', title_en: 'Colors', title_sah: 'Сыаһа', icon: '🌈', category: 'colors', order_num: 15 },
      { title_ru: 'Направления', title_en: 'Directions', title_sah: 'Куорут', icon: '🧭', category: 'directions', order_num: 16 },
      { title_ru: 'Тело', title_en: 'Body', title_sah: 'Суоҕ', icon: '🦴', category: 'body', order_num: 17 },
      { title_ru: 'Эмоции', title_en: 'Emotions', title_sah: 'Эмомуу', icon: '😊', category: 'emotions', order_num: 18 },
      { title_ru: 'Одежда', title_en: 'Clothing', title_sah: 'Кытыы', icon: '👕', category: 'clothing', order_num: 19 },
      { title_ru: 'Транспорт', title_en: 'Transport', title_sah: 'Транспорт', icon: '🚌', category: 'transport', order_num: 20 },
      { title_ru: 'Дом', title_en: 'House', title_sah: 'Оҥҥо', icon: '🏠', category: 'house', order_num: 21 },
      { title_ru: 'Домашние животные', title_en: 'Pets', title_sah: 'Хайыы быкааҕыы', icon: '🐶', category: 'pets', order_num: 22 },
      { title_ru: 'Бизнес', title_en: 'Business', title_sah: 'Бизнес', icon: '📈', category: 'work', order_num: 23 },
      { title_ru: 'Мероприятия', title_en: 'Events', title_sah: 'Мөрөөттөр', icon: '🎉', category: 'events', order_num: 24 },
      { title_ru: 'Связь', title_en: 'Communication', title_sah: 'Байхатааҕыа', icon: '📱', category: 'communication', order_num: 25 },
      { title_ru: 'Интернет', title_en: 'Internet', title_sah: 'Интернет', icon: '🌐', category: 'internet', order_num: 26 },
      { title_ru: 'Безопасность', title_en: 'Security', title_sah: 'Көмүскэл', icon: '🛡️', category: 'security', order_num: 27 },
      { title_ru: 'Экология', title_en: 'Ecology', title_sah: 'Экология', icon: '♻️', category: 'environment', order_num: 28 },
      { title_ru: 'Языки', title_en: 'Languages', title_sah: 'Тиелээ', icon: '🗣️', category: 'languages', order_num: 29 },
      { title_ru: 'Культура', title_en: 'Culture', title_sah: 'Культура', icon: '🎭', category: 'culture', order_num: 30 },
    ]

    for (const theme of themes) {
      await client.query(`INSERT INTO themes (title_ru, title_en, title_sah, icon, category, order_num) VALUES ($1, $2, $3, $4, $5, $6)`, [theme.title_ru, theme.title_en, theme.title_sah, theme.icon, theme.category, theme.order_num])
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
