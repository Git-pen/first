import type { User } from '@prisma/client';
import { StatusCodes } from 'http-status-codes';
import prisma from '../../lib/prisma.js';
import { sendEmail } from '../../lib/mailer.js';
import logger from '../../lib/logger.js';
import { comparePassword, hashPassword } from '../../utils/password.js';
import { signToken } from '../../utils/jwt.js';

class HttpError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export type AuthPayload = {
  name: string;
  email: string;
  password: string;
};

export async function registerUser(payload: AuthPayload) {
  const existing = await prisma.user.findUnique({ where: { email: payload.email } });
  if (existing) {
    throw new HttpError('Email already registered', StatusCodes.CONFLICT);
  }

  const passwordHash = await hashPassword(payload.password);

  const user = await prisma.user.create({
    data: {
      name: payload.name,
      email: payload.email,
      passwordHash,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(payload.name)}`
    }
  });

  const token = signToken({ sub: user.id, email: user.email, role: user.role });

  try {
    await sendEmail(
      user.email,
      'Welcome to NovaCart',
      `<h1>Welcome, ${user.name}</h1><p>Your NovaCart account is ready.</p>`
    );
  } catch (error) {
    logger.warn({ error }, 'Unable to send welcome email');
  }

  return { user, token };
}

export async function loginUser(payload: Omit<AuthPayload, 'name'>) {
  const user = await prisma.user.findUnique({ where: { email: payload.email } });
  if (!user) {
    throw new HttpError('Invalid credentials', StatusCodes.UNAUTHORIZED);
  }

  const isValid = await comparePassword(payload.password, user.passwordHash ?? '');
  if (!isValid) {
    throw new HttpError('Invalid credentials', StatusCodes.UNAUTHORIZED);
  }

  const token = signToken({ sub: user.id, email: user.email, role: user.role });

  return { user, token };
}

export async function upsertOAuthUser(data: {
  name: string;
  email: string;
  avatar?: string;
  provider: 'google' | 'github';
}) {
  const user = await prisma.user.upsert({
    where: { email: data.email },
    create: {
      email: data.email,
      name: data.name,
      avatar:
        data.avatar ||
        `https://api.dicebear.com/7.x/identicon/svg?seed=${encodeURIComponent(data.email)}`,
      passwordHash: '',
      role: 'USER'
    },
    update: {
      name: data.name,
      avatar: data.avatar ?? undefined
    }
  });

  const token = signToken({ sub: user.id, email: user.email, role: user.role });
  return { user, token };
}

export type PublicUser = Pick<User, 'id' | 'email' | 'name' | 'avatar' | 'role' | 'createdAt'>;

export async function getUserProfile(userId: string): Promise<PublicUser | null> {
  return prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      avatar: true,
      role: true,
      createdAt: true
    }
  }) as Promise<PublicUser | null>;
}
