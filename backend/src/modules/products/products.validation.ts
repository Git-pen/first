import { z } from 'zod';

export const productQuerySchema = z.object({
  query: z.object({
    search: z.string().optional(),
    category: z.string().optional(),
    minPrice: z.coerce.number().nonnegative().optional(),
    maxPrice: z.coerce.number().positive().optional(),
    page: z.coerce.number().optional(),
    limit: z.coerce.number().optional(),
    sort: z.string().optional()
  }),
  params: z.object({}).optional()
});

export const productPayloadSchema = z.object({
  body: z.object({
    title: z.string().min(3),
    description: z.string().min(10),
    price: z.number().positive(),
    stock: z.number().int().nonnegative(),
    category: z.string().min(2),
    images: z.array(z.string().url()).nonempty(),
    rating: z.number().min(0).max(5).optional()
  })
});

export const productParamSchema = z.object({
  params: z.object({
    id: z.string().cuid()
  })
});
