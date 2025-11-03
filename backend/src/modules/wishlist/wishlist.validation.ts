import { z } from 'zod';

export const wishlistBodySchema = z.object({
  body: z.object({
    productId: z.string().cuid()
  })
});

export const wishlistParamSchema = z.object({
  params: z.object({
    productId: z.string().cuid()
  })
});
