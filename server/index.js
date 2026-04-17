import { buildApp } from './src/app.js';
import { logger } from './src/utils/logger.js';

const port = Number(process.env.PORT) || 8787;
const app = buildApp();
app.listen(port, () => logger.info('server.listening', { port }));
