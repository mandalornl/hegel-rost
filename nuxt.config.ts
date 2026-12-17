// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '@nuxt/eslint',
    '@nuxt/fonts',
    'vuetify-nuxt-module',
    'nuxt-api-shield',
  ],
  ssr: false,
  pages: false,
  compatibilityDate: '2025-07-15',
  devtools: {
    enabled: process.env.NODE_ENV === 'development',
  },
  vuetify: {
    moduleOptions: {
      prefixComposables: [ 'useLayout' ],
    },
    vuetifyOptions: './app/vuetify.config.ts',
  },
  nuxtApiShield: {
    limit: {
      max: 1,
      duration: .1,
      ban: 0,
    },
  },
});
