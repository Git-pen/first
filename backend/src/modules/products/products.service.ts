import type { Product } from '@prisma/client';
import { StatusCodes } from 'http-status-codes';
import meiliClient from '../../config/meilisearch.js';
import prisma from '../../lib/prisma.js';
import logger from '../../lib/logger.js';
import { buildPagination, buildSort } from '../../utils/pagination.js';

class HttpError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const productIndex = meiliClient.index<Product>('products');

async function ensureIndex() {
  try {
    await productIndex.getRawInfo();
  } catch (error) {
    logger.warn({ error }, 'Creating products index in MeiliSearch');
    await meiliClient.createIndex('products', { primaryKey: 'id' });
  }
}

ensureIndex().catch((error) => logger.error({ error }, 'Failed to ensure index'));

function toSearchDocument(product: Product) {
  return {
    id: product.id,
    title: product.title,
    description: product.description,
    price: product.price,
    category: product.category,
    images: product.images,
    rating: product.rating ?? 0
  };
}

export async function listProducts(filters: {
  search?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sort?: string;
}) {
  const { skip, take, page, limit } = buildPagination(filters.page, filters.limit);
  const sort = buildSort(filters.sort);

  if (filters.search) {
    try {
      await ensureIndex();
      const results = await productIndex.search(filters.search, {
        limit,
        offset: skip,
        filter: filters.category ? [`category = ${filters.category}`] : undefined
      });
      return {
        items: results.hits,
        total: results.estimatedTotalHits ?? results.hits.length,
        page,
        limit
      };
    } catch (error) {
      logger.error({ error }, 'MeiliSearch query failed, falling back to database search');
    }
  }

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where: {
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.search ? { title: { contains: filters.search, mode: 'insensitive' } } : {}),
        ...(filters.minPrice || filters.maxPrice
          ? {
              price: {
                gte: filters.minPrice,
                lte: filters.maxPrice
              }
            }
          : {})
      },
      skip,
      take,
      orderBy: sort
    }),
    prisma.product.count({
      where: {
        ...(filters.category ? { category: filters.category } : {}),
        ...(filters.search ? { title: { contains: filters.search, mode: 'insensitive' } } : {}),
        ...(filters.minPrice || filters.maxPrice
          ? {
              price: {
                gte: filters.minPrice,
                lte: filters.maxPrice
              }
            }
          : {})
      }
    })
  ]);

  return { items, total, page, limit };
}

export async function getProductById(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      reviews: {
        include: {
          user: {
            select: { id: true, name: true, avatar: true }
          }
        },
        orderBy: { createdAt: 'desc' }
      }
    }
  });

  if (!product) {
    throw new HttpError('Product not found', StatusCodes.NOT_FOUND);
  }

  return product;
}

export async function createProduct(data: {
  title: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  images: string[];
  rating?: number;
}) {
  const product = await prisma.product.create({
    data
  });
  try {
    await ensureIndex();
    await productIndex.addDocuments([toSearchDocument(product)]);
  } catch (error) {
    logger.error({ error }, 'Failed to index product');
  }
  return product;
}

export async function updateProduct(id: string, data: Partial<Product>) {
  const product = await prisma.product.update({
    where: { id },
    data
  });
  try {
    await ensureIndex();
    await productIndex.addDocuments([toSearchDocument(product)]);
  } catch (error) {
    logger.error({ error }, 'Failed to update product index');
  }
  return product;
}

export async function deleteProduct(id: string) {
  await prisma.product.delete({ where: { id } });
  try {
    await ensureIndex();
    await productIndex.deleteDocument(id);
  } catch (error) {
    logger.error({ error }, 'Failed to delete product from search index');
  }
}
