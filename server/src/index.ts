import { createApp } from './app.js';
import { env } from './config/env.js';
import { logServerStart } from './utils/logger.js';

const app = createApp();

app.listen(env.port, () => {
  logServerStart(env.port);
});
