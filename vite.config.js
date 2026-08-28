import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: 'autoUpdate',

      includeAssets: [
        'images/pwa.png',
        'images/pwa1.png'
      ],

      manifest: {
        id: '/',
        name: 'VYBE Music',
        short_name: 'VYBE',
        description: 'Listen • Feel • Repeat',

        theme_color: '#07111F',
        background_color: '#07111F',

        display: 'standalone',
        start_url: '/',
        scope: '/',

        icons: [
          {
            src: '/images/pwa.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any maskable'
          },
          {
            src: '/images/pwa1-.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any maskable'
          }
        ]
      },

      devOptions: {
        enabled: true
      }
    })
  ]
});