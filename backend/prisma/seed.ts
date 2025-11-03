/* eslint-disable no-console */
import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/password.js';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await hashPassword('AdminPass123!');
  const userPassword = await hashPassword('UserPass123!');

  const admin = await prisma.user.upsert({
    where: { email: 'admin@novacart.shop' },
    update: {},
    create: {
      name: 'Nova Admin',
      email: 'admin@novacart.shop',
      passwordHash: adminPassword,
      role: 'ADMIN',
      avatar: 'https://images.unsplash.com/photo-1502685104226-ee32379fefbe'
    }
  });

  const customer = await prisma.user.upsert({
    where: { email: 'customer@novacart.shop' },
    update: {},
    create: {
      name: 'Ava Customer',
      email: 'customer@novacart.shop',
      passwordHash: userPassword,
      avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9'
    }
  });

  const productsData = [
    {
      title: 'Aurora Wireless Headphones',
      description:
        'Premium noise-cancelling headphones with spatial audio support and 30 hours of battery life.',
      price: 299.99,
      stock: 120,
      category: 'Audio',
      images: [
        'https://novacart-assets.s3.amazonaws.com/products/headphones-1.jpg',
        'https://novacart-assets.s3.amazonaws.com/products/headphones-2.jpg'
      ],
      rating: 4.8
    },
    {
      title: 'Lumen Smart Lamp',
      description:
        'Touch-controlled smart lamp with adaptive brightness and support for voice assistants.',
      price: 149.0,
      stock: 80,
      category: 'Home',
      images: [
        'https://novacart-assets.s3.amazonaws.com/products/lamp-1.jpg'
      ],
      rating: 4.5
    },
    {
      title: 'Velocity Running Shoes',
      description:
        'Lightweight running shoes engineered with responsive foam and breathable mesh upper.',
      price: 129.5,
      stock: 200,
      category: 'Fashion',
      images: [
        'https://novacart-assets.s3.amazonaws.com/products/shoes-1.jpg'
      ],
      rating: 4.6
    },
    {
      title: 'Nebula 4K Drone',
      description:
        'Compact drone with 4K stabilized camera, 35-minute flight time, and AI-assisted navigation.',
      price: 799.0,
      stock: 40,
      category: 'Electronics',
      images: [
        'https://novacart-assets.s3.amazonaws.com/products/drone-1.jpg'
      ],
      rating: 4.7
    }
  ];

  await prisma.product.deleteMany();
  const products = await Promise.all(
    productsData.map((product) =>
      prisma.product.create({
        data: product
      })
    )
  );

  await prisma.review.deleteMany();
  await prisma.review.create({
    data: {
      productId: products[0].id,
      userId: customer.id,
      rating: 5,
      comment: 'Absolutely love the audio quality and comfort!'
    }
  });

  await prisma.order.deleteMany();
  const order = await prisma.order.create({
    data: {
      userId: customer.id,
      status: 'PAID',
      totalAmount: 299.99,
      paymentId: 'pi_demo_123',
      items: {
        create: [
          {
            productId: products[0].id,
            quantity: 1,
            price: 299.99
          }
        ]
      }
    },
    include: { items: true }
  });

  await prisma.cartItem.deleteMany();
  await prisma.cartItem.create({
    data: {
      userId: customer.id,
      productId: products[2].id,
      quantity: 2
    }
  });

  await prisma.wishlist.deleteMany();
  await prisma.wishlist.create({
    data: {
      userId: customer.id,
      productId: products[3].id
    }
  });

  console.log('Seeding complete', {
    admin: admin.email,
    customer: customer.email,
    order: order.id
  });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
