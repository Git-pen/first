import type { NextFunction, Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import jwt from 'jsonwebtoken';
import config from '../config/env.js';
import prisma from '../lib/prisma.js';

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    let token = authHeader?.startsWith('Bearer ') ? authHeader.split(' ')[1] : undefined;

    if (!token && req.cookies?.token) {
      token = req.cookies.token as string;
    }

    if (!token) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const payload = jwt.verify(token, config.jwtSecret) as { sub: string };

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        name: true,
        avatar: true,
        role: true
      }
    });

    if (!user) {
      return res.status(StatusCodes.UNAUTHORIZED).json({
        success: false,
        message: 'Invalid authentication token'
      });
    }

    req.user = { ...user, token };
    return next();
  } catch (error) {
    return res.status(StatusCodes.UNAUTHORIZED).json({
      success: false,
      message: 'Invalid or expired authentication token'
    });
  }
}

export function authorize(roles: Array<'ADMIN' | 'USER'> = ['USER', 'ADMIN']) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role as 'ADMIN' | 'USER')) {
      return res.status(StatusCodes.FORBIDDEN).json({
        success: false,
        message: 'Forbidden'
      });
    }

    return next();
  };
}
