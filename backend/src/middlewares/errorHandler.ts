import type { NextFunction, Request, Response } from 'express';
import { StatusCodes, getReasonPhrase } from 'http-status-codes';
import logger from '../lib/logger.js';

interface HttpError extends Error {
  status?: number;
  details?: unknown;
}

export function errorHandler(
  error: HttpError,
  _req: Request,
  res: Response,
  _next: NextFunction
): Response {
  const status = error.status ?? StatusCodes.INTERNAL_SERVER_ERROR;
  const message = error.message || getReasonPhrase(status);

  if (status >= 500) {
    logger.error({ error }, 'Internal server error');
  } else {
    logger.warn({ error }, 'Client error');
  }

  return res.status(status).json({
    success: false,
    message,
    details: error.details ?? null
  });
}
