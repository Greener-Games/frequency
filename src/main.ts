import { createApp } from 'vue';
import { createPinia } from 'pinia';

import '@fontsource/bagel-fat-one/latin-400.css';
import '@fontsource-variable/hanken-grotesk';
import '@/assets/main.css';

import App from '@/App.vue';
import router from '@/router';
import { logger } from '@/utils/logger';

const app = createApp(App);

app.config.errorHandler = (error, _instance, info) => {
  logger.error(`Unhandled error in ${info}`, error);
};

app.use(createPinia());
app.use(router);
app.mount('#app');
