import express from 'express';
import { StatusCodes } from 'http-status-codes';
import stripe from '../../config/stripe.js';
import config from '../../config/env.js';
import logger from '../../lib/logger.js';
import { handleStripeWebhook } from './orders.service.js';

const router = express.Router();

router.post(
  '/',
  express.raw({ type: 'application/json' }),
  async (req, res) => {
    const signature = req.headers['stripe-signature'];

    if (!signature) {
      return res.status(StatusCodes.BAD_REQUEST).send('Missing Stripe signature header');
    }

    try {
      const event = stripe.webhooks.constructEvent(
        req.body,
        signature,
        config.stripeWebhookSecret
      );

      await handleStripeWebhook(event);
      res.json({ received: true });
    } catch (error) {
      logger.error({ error }, 'Stripe webhook error');
      res.status(StatusCodes.BAD_REQUEST).send(`Webhook Error: ${(error as Error).message}`);
    }
  }
);

export default router;
