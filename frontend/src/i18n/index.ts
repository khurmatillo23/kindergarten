/**
 * Internationalization (i18n) Setup
 * Supports: English, Russian, Uzbek
 */

export type Language = 'en' | 'ru' | 'uz'

export interface Translations {
  [key: string]: string | Translations
}

// Get browser language or default to English
export function getBrowserLanguage(): Language {
  const browserLang = navigator.language.toLowerCase()
  if (browserLang.startsWith('ru')) return 'ru'
  if (browserLang.startsWith('uz')) return 'uz'
  return 'en'
}

// Get stored language preference
export function getStoredLanguage(): Language {
  const stored = localStorage.getItem('language') as Language
  return stored || getBrowserLanguage()
}

// Store language preference
export function setStoredLanguage(lang: Language): void {
  localStorage.setItem('language', lang)
}

// Translation helper
export function t(key: string, lang?: Language): string {
  const currentLang = lang || getStoredLanguage()
  const keys = key.split('.')
  let value: any = translations[currentLang]
  
  for (const k of keys) {
    if (value && typeof value === 'object') {
      value = value[k]
    } else {
      return key // Return key if translation not found
    }
  }
  
  return typeof value === 'string' ? value : key
}

// Main translations object
export const translations: Record<Language, Translations> = {
  en: {
    // Common
    common: {
      loading: 'Loading...',
      save: 'Save',
      cancel: 'Cancel',
      delete: 'Delete',
      edit: 'Edit',
      add: 'Add',
      search: 'Search',
      filter: 'Filter',
      close: 'Close',
      confirm: 'Confirm',
      back: 'Back',
      next: 'Next',
      submit: 'Submit',
      success: 'Success',
      error: 'Error',
      warning: 'Warning',
      info: 'Info',
    },
    
    // Navigation
    nav: {
      home: 'Home',
      dashboard: 'Dashboard',
      schools: 'Schools',
      applications: 'Applications',
      children: 'My Children',
      profile: 'Profile',
      settings: 'Settings',
      logout: 'Log Out',
    },
    
    // Auth
    auth: {
      login: 'Login',
      email: 'Email',
      password: 'Password',
      demoMode: 'Demo Mode',
      selectRole: 'Select Role',
      continueAs: 'Continue as',
      welcomeBack: 'Welcome back',
    },
    
    // Parent
    parent: {
      dashboard: 'Parent Dashboard',
      myChildren: 'My Children',
      addChild: 'Add Child',
      childName: 'Child Name',
      birthdate: 'Birthdate',
      gender: 'Gender',
      educationStage: 'Education Stage',
      interests: 'Interests',
    },
    
    // School
    school: {
      dashboard: 'School Dashboard',
      searchSchools: 'Search Schools',
      schoolName: 'School Name',
      location: 'Location',
      curriculum: 'Curriculum',
      verified: 'Verified',
      featured: 'Featured',
      contactUs: 'Contact Us',
    },
    
    // Application
    application: {
      apply: 'Apply Now',
      submitApplication: 'Submit Application',
      applicationStatus: 'Application Status',
      pending: 'Pending',
      approved: 'Approved',
      rejected: 'Rejected',
      waitlist: 'Waitlist',
    },
    
    // Admin
    admin: {
      dashboard: 'Admin Dashboard',
      verification: 'Verification',
      reports: 'Reports',
      approve: 'Approve',
      reject: 'Reject',
      totalSchools: 'Total Schools',
      pendingApplications: 'Pending Applications',
    },
  },
  
  ru: {
    // Common
    common: {
      loading: 'Загрузка...',
      save: 'Сохранить',
      cancel: 'Отмена',
      delete: 'Удалить',
      edit: 'Редактировать',
      add: 'Добавить',
      search: 'Поиск',
      filter: 'Фильтр',
      close: 'Закрыть',
      confirm: 'Подтвердить',
      back: 'Назад',
      next: 'Далее',
      submit: 'Отправить',
      success: 'Успешно',
      error: 'Ошибка',
      warning: 'Предупреждение',
      info: 'Информация',
    },
    
    // Navigation
    nav: {
      home: 'Главная',
      dashboard: 'Панель управления',
      schools: 'Школы',
      applications: 'Заявки',
      children: 'Мои дети',
      profile: 'Профиль',
      settings: 'Настройки',
      logout: 'Выйти',
    },
    
    // Auth
    auth: {
      login: 'Войти',
      email: 'Электронная почта',
      password: 'Пароль',
      demoMode: 'Демо-режим',
      selectRole: 'Выберите роль',
      continueAs: 'Продолжить как',
      welcomeBack: 'С возвращением',
    },
    
    // Parent
    parent: {
      dashboard: 'Панель родителя',
      myChildren: 'Мои дети',
      addChild: 'Добавить ребенка',
      childName: 'Имя ребенка',
      birthdate: 'Дата рождения',
      gender: 'Пол',
      educationStage: 'Уровень образования',
      interests: 'Интересы',
    },
    
    // School
    school: {
      dashboard: 'Панель школы',
      searchSchools: 'Поиск школ',
      schoolName: 'Название школы',
      location: 'Местоположение',
      curriculum: 'Программа обучения',
      verified: 'Проверено',
      featured: 'Рекомендуемые',
      contactUs: 'Связаться с нами',
    },
    
    // Application
    application: {
      apply: 'Подать заявку',
      submitApplication: 'Отправить заявку',
      applicationStatus: 'Статус заявки',
      pending: 'В ожидании',
      approved: 'Одобрено',
      rejected: 'Отклонено',
      waitlist: 'Лист ожидания',
    },
    
    // Admin
    admin: {
      dashboard: 'Панель администратора',
      verification: 'Проверка',
      reports: 'Отчеты',
      approve: 'Одобрить',
      reject: 'Отклонить',
      totalSchools: 'Всего школ',
      pendingApplications: 'Заявки в ожидании',
    },
  },
  
  uz: {
    // Common
    common: {
      loading: 'Yuklanmoqda...',
      save: 'Saqlash',
      cancel: 'Bekor qilish',
      delete: "O'chirish",
      edit: 'Tahrirlash',
      add: "Qo'shish",
      search: 'Qidirish',
      filter: 'Filtr',
      close: 'Yopish',
      confirm: 'Tasdiqlash',
      back: 'Orqaga',
      next: 'Keyingi',
      submit: "Jo'natish",
      success: 'Muvaffaqiyatli',
      error: 'Xatolik',
      warning: 'Ogohlantirish',
      info: "Ma'lumot",
    },
    
    // Navigation
    nav: {
      home: 'Bosh sahifa',
      dashboard: 'Boshqaruv paneli',
      schools: 'Maktablar',
      applications: 'Arizalar',
      children: 'Mening bolalarim',
      profile: 'Profil',
      settings: 'Sozlamalar',
      logout: 'Chiqish',
    },
    
    // Auth
    auth: {
      login: 'Kirish',
      email: 'Elektron pochta',
      password: 'Parol',
      demoMode: 'Demo rejimi',
      selectRole: 'Rolni tanlang',
      continueAs: 'Davom etish',
      welcomeBack: 'Xush kelibsiz',
    },
    
    // Parent
    parent: {
      dashboard: 'Ota-ona paneli',
      myChildren: 'Mening bolalarim',
      addChild: "Bola qo'shish",
      childName: 'Bola ismi',
      birthdate: "Tug'ilgan kun",
      gender: 'Jins',
      educationStage: "Ta'lim bosqichi",
      interests: 'Qiziqishlar',
    },
    
    // School
    school: {
      dashboard: 'Maktab paneli',
      searchSchools: 'Maktablarni qidirish',
      schoolName: 'Maktab nomi',
      location: 'Joylashuv',
      curriculum: "O'quv dasturi",
      verified: 'Tasdiqlangan',
      featured: 'Tavsiya etilgan',
      contactUs: "Biz bilan bog'lanish",
    },
    
    // Application
    application: {
      apply: 'Ariza topshirish',
      submitApplication: "Arizani jo'natish",
      applicationStatus: 'Ariza holati',
      pending: 'Kutilmoqda',
      approved: 'Tasdiqlangan',
      rejected: 'Rad etilgan',
      waitlist: "Kutish ro'yxati",
    },
    
    // Admin
    admin: {
      dashboard: 'Administrator paneli',
      verification: 'Tekshirish',
      reports: 'Hisobotlar',
      approve: 'Tasdiqlash',
      reject: 'Rad etish',
      totalSchools: 'Jami maktablar',
      pendingApplications: 'Kutilayotgan arizalar',
    },
  },
}

// Export language options for selector
export const languageOptions = [
  { code: 'en' as Language, name: 'English', flag: '🇬🇧' },
  { code: 'ru' as Language, name: 'Русский', flag: '🇷🇺' },
  { code: 'uz' as Language, name: "O'zbekcha", flag: '🇺🇿' },
]

