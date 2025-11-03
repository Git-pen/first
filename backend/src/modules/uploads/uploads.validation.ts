import { z } from 'zod';

export const createSignedUrlSchema = z.object({
  body: z.object({
    contentType: z.string().min(3),
    prefix: z.string().optional()
  })
});
