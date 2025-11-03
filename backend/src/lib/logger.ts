import pino from 'pino';
import config from '../config/env.js';

const logger = pino({
  level: config.env === 'development' ? 'debug' : 'info',
  transport:
    config.env === 'development'
      ? {
          target: 'pino-pretty',
          options: {
            translateTime: 'SYS:standard',
            colorize: true
          }
        }
      : undefined
});

export default logger;
