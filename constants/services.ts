// constants/services.ts

export interface Service {
  id:          string
  arabicLabel: string
  title:       string
  titleUrdu:   string
  desc:        string
  features:    string[]
  icon:        'courses' | 'consultation' | 'quran' | 'research'
  accentColor: string
  accentLight: string
}

export const SERVICES: Service[] = [
  {
    id:          'online-courses',
    arabicLabel: 'دروس',
    title:       'Online Courses',
    titleUrdu:   'آن لائن کورسز',
    desc:        'Structured courses on fiqh, aqeedah, Arabic language, and Quranic studies led by qualified scholars.',
    features:    ['Fiqh & Aqeedah', 'Arabic Language', 'Quranic Studies', 'Certified Scholars'],
    icon:        'courses',
    accentColor: '#059669',
    accentLight: '#ecfdf5',
  },
  {
    id:          'consultation',
    arabicLabel: 'استشارة',
    title:       'Scholarly Consultation',
    titleUrdu:   'علمی مشاورت',
    desc:        'One-on-one consultations with scholars for personal, family, or business matters in light of Islamic law.',
    features:    ['Personal Matters', 'Family Law', 'Business Ethics', 'Confidential'],
    icon:        'consultation',
    accentColor: '#d97706',
    accentLight: '#fffbeb',
  },
  {
    id:          'quran-classes',
    arabicLabel: 'تحفيظ',
    title:       'Quran Classes',
    titleUrdu:   'قرآن کلاسز',
    desc:        'Individual and group Quran recitation, tajweed, and memorisation classes for all ages.',
    features:    ['Tajweed Rules', 'Hifz Programme', 'All Ages', 'Online & In-Person'],
    icon:        'quran',
    accentColor: '#0284c7',
    accentLight: '#f0f9ff',
  },
  {
    id:          'research-writing',
    arabicLabel: 'بحث',
    title:       'Research & Writing',
    titleUrdu:   'تحقیق و تصنیف',
    desc:        'Academic research, article writing, and fatawa documentation services for institutions.',
    features:    ['Academic Research', 'Fatawa Docs', 'Article Writing', 'Institutional'],
    icon:        'research',
    accentColor: '#7c3aed',
    accentLight: '#f5f3ff',
  },
]

export const CONTACT_EMAIL = 'info@oushifoundation.com'
export const WHATSAPP_NUMBER = '' 