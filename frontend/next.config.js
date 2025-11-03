const withPWA = require('next-pwa')({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development'
});

module.exports = withPWA({
  experimental: {
    serverActions: true
  },
  images: {
    domains: ['novacart-assets.s3.amazonaws.com', 'images.unsplash.com', 'avatars.githubusercontent.com']
  },
  i18n: {
    locales: ['en', 'es'],
    defaultLocale: 'en'
  },
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: true
});
