import asyncHandler from 'express-async-handler';
import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import type { OrderStatus } from '@prisma/client';
import { successResponse } from '../../utils/response.js';
import {
  createCheckoutSession,
  getOrderById,
  listOrders,
  updateOrderStatus
} from './orders.service.js';
import type { NovaCartSocket } from '../../server.js';

export const checkout = asyncHandler(async (req: Request, res: Response) => {
  const { successUrl, cancelUrl } = req.body;
  const result = await createCheckoutSession(req.user!.id, successUrl, cancelUrl);
  res.status(StatusCodes.OK).json(successResponse(result));
});

export const getOrders = asyncHandler(async (req: Request, res: Response) => {
  const orders = await listOrders(req.user!.id, req.user!.role as 'USER' | 'ADMIN');
  res.status(StatusCodes.OK).json(successResponse(orders));
});

export const getOrder = asyncHandler(async (req: Request, res: Response) => {
  const order = await getOrderById(
    req.params.id,
    req.user!.id,
    req.user!.role as 'USER' | 'ADMIN'
  );
  res.status(StatusCodes.OK).json(successResponse(order));
});

export const setOrderStatus = asyncHandler(async (req: Request, res: Response) => {
  const order = await updateOrderStatus(req.params.id, req.body.status as OrderStatus);
  const io = req.app.get('io') as NovaCartSocket | undefined;
  if (io) {
    io.to(`cart:${order.userId}`).emit('order:update', order);
  }
  res.status(StatusCodes.OK).json(successResponse(order));
});
