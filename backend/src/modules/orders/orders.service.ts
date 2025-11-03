import type { OrderStatus } from '@prisma/client';
import { StatusCodes } from 'http-status-codes';
import Stripe from 'stripe';
import config from '../../config/env.js';
import stripe from '../../config/stripe.js';
import prisma from '../../lib/prisma.js';
import { sendEmail } from '../../lib/mailer.js';
import logger from '../../lib/logger.js';
import { clearCart } from '../cart/cart.service.js';

class HttpError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function createCheckoutSession(
  userId: string,
  successUrl?: string,
  cancelUrl?: string
) {
  const cartItems = await prisma.cartItem.findMany({
    where: { userId },
    include: { product: true }
  });

  if (cartItems.length === 0) {
    throw new HttpError('Cart is empty', StatusCodes.BAD_REQUEST);
  }

  const amount = cartItems.reduce(
    (total, item) => total + item.quantity * item.product.price,
    0
  );

  const order = await prisma.order.create({
    data: {
      userId,
      status: 'PENDING',
      totalAmount: amount,
      items: {
        create: cartItems.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
          price: item.product.price
        }))
      }
    }
  });

  const user = await prisma.user.findUnique({ where: { id: userId } });

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    payment_method_types: ['card'],
    customer_email: user?.email,
    success_url:
      successUrl ?? `${config.frontendUrl}/checkout?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: cancelUrl ?? `${config.frontendUrl}/cart`,
    line_items: cartItems.map((item) => ({
      price_data: {
        currency: 'usd',
        unit_amount: Math.round(item.product.price * 100),
        product_data: {
          name: item.product.title,
          images: item.product.images
        }
      },
      quantity: item.quantity
    })),
    metadata: {
      orderId: order.id,
      userId
    }
  });

  await prisma.order.update({
    where: { id: order.id },
    data: { paymentId: session.id }
  });

  return {
    orderId: order.id,
    checkoutSessionId: session.id,
    checkoutUrl: session.url
  };
}

export async function listOrders(userId: string, role: 'USER' | 'ADMIN') {
  return prisma.order.findMany({
    where: role === 'ADMIN' ? {} : { userId },
    include: {
      items: {
        include: {
          product: true
        }
      }
    },
    orderBy: { createdAt: 'desc' }
  });
}

export async function getOrderById(id: string, userId: string, role: 'USER' | 'ADMIN') {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: {
        include: {
          product: true
        }
      },
      user: {
        select: { id: true, name: true, email: true }
      }
    }
  });

  if (!order) {
    throw new HttpError('Order not found', StatusCodes.NOT_FOUND);
  }

  if (role !== 'ADMIN' && order.userId !== userId) {
    throw new HttpError('Forbidden', StatusCodes.FORBIDDEN);
  }

  return order;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
) {
  const order = await prisma.order.update({
    where: { id },
    data: { status }
  });

  const user = await prisma.user.findUnique({ where: { id: order.userId } });
  if (user) {
    try {
      await sendEmail(
        user.email,
        `Your NovaCart order ${order.id} is now ${status}`,
        `<p>Hi ${user.name},</p><p>Your order status has been updated to <strong>${status}</strong>.</p>`
      );
    } catch (error) {
      logger.warn({ error }, 'Unable to send order status email');
    }
  }

  return order;
}

export async function handleStripeWebhook(event: Stripe.Event) {
  switch (event.type) {
    case 'checkout.session.completed': {
      const session = event.data.object as Stripe.Checkout.Session;
      const orderId = session.metadata?.orderId;
      const userId = session.metadata?.userId;

      if (!orderId || !userId) {
        logger.error('Webhook missing order metadata');
        return;
      }

      await prisma.order.update({
        where: { id: orderId },
        data: {
          status: 'PAID',
          paymentId: session.payment_intent?.toString() ?? session.id
        }
      });

      await clearCart(userId);

      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (user) {
        try {
          await sendEmail(
            user.email,
            'NovaCart Order Confirmation',
            `<p>Hi ${user.name},</p><p>We received your payment. Order ID: <strong>${orderId}</strong>.</p>`
          );
        } catch (error) {
          logger.warn({ error }, 'Unable to send order confirmation email');
        }
      }

      logger.info({ orderId }, 'Order marked as PAID');
      return;
    }
    default:
      logger.info({ type: event.type }, 'Unhandled Stripe event');
  }
}
