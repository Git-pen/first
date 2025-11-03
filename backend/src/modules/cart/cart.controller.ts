import asyncHandler from 'express-async-handler';
import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { successResponse } from '../../utils/response.js';
import {
  addOrUpdateCartItem,
  getCart,
  removeCartItem
} from './cart.service.js';
import type { NovaCartSocket } from '../../server.js';

const emitCart = (req: Request, payload: unknown) => {
  const io = req.app.get('io') as NovaCartSocket | undefined;
  if (io && req.user) {
    io.to(`cart:${req.user.id}`).emit('cart:update', payload);
  }
};

export const getUserCart = asyncHandler(async (req: Request, res: Response) => {
  const cart = await getCart(req.user!.id);
  res.status(StatusCodes.OK).json(successResponse(cart));
});

export const addItem = asyncHandler(async (req: Request, res: Response) => {
  const cart = await addOrUpdateCartItem(req.user!.id, req.body.productId, req.body.quantity);
  emitCart(req, cart);
  res.status(StatusCodes.OK).json(successResponse(cart));
});

export const removeItem = asyncHandler(async (req: Request, res: Response) => {
  const cart = await removeCartItem(req.user!.id, req.params.productId);
  emitCart(req, cart);
  res.status(StatusCodes.OK).json(successResponse(cart));
});
