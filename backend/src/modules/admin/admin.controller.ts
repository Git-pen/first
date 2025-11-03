import asyncHandler from 'express-async-handler';
import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { successResponse } from '../../utils/response.js';
import { getAdminAnalytics, getInventoryOverview, getUsersOverview } from './admin.service.js';

export const analytics = asyncHandler(async (_req: Request, res: Response) => {
  const data = await getAdminAnalytics();
  res.status(StatusCodes.OK).json(successResponse(data));
});

export const inventory = asyncHandler(async (_req: Request, res: Response) => {
  const data = await getInventoryOverview();
  res.status(StatusCodes.OK).json(successResponse(data));
});

export const users = asyncHandler(async (_req: Request, res: Response) => {
  const data = await getUsersOverview();
  res.status(StatusCodes.OK).json(successResponse(data));
});
