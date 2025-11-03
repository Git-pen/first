import { z } from 'zod';

export const createReviewSchema = z.object({
  body: z.object({
    productId: z.string().cuid(),
    rating: z.number().min(1).max(5),
    comment: z.string().min(3)
  })
});

export const getReviewsSchema = z.object({
  params: z.object({
    productId: z.string().cuid()
  })
});
