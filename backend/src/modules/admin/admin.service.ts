import prisma from '../../lib/prisma.js';

export async function getAdminAnalytics() {
  const [orders, revenue, customers, topProducts] = await Promise.all([
    prisma.order.count(),
    prisma.order.aggregate({
      _sum: {
        totalAmount: true
      }
    }),
    prisma.user.count(),
    prisma.product.findMany({
      orderBy: { rating: 'desc' },
      take: 5,
      select: {
        id: true,
        title: true,
        rating: true,
        price: true
      }
    })
  ]);

  return {
    totalOrders: orders,
    totalRevenue: revenue._sum.totalAmount ?? 0,
    totalCustomers: customers,
    topProducts
  };
}

export async function getInventoryOverview() {
  return prisma.product.findMany({
    select: {
      id: true,
      title: true,
      stock: true,
      price: true,
      category: true
    },
    orderBy: { stock: 'asc' }
  });
}

export async function getUsersOverview() {
  return prisma.user.findMany({
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true
    },
    orderBy: { createdAt: 'desc' },
    take: 50
  });
}
