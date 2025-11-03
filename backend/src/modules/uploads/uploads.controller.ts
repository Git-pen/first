import asyncHandler from 'express-async-handler';
import type { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import { successResponse } from '../../utils/response.js';
import { createSignedUploadUrl } from './uploads.service.js';

export const signUpload = asyncHandler(async (req: Request, res: Response) => {
  const result = await createSignedUploadUrl(req.body.contentType, req.body.prefix);
  res.status(StatusCodes.OK).json(successResponse(result));
});
