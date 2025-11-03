import compression from 'compression';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import config from './config/env.js';
import routes from './routes.js';
import { errorHandler } from './middlewares/errorHandler.js';
import logger from './lib/logger.js';
import openapiDocument from './docs/openapi.json' assert { type: 'json' };
import orderWebhookRoutes from './modules/orders/orders.webhook.js';

const app = express();

app.set('trust proxy', true);

app.use(
  cors({
    origin: [config.frontendUrl, 'http://localhost:3000'],
    credentials: true
  })
);
app.use(helmet());
app.use('/api/orders/webhook', orderWebhookRoutes);
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(compression());
app.use(morgan('dev'));

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', uptime: process.uptime() });
});

app.use('/api', routes);

app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiDocument));

app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Not found' });
});

app.use(errorHandler);

process.on('unhandledRejection', (reason) => {
  logger.error({ reason }, 'Unhandled rejection');
});

process.on('uncaughtException', (error) => {
  logger.error({ error }, 'Uncaught exception');
});

export default app;
