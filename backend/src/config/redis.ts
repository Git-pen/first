import Redis from 'ioredis';
import config from './env.js';
import logger from '../lib/logger.js';

const redis = new Redis(config.redisUrl, {
  maxRetriesPerRequest: null
});

redis.on('connect', () => logger.info('Redis connected'));
redis.on('error', (error) => logger.error({ error }, 'Redis error'));

export default redis;
