import asyncHandler from 'express-async-handler';
import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { successResponse } from '../../utils/response.js';
import { addToWishlist, getWishlist, removeFromWishlist } from './wishlist.service.js';

export const listWishlist = asyncHandler(async (req: Request, res: Response) => {
  const items = await getWishlist(req.user!.id);
  res.status(StatusCodes.OK).json(successResponse(items));
});

export const addWishlistItem = asyncHandler(async (req: Request, res: Response) => {
  const item = await addToWishlist(req.user!.id, req.body.productId);
  res.status(StatusCodes.CREATED).json(successResponse(item));
});

export const removeWishlistItem = asyncHandler(async (req: Request, res: Response) => {
  await removeFromWishlist(req.user!.id, req.params.productId);
  res.status(StatusCodes.NO_CONTENT).send();
});
