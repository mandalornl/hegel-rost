import { defineVuetifyConfiguration } from 'vuetify-nuxt-module/custom-configuration';

const variables = {
  'font-body': 'Roboto, sans-serif',
};

export default defineVuetifyConfiguration({
  theme: {
    defaultTheme: 'system',
    themes: {
      dark: {
        variables,
      },
      light: {
        variables,
      },
    },
  },
});
