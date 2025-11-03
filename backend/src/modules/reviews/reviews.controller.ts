import asyncHandler from 'express-async-handler';
import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { successResponse } from '../../utils/response.js';
import { createReview, getReviews } from './reviews.service.js';

export const postReview = asyncHandler(async (req: Request, res: Response) => {
  const review = await createReview(req.user!.id, req.body);
  res.status(StatusCodes.CREATED).json(successResponse(review));
});

export const listReviews = asyncHandler(async (req: Request, res: Response) => {
  const reviews = await getReviews(req.params.productId);
  res.status(StatusCodes.OK).json(successResponse(reviews));
});
