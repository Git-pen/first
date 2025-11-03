import asyncHandler from 'express-async-handler';
import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { successResponse } from '../../utils/response.js';
import {
  createProduct,
  deleteProduct,
  getProductById,
  listProducts,
  updateProduct
} from './products.service.js';

export const getProducts = asyncHandler(async (req: Request, res: Response) => {
  const { search, category, minPrice, maxPrice, page, limit, sort } = req.query;
  const result = await listProducts({
    search: search as string | undefined,
    category: category as string | undefined,
    minPrice: minPrice ? Number(minPrice) : undefined,
    maxPrice: maxPrice ? Number(maxPrice) : undefined,
    page: page ? Number(page) : undefined,
    limit: limit ? Number(limit) : undefined,
    sort: sort as string | undefined
  });
  res.status(StatusCodes.OK).json(successResponse(result));
});

export const getProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await getProductById(req.params.id);
  res.status(StatusCodes.OK).json(successResponse(product));
});

export const postProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await createProduct(req.body);
  res.status(StatusCodes.CREATED).json(successResponse(product));
});

export const putProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await updateProduct(req.params.id, req.body);
  res.status(StatusCodes.OK).json(successResponse(product));
});

export const removeProduct = asyncHandler(async (req: Request, res: Response) => {
  await deleteProduct(req.params.id);
  res.status(StatusCodes.NO_CONTENT).send();
});
