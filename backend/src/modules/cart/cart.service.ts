import type { CartItem, Product } from '@prisma/client';
import { StatusCodes } from 'http-status-codes';
import redis from '../../config/redis.js';
import prisma from '../../lib/prisma.js';

class HttpError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const CACHE_TTL_SECONDS = 60 * 60;

type CartWithProduct = CartItem & { product: Product };

type CartResponse = {
  items: Array<{
    id: string;
    productId: string;
    quantity: number;
    product: Product;
  }>;
  totals: {
    quantity: number;
    amount: number;
  };
};

const buildCacheKey = (userId: string) => `cart:${userId}`;

function mapCart(items: CartWithProduct[]): CartResponse {
  const quantity = items.reduce((sum, item) => sum + item.quantity, 0);
  const amount = items.reduce((sum, item) => sum + item.quantity * item.product.price, 0);
  return {
    items: items.map((item) => ({
      id: item.id,
      productId: item.productId,
      quantity: item.quantity,
      product: item.product
    })),
    totals: {
      quantity,
      amount
    }
  };
}

async function writeCache(userId: string, payload: CartResponse) {
  await redis.set(buildCacheKey(userId), JSON.stringify(payload), 'EX', CACHE_TTL_SECONDS);
}

export async function getCart(userId: string): Promise<CartResponse> {
  const cache = await redis.get(buildCacheKey(userId));
  if (cache) {
    return JSON.parse(cache) as CartResponse;
  }

  const items = await prisma.cartItem.findMany({
    where: { userId },
    include: { product: true }
  });
  const response = mapCart(items);
  await writeCache(userId, response);
  return response;
}

export async function addOrUpdateCartItem(
  userId: string,
  productId: string,
  quantity: number
): Promise<CartResponse> {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || product.stock < quantity) {
    throw new HttpError('Product unavailable or out of stock', StatusCodes.BAD_REQUEST);
  }

  await prisma.cartItem.upsert({
    where: {
      userId_productId: {
        userId,
        productId
      }
    },
    create: {
      userId,
      productId,
      quantity
    },
    update: {
      quantity
    }
  });

  const updated = await getCart(userId);
  await writeCache(userId, updated);
  return updated;
}

export async function removeCartItem(userId: string, productId: string): Promise<CartResponse> {
  await prisma.cartItem.delete({
    where: {
      userId_productId: {
        userId,
        productId
      }
    }
  }).catch(() => {
    throw new HttpError('Cart item not found', StatusCodes.NOT_FOUND);
  });

  const updated = await getCart(userId);
  await writeCache(userId, updated);
  return updated;
}

export async function clearCart(userId: string) {
  await prisma.cartItem.deleteMany({ where: { userId } });
  await redis.del(buildCacheKey(userId));
}
