import { useState, useEffect } from 'react';

interface Translations {
  [key: string]: {
    [lang: string]: string;
  };
}

const translations: Translations = {
  // Navigation
  'nav.home': {
    uz: 'Bosh sahifa',
    ru: 'Главная',
    en: 'Home'
  },
  'nav.login': {
    uz: 'Kirish',
    ru: 'Войти',
    en: 'Login'
  },
  'nav.register': {
    uz: "Ro'yxatdan o'tish",
    ru: 'Регистрация',
    en: 'Register'
  },
  'nav.dashboard': {
    uz: 'Dashboard',
    ru: 'Панель',
    en: 'Dashboard'
  },
  'nav.logout': {
    uz: 'Chiqish',
    ru: 'Выйти',
    en: 'Logout'
  },

  // Common
  'common.loading': {
    uz: 'Yuklanmoqda...',
    ru: 'Загрузка...',
    en: 'Loading...'
  },
  'common.error': {
    uz: 'Xatolik',
    ru: 'Ошибка',
    en: 'Error'
  },
  'common.success': {
    uz: 'Muvaffaqiyat',
    ru: 'Успех',
    en: 'Success'
  },
  'common.save': {
    uz: 'Saqlash',
    ru: 'Сохранить',
    en: 'Save'
  },
  'common.cancel': {
    uz: 'Bekor qilish',
    ru: 'Отмена',
    en: 'Cancel'
  },

  // Hero Section
  'hero.title': {
    uz: 'AI Chatbot Platformasi',
    ru: 'Платформа AI Чатбот',
    en: 'AI Chatbot Platform'
  },
  'hero.subtitle': {
    uz: 'Telegram, WhatsApp va Instagram uchun AI yordamchi yarating',
    ru: 'Создайте AI помощника для Telegram, WhatsApp и Instagram',
    en: 'Create AI assistant for Telegram, WhatsApp and Instagram'
  },
  'hero.free_trial': {
    uz: '3 kun bepul sinov',
    ru: '3 дня бесплатно',
    en: '3 days free trial'
  },
  'hero.get_started': {
    uz: 'Bepul boshlash',
    ru: 'Начать бесплатно',
    en: 'Start Free'
  },
  'hero.watch_demo': {
    uz: "Demo ko'rish",
    ru: 'Смотреть демо',
    en: 'Watch Demo'
  },

  // Forms
  'form.full_name': {
    uz: "To'liq ism",
    ru: 'Полное имя',
    en: 'Full Name'
  },
  'form.phone': {
    uz: 'Telefon raqami',
    ru: 'Номер телефона',
    en: 'Phone Number'
  },
  'form.email': {
    uz: 'Email',
    ru: 'Email',
    en: 'Email'
  },
  'form.password': {
    uz: 'Parol',
    ru: 'Пароль',
    en: 'Password'
  },

  // Features
  'features.title': {
    uz: 'Platformaning imkoniyatlari',
    ru: 'Возможности платформы',
    en: 'Platform Features'
  },
  'features.file_upload': {
    uz: 'Fayl yuklash',
    ru: 'Загрузка файлов',
    en: 'File Upload'
  },
  'features.multi_platform': {
    uz: "Ko'p platforma",
    ru: 'Мульти-платформа',
    en: 'Multi-Platform'
  },
  'features.dual_ai': {
    uz: 'Dual AI',
    ru: 'Dual AI',
    en: 'Dual AI'
  },
  'features.languages': {
    uz: "Ko'p til",
    ru: 'Мульти-язык',
    en: 'Multi-Language'
  },

  // Chat Widget
  'chat.need_help': {
    uz: 'Yordam kerakmi?',
    ru: 'Нужна помощь?',
    en: 'Need Help?'
  },
  'chat.online_support': {
    uz: 'Online yordam',
    ru: 'Онлайн поддержка',
    en: 'Online Support'
  },
  'chat.type_message': {
    uz: 'Xabaringizni yozing...',
    ru: 'Напишите сообщение...',
    en: 'Type your message...'
  },
  'chat.message_sent': {
    uz: 'Xabar yuborildi',
    ru: 'Сообщение отправлено',
    en: 'Message Sent'
  },
};

let currentLanguage = 'uz';

export function useTranslation() {
  const [language, setLanguage] = useState(currentLanguage);

  const t = (key: string): string => {
    return translations[key]?.[language] || key;
  };

  const changeLanguage = (newLang: string) => {
    currentLanguage = newLang;
    setLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  useEffect(() => {
    const savedLang = localStorage.getItem('language');
    if (savedLang && savedLang !== language) {
      currentLanguage = savedLang;
      setLanguage(savedLang);
    }
  }, []);

  return { t, language, changeLanguage };
}

export function t(key: string): string {
  return translations[key]?.[currentLanguage] || key;
}
