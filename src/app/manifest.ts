import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Tadka 96 — Indian Fusion Restaurant',
    short_name: 'Tadka 96',
    description: '100% Halal Indian Fusion in League City, TX. View the menu, order online, and book catering.',
    start_url: '/',
    display: 'standalone',
    background_color: '#1A1A2E',
    theme_color: '#1A1A2E',
    lang: 'en-US',
    categories: ['food', 'restaurants'],
    icons: [
      { src: '/icon/192', sizes: '192x192', type: 'image/png' },
      { src: '/icon/512', sizes: '512x512', type: 'image/png' },
      { src: '/icon/512', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
    shortcuts: [
      { name: 'View Menu', short_name: 'Menu', url: '/menu' },
      { name: 'Order Now', short_name: 'Order', url: '/order' },
      { name: 'Catering', short_name: 'Catering', url: '/catering' },
    ],
  }
}
