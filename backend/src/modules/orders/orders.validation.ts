import { z } from 'zod';

export const checkoutSchema = z.object({
  body: z.object({
    successUrl: z.string().url().optional(),
    cancelUrl: z.string().url().optional()
  })
});

export const orderParamSchema = z.object({
  params: z.object({
    id: z.string().cuid()
  })
});

export const updateStatusSchema = z.object({
  body: z.object({
    status: z.enum(['PENDING', 'PAID', 'FULFILLED', 'CANCELLED'])
  }),
  params: z.object({
    id: z.string().cuid()
  })
});
