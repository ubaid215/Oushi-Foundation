// app/layout.tsx — Root layout

import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({
  subsets:  ['latin'],
  variable: '--font-inter',
  display:  'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL ?? 'https://oushifoundation.com'
  ),
  title: {
    default:  'Oushi Foundation',
    template: '%s | Oushi Foundation',
  },
  description:
    'Oushi Foundation — Islamic books, articles, fatawa, and knowledge resources.',
  keywords: ['Islam', 'Quran', 'Hadith', 'Fatawa', 'Islamic books', 'Urdu', 'Arabic'],
  authors:  [{ name: 'Oushi Foundation' }],
  creator:  'Oushi Foundation',
  robots: {
    index:  true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  openGraph: {
    type:        'website',
    locale:      'en_US',
    siteName:    'Oushi Foundation',
    title:       'Oushi Foundation',
    description: 'Islamic books, articles, fatawa, and knowledge resources.',
  },
  twitter: {
    card:  'summary_large_image',
    title: 'Oushi Foundation',
  },
}

export const viewport: Viewport = {
  width:        'device-width',
  initialScale: 1,
  themeColor:   '#059669',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  )
}