import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

const resources = {
  ru: {
    translation: {
      // Navigation
      home: 'Главная',
      play: 'Play',
      themes: 'Темы',
      achievements: 'Достижения',

      // Home page
      welcome: 'Добро пожаловать в LinguaQuest — тренажёр разговорник!',
      description: 'Онлайн-платформа для тренировки произношения с помощью искусственного интеллекта',
      playButton: 'Играть',
      aboutTrainer: 'О тренажёре',
      availableLanguages: 'Доступные языки',
      ratingSystem: 'Система оценивания',
      examples: 'Примеры диалогов',

      // Themes
      themeTitle: 'Категории',
      themePlaceholder: 'Выберите тему для тренировки',

      // Play
      selectLanguage: 'Выберите язык',
      selectLevel: 'Выберите уровень',
      levelWords: 'Слова',
      levelPhrases: 'Словосочетания',
      levelSentences: 'Предложения',
      levelDialogues: 'Диалоги',
      playAudio: 'Воспроизвести',
      record: 'Записать',
      recording: 'Запись...',
      score: 'Балл',
      score0: '0-5: повтори снова',
      score6: '6-7: почти хорошо',
      score8: '8-10: отлично, уровень пройден',

      // Achievements
      achievementsTitle: 'Ваши достижения',
      xp: 'Очки опыта',
      levels: 'Уровни',
      medals: 'Медали',
      leaderboard: 'Лидерборд',
      novice: 'Новичок',
      student: 'Ученик',
      scholar: 'Студент',
      expert: 'Знаток',
      master: 'Мастер',
    },
  },
  en: {
    translation: {
      home: 'Home',
      play: 'Play',
      themes: 'Themes',
      achievements: 'Achievements',
      welcome: 'Welcome to LinguaQuest - Speech Trainer!',
      description: 'Online platform for pronunciation training using AI',
      playButton: 'Play',
      aboutTrainer: 'About Trainer',
      availableLanguages: 'Available Languages',
      ratingSystem: 'Rating System',
      examples: 'Example Dialogues',
      themeTitle: 'Categories',
      themePlaceholder: 'Select a theme to practice',
      selectLanguage: 'Select Language',
      selectLevel: 'Select Level',
      levelWords: 'Words',
      levelPhrases: 'Phrases',
      levelSentences: 'Sentences',
      levelDialogues: 'Dialogues',
      playAudio: 'Play',
      record: 'Record',
      recording: 'Recording...',
      score: 'Score',
      score0: '0-5: try again',
      score6: '6-7: almost there',
      score8: '8-10: excellent, level completed',
      achievementsTitle: 'Your Achievements',
      xp: 'Experience Points',
      levels: 'Levels',
      medals: 'Medals',
      leaderboard: 'Leaderboard',
      novice: 'Novice',
      student: 'Student',
      scholar: 'Scholar',
      expert: 'Expert',
      master: 'Master',
    },
  },
}

i18n.use(initReactI18next).init({
  resources,
  lng: 'ru',
  interpolation: {
    escapeValue: false,
  },
})

export default i18n
