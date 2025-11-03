import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    password: z.string().min(8)
  })
});

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email(),
    password: z.string().min(8)
  })
});

export const oauthSchema = z.object({
  body: z.object({
    name: z.string().min(2),
    email: z.string().email(),
    avatar: z.string().url().optional(),
    provider: z.enum(['google', 'github'])
  })
});
