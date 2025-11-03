import asyncHandler from 'express-async-handler';
import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import config from '../../config/env.js';
import { successResponse } from '../../utils/response.js';
import {
  getUserProfile,
  loginUser,
  registerUser,
  upsertOAuthUser
} from './auth.service.js';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: config.env === 'production',
  sameSite: 'lax' as const,
  maxAge: 1000 * 60 * 60 * 24 * 7
};

export const register = asyncHandler(async (req: Request, res: Response) => {
  const result = await registerUser(req.body);
  res.cookie('token', result.token, COOKIE_OPTIONS);
  res.status(StatusCodes.CREATED).json(successResponse(result));
});

export const login = asyncHandler(async (req: Request, res: Response) => {
  const result = await loginUser(req.body);
  res.cookie('token', result.token, COOKIE_OPTIONS);
  res.status(StatusCodes.OK).json(successResponse(result));
});

export const logout = asyncHandler(async (_req: Request, res: Response) => {
  res.clearCookie('token', { path: '/' });
  res.status(StatusCodes.OK).json(successResponse({}));
});

export const me = asyncHandler(async (req: Request, res: Response) => {
  const user = req.user
    ? await getUserProfile(req.user.id)
    : null;

  res.status(StatusCodes.OK).json(successResponse(user));
});

export const oauth = asyncHandler(async (req: Request, res: Response) => {
  const result = await upsertOAuthUser(req.body);
  res.cookie('token', result.token, COOKIE_OPTIONS);
  res.status(StatusCodes.OK).json(successResponse(result));
});
