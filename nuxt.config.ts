// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: [
    '@nuxtjs/tailwindcss',
    '@pinia/nuxt'
  ],
  css: [
    '~/assets/css/main.css'
  ],
  postcss: {
    plugins: {
      tailwindcss: {},
      autoprefixer: {},
    },
  },
  runtimeConfig: {
    public: {
      apiBaseUrl: '/api' // Uses proxy in routeRules
    }
  },
  // Dev server proxy for backend integration
  nitro: {
    routeRules: {
      '/api/**': { 
        proxy: process.env.VITE_API_BASE_URL_ORIGINAL 
          ? `${process.env.VITE_API_BASE_URL_ORIGINAL}/**` 
          : 'http://localhost:3333/**' 
      }
    }
  },
  devServer: {
    port: process.env.VITE_PORT ? parseInt(process.env.VITE_PORT) : 3000
  }
})
