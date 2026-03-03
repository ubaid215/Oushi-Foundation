// next.config.ts

import type { NextConfig } from 'next'

const config: NextConfig = {
  // Allow images from common sources — extend as needed
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: '**.oushifoundation.com' },
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      // Add Unsplash domains
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'plus.unsplash.com' },
      // Optional: Add specific path pattern if needed
      // { protocol: 'https', hostname: 'images.unsplash.com', pathname: '/**' },
    ],
  },

  // Security headers
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Content-Type-Options',  value: 'nosniff'       },
          { key: 'X-Frame-Options',          value: 'DENY'          },
          { key: 'X-XSS-Protection',         value: '1; mode=block' },
          { key: 'Referrer-Policy',           value: 'strict-origin-when-cross-origin' },
        ],
      },
      {
        // Aggressive caching for fonts
        source: '/fonts/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
    ]
  },

  // Redirect /admin → /admin/dashboard
  async redirects() {
    return [
      { source: '/admin', destination: '/admin/dashboard', permanent: false },
    ]
  },
}

export default config