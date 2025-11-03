import { StatusCodes } from 'http-status-codes';
import prisma from '../../lib/prisma.js';

class HttpError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function getWishlist(userId: string) {
  return prisma.wishlist.findMany({
    where: { userId },
    include: {
      product: true
    }
  });
}

export async function addToWishlist(userId: string, productId: string) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) {
    throw new HttpError('Product not found', StatusCodes.NOT_FOUND);
  }

  return prisma.wishlist.upsert({
    where: {
      userId_productId: { userId, productId }
    },
    create: {
      userId,
      productId
    },
    update: {}
  });
}

export async function removeFromWishlist(userId: string, productId: string) {
  await prisma.wishlist.delete({
    where: {
      userId_productId: { userId, productId }
    }
  });
}
