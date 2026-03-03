// constants/index.ts — Central navigation & site constants

export interface NavLink {
  href:       string
  label:      string
  labelAr:    string       // Arabic label for decorative hover tooltip
  description: string      // shown in mega-hover panel
  icon:       string       // emoji fallback / aria
}

export const NAV_LINKS: NavLink[] = [
  {
    href:        '/articles',
    label:       'Articles',
    labelAr:     'مقالات',
    description: 'Scholarly articles on Islamic topics',
    icon:        '📜',
  },
  {
    href:        '/books',
    label:       'Books',
    labelAr:     'كتب',
    description: 'Free Islamic books in PDF',
    icon:        '📚',
  },
  {
    href:        '/fatawa',
    label:       'Fatawa',
    labelAr:     'فتاوى',
    description: 'Rulings from qualified scholars',
    icon:        '⚖️',
  },
  {
    href:        '/bookshop',
    label:       'BookShop',
    labelAr:     'المكتبة',
    description: 'Purchase printed Islamic books',
    icon:        '🛒',
  },
  {
    href:        '/services',
    label:       'Services',
    labelAr:     'خدمات',
    description: 'Courses, consultations & more',
    icon:        '🎓',
  },
  {
    href:        '/about',
    label:       'About',
    labelAr:     'من نحن',
    description: 'Our mission, scholars & history',
    icon:        '🌿',
  },
  {
    href:        '/contact',
    label:       'Contact',
    labelAr:     'تواصل',
    description: 'Get in touch with us',
    icon:        '✉️',
  },
] as const

export const SITE_NAME    = 'Oushi Foundation'
export const SITE_TAGLINE = 'Islamic Knowledge Platform'
export const SITE_URL     = 'https://oushifoundation.com'