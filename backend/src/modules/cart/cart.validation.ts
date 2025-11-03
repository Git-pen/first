import { z } from 'zod';

export const cartItemSchema = z.object({
  body: z.object({
    productId: z.string().cuid(),
    quantity: z.number().int().positive()
  })
});

export const cartItemParamSchema = z.object({
  params: z.object({
    productId: z.string().cuid()
  })
});
