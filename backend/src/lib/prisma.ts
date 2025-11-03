import { PrismaClient } from '@prisma/client';
import logger from './logger.js';

const prisma = new PrismaClient({
  log: ['error', 'warn']
});

prisma
  .$connect()
  .then(() => {
    logger.info('Connected to PostgreSQL via Prisma');
  })
  .catch((error) => {
    logger.error({ error }, 'Failed to connect to database');
  });

export default prisma;
