import { StatusCodes } from 'http-status-codes';
import prisma from '../../lib/prisma.js';

class HttpError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function createReview(
  userId: string,
  data: { productId: string; rating: number; comment: string }
) {
  const order = await prisma.order.findFirst({
    where: {
      userId,
      status: { in: ['PAID', 'FULFILLED'] },
      items: {
        some: { productId: data.productId }
      }
    }
  });

  if (!order) {
    throw new HttpError('You must purchase this product before reviewing it', StatusCodes.FORBIDDEN);
  }

  const review = await prisma.review.upsert({
    where: {
      userId_productId: {
        userId,
        productId: data.productId
      }
    },
    create: {
      userId,
      productId: data.productId,
      rating: data.rating,
      comment: data.comment
    },
    update: {
      rating: data.rating,
      comment: data.comment
    },
    include: {
      user: {
        select: { id: true, name: true, avatar: true }
      }
    }
  });

  const aggregated = await prisma.review.aggregate({
    where: { productId: data.productId },
    _avg: { rating: true }
  });

  await prisma.product.update({
    where: { id: data.productId },
    data: { rating: aggregated._avg.rating ?? 0 }
  });

  return review;
}

export async function getReviews(productId: string) {
  return prisma.review.findMany({
    where: { productId },
    include: {
      user: {
        select: { id: true, name: true, avatar: true }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
}
